package com.amazin.app.transaction.order.service;

import com.amazin.app.transaction.order.model.OrderEntity;
import com.amazin.app.transaction.order.model.OrderDTO;
import com.amazin.app.transaction.order.model.OrderMapper;
import com.amazin.app.transaction.order.model.OrderItemEntity;
import com.amazin.app.transaction.order.model.OrderItemDTO;
import com.amazin.app.transaction.order.repository.OrderRepository;
import com.amazin.app.transaction.order.repository.OrderItemRepository;
import com.amazin.app.business.model.BusinessEntity;
import com.amazin.app.business.model.BusinessInventoryEntity;
import com.amazin.app.business.repository.BusinessRepository;
import com.amazin.app.business.repository.BusinessInventoryRepository;
import com.amazin.app.supplier.model.SupplierEntity;
import com.amazin.app.supplier.repository.SupplierRepository;
import com.amazin.app.product.model.ProductEntity;
import com.amazin.app.product.model.ProductDTO;
import com.amazin.app.product.repository.ProductRepository;
import com.amazin.app.product.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import com.amazin.app.admin.service.DashboardEventService;
import com.amazin.app.common.toast.ToastService;
import com.amazin.app.notification.service.NotificationPublisher;

@Service
public class OrderService implements OrderServiceInterface {

    @Autowired
    private OrderRepository orderRepository;
    
    @Autowired
    private DashboardEventService dashboardEventService;

    @Autowired
    private OrderMapper orderMapper;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private BusinessRepository businessRepository;

    @Autowired
    private SupplierRepository supplierRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ProductService productService;

    @Autowired
    private BusinessInventoryRepository businessInventoryRepository;
    
    @Autowired
    private ToastService toastService;

    @Autowired
    private NotificationPublisher notificationPublisher;

    private static final Logger logger = LoggerFactory.getLogger(OrderService.class);
    private static final int BASE_DELIVERY_TIME = 20; // máximo 20 segundos (reducido de 40)
    private static final int MIN_DELIVERY_TIME = 5; // mínimo 5 segundos (reducido de 10)

    @Override
    public OrderEntity createOrder(OrderEntity order) {
        return orderRepository.save(order);
    }

    @Override
    public OrderEntity updateOrder(Long id, OrderEntity orderUpdated) {
        Optional<OrderEntity> orderExisting = orderRepository.findById(id);
        if (orderExisting.isPresent()) {
            OrderEntity order = orderExisting.get();
            order.setStatus(orderUpdated.getStatus());
            order.setOrderDate(orderUpdated.getOrderDate());
            order.setExpectedDeliveryDate(orderUpdated.getExpectedDeliveryDate());
            order.setActualDeliveryDate(orderUpdated.getActualDeliveryDate());
            order.setDescription(orderUpdated.getDescription());
            order.setTotalPrice(orderUpdated.getTotalPrice());
            return orderRepository.save(order);
        }
        return null;
    }

    @Override
    public void deleteOrder(Long id) {
        orderRepository.deleteById(id);
    }

    @Override
    public List<OrderEntity> listOrders() {
        return orderRepository.findAll();
    }

    @Override
    public List<OrderEntity> listByStatus(OrderEntity.OrderStatus status) {
        return orderRepository.findByStatus(status);
    }

    @Override
    public List<OrderEntity> listByBusiness(Long businessId) {
        return orderRepository.findByBusiness_BusinessId(businessId);
    }

    @Override
    public List<OrderEntity> listBySupplier(Long supplierId) {
        return orderRepository.findBySupplier_SupplierId(supplierId);
    }

    @Override
    public Optional<OrderEntity> getById(Long id) {
        return orderRepository.findById(id);
    }

    @Transactional
    public OrderDTO saveOrder(OrderDTO orderDTO) {
        // cargar business y supplier
        BusinessEntity business = businessRepository.findById(orderDTO.getBusinessId())
            .orElseThrow(() -> new IllegalArgumentException("Business no found"));
        
        SupplierEntity supplier = supplierRepository.findById(orderDTO.getSupplierId())
            .orElseThrow(() -> new IllegalArgumentException("Supplier no found"));

        // create entity order
        OrderEntity orderEntity = new OrderEntity();
        orderEntity.setBusiness(business);
        orderEntity.setSupplier(supplier);
        orderEntity.setStatus(orderDTO.getStatus() != null ? orderDTO.getStatus() : OrderEntity.OrderStatus.PLANNED);
        orderEntity.setOrderDate(orderDTO.getOrderDate() != null ? orderDTO.getOrderDate() : LocalDate.now());
        orderEntity.setExpectedDeliveryDate(orderDTO.getExpectedDeliveryDate());
        orderEntity.setDescription(orderDTO.getDescription());
        orderEntity.setTotalPrice(BigDecimal.ZERO);
        
        // calculate time de delivery basado en el índice de effectiveness del supplier
        BigDecimal efficiencyIndex = supplier.getEffectivenessIndex();
        if (efficiencyIndex != null) {
            orderEntity.setEstimatedDeliveryTime(calculateTimeDelivery(efficiencyIndex));
        } else {
            orderEntity.setEstimatedDeliveryTime(20); // valor por defecto al time máximo (reducido de 40)
        }
        orderEntity.setDeliveryStatus(OrderEntity.DeliveryStatus.PENDING);

        OrderEntity saved = orderRepository.save(orderEntity);
        return orderMapper.toDTO(saved);
    }

    // crea order con items - guarda products en database y crea items de order
    // optimizado para mejorar el rendimiento: operaciones en batch y notifications asíncronas
    @Transactional
    public OrderDTO createOrderWithItems(OrderDTO orderDTO, List<OrderItemDTO> items) {
        // create el order primero (esto calculateá el time de delivery)
        OrderDTO orderCreated = saveOrder(orderDTO);
        OrderEntity orderEntity = orderRepository.findById(orderCreated.getOrderId())
            .orElseThrow(() -> new RuntimeException("Failed to create order"));

        // get all los products de una vez en lugar de uno por uno
        List<Long> productIds = items.stream()
            .map(OrderItemDTO::getProductId)
            .filter(Objects::nonNull)
            .collect(Collectors.toList());
        
        if (productIds.isEmpty()) {
            throw new IllegalArgumentException("Todos los items deben tener un product ID válido.");
        }

        // get all los products en una sola query
        List<ProductEntity> products = productRepository.findAllById(productIds);
        if (products.size() != productIds.size()) {
            throw new IllegalArgumentException("Uno o más products no fueron founds.");
        }

        // create un mapa para search rápida
        Map<Long, ProductEntity> productMap = products.stream()
            .collect(Collectors.toMap(ProductEntity::getProductId, p -> p));

        // create all los items de order en memoria primero
        List<OrderItemEntity> itemEntities = new ArrayList<>();
        BigDecimal totalPrice = BigDecimal.ZERO;

        for (OrderItemDTO itemDTO : items) {
            ProductEntity productEntity = productMap.get(itemDTO.getProductId());
            if (productEntity == null) {
                throw new IllegalArgumentException("Product not found: " + itemDTO.getProductId());
            }

            // create item de order
            OrderItemEntity itemEntity = new OrderItemEntity(
                orderEntity,
                productEntity,
                itemDTO.getQuantity(),
                itemDTO.getUnitPrice()
            );
            itemEntities.add(itemEntity);
            totalPrice = totalPrice.add(itemEntity.getSubtotal());
        }

        // save all los items de una vez en lugar de uno por uno
        orderItemRepository.saveAll(itemEntities);

        // update total del order
        orderEntity.setTotalPrice(totalPrice);
        orderRepository.save(orderEntity);

        // publish eventos de forma asíncrona para no bloquear la response
        final OrderEntity finalOrderEntity = orderEntity;
        CompletableFuture.runAsync(() -> {
            // publish evento de creación de order para el dashboard
            try {
                String businessName = finalOrderEntity.getBusiness() != null ? 
                    finalOrderEntity.getBusiness().getName() : "Business desconocido";
                double amount = finalOrderEntity.getTotalPrice() != null ? 
                    finalOrderEntity.getTotalPrice().doubleValue() : 0.0;
                dashboardEventService.orderCreated(
                    finalOrderEntity.getOrderId().toString(),
                    businessName,
                    amount
                );
            } catch (Exception e) {
                logger.warn("Failed to publish evento de creación de order en dashboard", e);
            }

            // publish notificación en Redis para n8n (push notification)
            try {
                if (finalOrderEntity.getBusiness() != null && finalOrderEntity.getBusiness().getUser() != null) {
                    // usar el ID del user del business como String
                    String userId = String.valueOf(finalOrderEntity.getBusiness().getUser().getUser_id());
                    String title = "🎉 New Order!";
                    String body = String.format("Order #%d - $%.2f", 
                        finalOrderEntity.getOrderId(), 
                        finalOrderEntity.getTotalPrice() != null ? finalOrderEntity.getTotalPrice().doubleValue() : 0.0);
                    
                    Map<String, String> data = new HashMap<>();
                    data.put("type", "new_order");
                    data.put("orderId", finalOrderEntity.getOrderId().toString());
                    data.put("amount", finalOrderEntity.getTotalPrice() != null ? 
                        finalOrderEntity.getTotalPrice().toString() : "0.00");
                    data.put("screen", "order_details");
                    
                    notificationPublisher.publishNotification(userId, title, body, data);
                }
            } catch (Exception e) {
                logger.warn("Failed to publish notificación de new order en Redis", e);
            }
        });

        return orderMapper.toDTO(orderEntity);
    }

    // brand order como received y actualiza inventory
    @Transactional
    public OrderDTO receiveOrder(Long orderId, List<OrderItemDTO> itemsReceiveds) {
        OrderEntity order = orderRepository.findById(orderId)
            .orElseThrow(() -> new IllegalArgumentException("Order not found"));

        if (order.getStatus() != OrderEntity.OrderStatus.IN_TRANSIT && 
            order.getStatus() != OrderEntity.OrderStatus.SHIPPED) {
            throw new IllegalStateException("Solo se pueden receive orders en tránsito o enviados");
        }

        BusinessEntity business = order.getBusiness();

        // update inventory para cada item received
        for (OrderItemDTO itemReceived : itemsReceiveds) {
            ProductEntity product = productRepository.findById(itemReceived.getProductId())
                .orElseThrow(() -> new IllegalArgumentException("Product not found"));

            // search o create entrada de inventory
            BusinessInventoryEntity inventory = businessInventoryRepository
                .findByBusinessAndProduct(business, product);

            if (inventory == null) {
                inventory = new BusinessInventoryEntity();
                inventory.setBusiness(business);
                inventory.setProduct(product);
                inventory.setQuantity(0);
            }

            // add quantity recibida al inventory
            inventory.setQuantity(inventory.getQuantity() + itemReceived.getQuantity());
            businessInventoryRepository.save(inventory);
        }

        // update status del order
        order.setStatus(OrderEntity.OrderStatus.RECEIVED);
        order.setActualDeliveryDate(LocalDate.now());
        orderRepository.save(order);

        return orderMapper.toDTO(order);
    }

    // gets order con items
    public OrderDTO getOrderWithItems(Long orderId) {
        OrderEntity order = orderRepository.findById(orderId)
            .orElseThrow(() -> new IllegalArgumentException("Order not found"));
        
        return orderMapper.toDTO(order);
    }

    // calcula time de delivery basado en índice de effectiveness
    // fórmula: BASE_DELIVERY_TIME / efficiencyIndex
    // mayor eficiencia = delivery más rápida
    // el result se limita entre MIN_DELIVERY_TIME y BASE_DELIVERY_TIME
    public Integer calculateTimeDelivery(BigDecimal efficiencyIndex) {
        if (efficiencyIndex == null || efficiencyIndex.compareTo(BigDecimal.ZERO) <= 0) {
            return BASE_DELIVERY_TIME;
        }
        
        // calculate: BASE_DELIVERY_TIME / efficiencyIndex
        double calculatedTime = BASE_DELIVERY_TIME / efficiencyIndex.doubleValue();
        
        // limitar entre MIN y MAX
        int deliveryTime = (int) Math.round(calculatedTime);
        deliveryTime = Math.max(MIN_DELIVERY_TIME, Math.min(BASE_DELIVERY_TIME, deliveryTime));
        
        return deliveryTime;
    }

    // simula proceso de delivery de forma asíncrona
    @Async
    @Transactional
    public CompletableFuture<Void> simulateDelivery(Long orderId) {
        OrderEntity order = orderRepository.findById(orderId)
            .orElseThrow(() -> new RuntimeException("Order not found"));
        
        // get el time de delivery estimated
        Integer deliveryTime = order.getEstimatedDeliveryTime();
        if (deliveryTime == null || deliveryTime <= 0) {
            deliveryTime = 20; // valor por defecto al time máximo (reducido de 40)
        }
        
        // simulate proceso de delivery
        try {
            // update status a IN_PROGRESS
            order.setDeliveryStatus(OrderEntity.DeliveryStatus.IN_PROGRESS);
            order.setStatus(OrderEntity.OrderStatus.IN_TRANSIT);
            orderRepository.save(order);

            logger.info("Esperando time de delivery: {} segundos", deliveryTime);
            // esperar time de delivery (simulado) - convertir segundos a milisegundos
            Thread.sleep(deliveryTime * 1000L);
            
            logger.info("Time de delivery transcurrido");
            
            // update status a DELIVERED
            order.setDeliveryStatus(OrderEntity.DeliveryStatus.DELIVERED);
            order.setActualDeliveryTime(deliveryTime);
            order.setStatus(OrderEntity.OrderStatus.IN_TRANSIT); // mantener como IN_TRANSIT hasta receive manualmente
            orderRepository.save(order);
            
            // publish evento de order deliverydo para el dashboard
            try {
                double amount = order.getTotalPrice() != null ? 
                    order.getTotalPrice().doubleValue() : 0.0;
                dashboardEventService.orderDelivered(
                    order.getOrderId().toString(),
                    amount
                );
            } catch (Exception e) {
                logger.warn("Failed to publish evento de order deliverydo en dashboard", e);
            }
            
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            order.setDeliveryStatus(OrderEntity.DeliveryStatus.FAILED);
            orderRepository.save(order);
        } catch (Exception e) {
            order.setDeliveryStatus(OrderEntity.DeliveryStatus.FAILED);
            orderRepository.save(order);
            throw new RuntimeException("Error during delivery simulation", e);
        }
        
        return CompletableFuture.completedFuture(null);
    }
}

