package com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.service;

import com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.model.PedidoEntity;
import com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.model.PedidoDTO;
import com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.model.PedidoMapper;
import com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.model.PedidoItemEntity;
import com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.model.PedidoItemDTO;
import com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.repository.PedidoRepository;
import com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.repository.PedidoItemRepository;
import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioEntity;
import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioInventarioEntity;
import com.cursoserbatic.proyecto.locallyapp.negocio.repository.NegocioRepository;
import com.cursoserbatic.proyecto.locallyapp.negocio.repository.NegocioInventarioRepository;
import com.cursoserbatic.proyecto.locallyapp.proveedor.model.ProveedorEntity;
import com.cursoserbatic.proyecto.locallyapp.proveedor.repository.ProveedorRepository;
import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoEntity;
import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoDTO;
import com.cursoserbatic.proyecto.locallyapp.producto.repository.ProductoRepository;
import com.cursoserbatic.proyecto.locallyapp.producto.service.ProductoService;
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
import com.cursoserbatic.proyecto.locallyapp.admin.service.DashboardEventService;
import com.cursoserbatic.proyecto.locallyapp.common.toast.ToastService;
import com.cursoserbatic.proyecto.locallyapp.notification.service.NotificationPublisher;

@Service
public class PedidoService implements PedidoServiceInterface {

    @Autowired
    private PedidoRepository pedidoRepository;
    
    @Autowired
    private DashboardEventService dashboardEventService;

    @Autowired
    private PedidoMapper pedidoMapper;

    @Autowired
    private PedidoItemRepository pedidoItemRepository;

    @Autowired
    private NegocioRepository negocioRepository;

    @Autowired
    private ProveedorRepository proveedorRepository;

    @Autowired
    private ProductoRepository productoRepository;

    @Autowired
    private ProductoService productoService;

    @Autowired
    private NegocioInventarioRepository negocioInventarioRepository;
    
    @Autowired
    private ToastService toastService;

    @Autowired
    private NotificationPublisher notificationPublisher;

    private static final Logger logger = LoggerFactory.getLogger(PedidoService.class);
    private static final int BASE_DELIVERY_TIME = 20; // máximo 20 segundos (reducido de 40)
    private static final int MIN_DELIVERY_TIME = 5; // mínimo 5 segundos (reducido de 10)

    @Override
    public PedidoEntity crearPedido(PedidoEntity pedido) {
        return pedidoRepository.save(pedido);
    }

    @Override
    public PedidoEntity actualizarPedido(Long id, PedidoEntity pedidoActualizado) {
        Optional<PedidoEntity> pedidoExistente = pedidoRepository.findById(id);
        if (pedidoExistente.isPresent()) {
            PedidoEntity pedido = pedidoExistente.get();
            pedido.setEstado(pedidoActualizado.getEstado());
            pedido.setFechaPedido(pedidoActualizado.getFechaPedido());
            pedido.setFechaEntregaEsperada(pedidoActualizado.getFechaEntregaEsperada());
            pedido.setFechaEntregaReal(pedidoActualizado.getFechaEntregaReal());
            pedido.setDescripcion(pedidoActualizado.getDescripcion());
            pedido.setPrecioTotal(pedidoActualizado.getPrecioTotal());
            return pedidoRepository.save(pedido);
        }
        return null;
    }

    @Override
    public void eliminarPedido(Long id) {
        pedidoRepository.deleteById(id);
    }

    @Override
    public List<PedidoEntity> listarPedidos() {
        return pedidoRepository.findAll();
    }

    @Override
    public List<PedidoEntity> listarPorEstado(PedidoEntity.EstadoPedido estado) {
        return pedidoRepository.findByEstado(estado);
    }

    @Override
    public List<PedidoEntity> listarPorNegocio(Long negocioId) {
        return pedidoRepository.findByNegocio_NegocioId(negocioId);
    }

    @Override
    public List<PedidoEntity> listarPorProveedor(Long proveedorId) {
        return pedidoRepository.findByProveedor_ProveedorId(proveedorId);
    }

    @Override
    public Optional<PedidoEntity> obtenerPorId(Long id) {
        return pedidoRepository.findById(id);
    }

    @Transactional
    public PedidoDTO guardarPedido(PedidoDTO pedidoDTO) {
        // cargar negocio y proveedor
        NegocioEntity negocio = negocioRepository.findById(pedidoDTO.getNegocioId())
            .orElseThrow(() -> new IllegalArgumentException("Negocio no encontrado"));
        
        ProveedorEntity proveedor = proveedorRepository.findById(pedidoDTO.getProveedorId())
            .orElseThrow(() -> new IllegalArgumentException("Proveedor no encontrado"));

        // crear entidad pedido
        PedidoEntity pedidoEntity = new PedidoEntity();
        pedidoEntity.setNegocio(negocio);
        pedidoEntity.setProveedor(proveedor);
        pedidoEntity.setEstado(pedidoDTO.getEstado() != null ? pedidoDTO.getEstado() : PedidoEntity.EstadoPedido.PLANIFICADO);
        pedidoEntity.setFechaPedido(pedidoDTO.getFechaPedido() != null ? pedidoDTO.getFechaPedido() : LocalDate.now());
        pedidoEntity.setFechaEntregaEsperada(pedidoDTO.getFechaEntregaEsperada());
        pedidoEntity.setDescripcion(pedidoDTO.getDescripcion());
        pedidoEntity.setPrecioTotal(BigDecimal.ZERO);
        
        // calcular tiempo de entrega basado en el índice de efectividad del proveedor
        BigDecimal efficiencyIndex = proveedor.getIndiceEfectividad();
        if (efficiencyIndex != null) {
            pedidoEntity.setTiempoEntregaEstimado(calcularTiempoEntrega(efficiencyIndex));
        } else {
            pedidoEntity.setTiempoEntregaEstimado(20); // valor por defecto al tiempo máximo (reducido de 40)
        }
        pedidoEntity.setEstadoEntrega(PedidoEntity.EstadoEntrega.PENDING);

        PedidoEntity saved = pedidoRepository.save(pedidoEntity);
        return pedidoMapper.toDTO(saved);
    }

    // crea pedido con items - guarda productos en base de datos y crea items de pedido
    // optimizado para mejorar el rendimiento: operaciones en batch y notificaciones asíncronas
    @Transactional
    public PedidoDTO crearPedidoConItems(PedidoDTO pedidoDTO, List<PedidoItemDTO> items) {
        // crear el pedido primero (esto calculará el tiempo de entrega)
        PedidoDTO pedidoCreado = guardarPedido(pedidoDTO);
        PedidoEntity pedidoEntity = pedidoRepository.findById(pedidoCreado.getPedidoId())
            .orElseThrow(() -> new RuntimeException("Error al crear pedido"));

        // obtener todos los productos de una vez en lugar de uno por uno
        List<Long> productoIds = items.stream()
            .map(PedidoItemDTO::getProductoId)
            .filter(Objects::nonNull)
            .collect(Collectors.toList());
        
        if (productoIds.isEmpty()) {
            throw new IllegalArgumentException("Todos los items deben tener un producto ID válido.");
        }

        // obtener todos los productos en una sola consulta
        List<ProductoEntity> productos = productoRepository.findAllById(productoIds);
        if (productos.size() != productoIds.size()) {
            throw new IllegalArgumentException("Uno o más productos no fueron encontrados.");
        }

        // crear un mapa para búsqueda rápida
        Map<Long, ProductoEntity> productoMap = productos.stream()
            .collect(Collectors.toMap(ProductoEntity::getProductoId, p -> p));

        // crear todos los items de pedido en memoria primero
        List<PedidoItemEntity> itemEntities = new ArrayList<>();
        BigDecimal precioTotal = BigDecimal.ZERO;

        for (PedidoItemDTO itemDTO : items) {
            ProductoEntity productoEntity = productoMap.get(itemDTO.getProductoId());
            if (productoEntity == null) {
                throw new IllegalArgumentException("Producto no encontrado: " + itemDTO.getProductoId());
            }

            // crear item de pedido
            PedidoItemEntity itemEntity = new PedidoItemEntity(
                pedidoEntity,
                productoEntity,
                itemDTO.getCantidad(),
                itemDTO.getPrecioUnitario()
            );
            itemEntities.add(itemEntity);
            precioTotal = precioTotal.add(itemEntity.getPrecioSubtotal());
        }

        // guardar todos los items de una vez en lugar de uno por uno
        pedidoItemRepository.saveAll(itemEntities);

        // actualizar total del pedido
        pedidoEntity.setPrecioTotal(precioTotal);
        pedidoRepository.save(pedidoEntity);

        // publicar eventos de forma asíncrona para no bloquear la respuesta
        final PedidoEntity finalPedidoEntity = pedidoEntity;
        CompletableFuture.runAsync(() -> {
            // publicar evento de creación de pedido para el dashboard
            try {
                String negocioName = finalPedidoEntity.getNegocio() != null ? 
                    finalPedidoEntity.getNegocio().getNombre() : "Negocio desconocido";
                double amount = finalPedidoEntity.getPrecioTotal() != null ? 
                    finalPedidoEntity.getPrecioTotal().doubleValue() : 0.0;
                dashboardEventService.orderCreated(
                    finalPedidoEntity.getPedidoId().toString(),
                    negocioName,
                    amount
                );
            } catch (Exception e) {
                logger.warn("Error al publicar evento de creación de pedido en dashboard", e);
            }

            // publicar notificación en Redis para n8n (push notification)
            try {
                if (finalPedidoEntity.getNegocio() != null && finalPedidoEntity.getNegocio().getUsuario() != null) {
                    // usar el ID del usuario del negocio como String
                    String userId = String.valueOf(finalPedidoEntity.getNegocio().getUsuario().getUsuario_id());
                    String title = "🎉 Nuevo Pedido!";
                    String body = String.format("Pedido #%d - $%.2f", 
                        finalPedidoEntity.getPedidoId(), 
                        finalPedidoEntity.getPrecioTotal() != null ? finalPedidoEntity.getPrecioTotal().doubleValue() : 0.0);
                    
                    Map<String, String> data = new HashMap<>();
                    data.put("type", "new_order");
                    data.put("orderId", finalPedidoEntity.getPedidoId().toString());
                    data.put("amount", finalPedidoEntity.getPrecioTotal() != null ? 
                        finalPedidoEntity.getPrecioTotal().toString() : "0.00");
                    data.put("screen", "order_details");
                    
                    notificationPublisher.publicarNotificacion(userId, title, body, data);
                }
            } catch (Exception e) {
                logger.warn("Error al publicar notificación de nuevo pedido en Redis", e);
            }
        });

        return pedidoMapper.toDTO(pedidoEntity);
    }

    // marca pedido como recibido y actualiza inventario
    @Transactional
    public PedidoDTO recibirPedido(Long pedidoId, List<PedidoItemDTO> itemsRecibidos) {
        PedidoEntity pedido = pedidoRepository.findById(pedidoId)
            .orElseThrow(() -> new IllegalArgumentException("Pedido no encontrado"));

        if (pedido.getEstado() != PedidoEntity.EstadoPedido.EN_TRANSITO && 
            pedido.getEstado() != PedidoEntity.EstadoPedido.ENVIADO) {
            throw new IllegalStateException("Solo se pueden recibir pedidos en tránsito o enviados");
        }

        NegocioEntity negocio = pedido.getNegocio();

        // actualizar inventario para cada item recibido
        for (PedidoItemDTO itemRecibido : itemsRecibidos) {
            ProductoEntity producto = productoRepository.findById(itemRecibido.getProductoId())
                .orElseThrow(() -> new IllegalArgumentException("Producto no encontrado"));

            // buscar o crear entrada de inventario
            NegocioInventarioEntity inventario = negocioInventarioRepository
                .findByNegocioAndProducto(negocio, producto);

            if (inventario == null) {
                inventario = new NegocioInventarioEntity();
                inventario.setNegocio(negocio);
                inventario.setProducto(producto);
                inventario.setCantidad(0);
            }

            // agregar cantidad recibida al inventario
            inventario.setCantidad(inventario.getCantidad() + itemRecibido.getCantidad());
            negocioInventarioRepository.save(inventario);
        }

        // actualizar estado del pedido
        pedido.setEstado(PedidoEntity.EstadoPedido.RECIBIDO);
        pedido.setFechaEntregaReal(LocalDate.now());
        pedidoRepository.save(pedido);

        return pedidoMapper.toDTO(pedido);
    }

    // obtiene pedido con items
    public PedidoDTO obtenerPedidoConItems(Long pedidoId) {
        PedidoEntity pedido = pedidoRepository.findById(pedidoId)
            .orElseThrow(() -> new IllegalArgumentException("Pedido no encontrado"));
        
        return pedidoMapper.toDTO(pedido);
    }

    // calcula tiempo de entrega basado en índice de efectividad
    // fórmula: BASE_DELIVERY_TIME / efficiencyIndex
    // mayor eficiencia = entrega más rápida
    // el resultado se limita entre MIN_DELIVERY_TIME y BASE_DELIVERY_TIME
    public Integer calcularTiempoEntrega(BigDecimal efficiencyIndex) {
        if (efficiencyIndex == null || efficiencyIndex.compareTo(BigDecimal.ZERO) <= 0) {
            return BASE_DELIVERY_TIME;
        }
        
        // calcular: BASE_DELIVERY_TIME / efficiencyIndex
        double calculatedTime = BASE_DELIVERY_TIME / efficiencyIndex.doubleValue();
        
        // limitar entre MIN y MAX
        int deliveryTime = (int) Math.round(calculatedTime);
        deliveryTime = Math.max(MIN_DELIVERY_TIME, Math.min(BASE_DELIVERY_TIME, deliveryTime));
        
        return deliveryTime;
    }

    // simula proceso de entrega de forma asíncrona
    @Async
    @Transactional
    public CompletableFuture<Void> simularEntrega(Long pedidoId) {
        PedidoEntity pedido = pedidoRepository.findById(pedidoId)
            .orElseThrow(() -> new RuntimeException("Pedido no encontrado"));
        
        // obtener el tiempo de entrega estimado
        Integer deliveryTime = pedido.getTiempoEntregaEstimado();
        if (deliveryTime == null || deliveryTime <= 0) {
            deliveryTime = 20; // valor por defecto al tiempo máximo (reducido de 40)
        }
        
        // simular proceso de entrega
        try {
            // actualizar estado a IN_PROGRESS
            pedido.setEstadoEntrega(PedidoEntity.EstadoEntrega.IN_PROGRESS);
            pedido.setEstado(PedidoEntity.EstadoPedido.EN_TRANSITO);
            pedidoRepository.save(pedido);

            logger.info("Esperando tiempo de entrega: {} segundos", deliveryTime);
            // esperar tiempo de entrega (simulado) - convertir segundos a milisegundos
            Thread.sleep(deliveryTime * 1000L);
            
            logger.info("Tiempo de entrega transcurrido");
            
            // actualizar estado a DELIVERED
            pedido.setEstadoEntrega(PedidoEntity.EstadoEntrega.DELIVERED);
            pedido.setTiempoEntregaReal(deliveryTime);
            pedido.setEstado(PedidoEntity.EstadoPedido.EN_TRANSITO); // mantener como EN_TRANSITO hasta recibir manualmente
            pedidoRepository.save(pedido);
            
            // publicar evento de pedido entregado para el dashboard
            try {
                double amount = pedido.getPrecioTotal() != null ? 
                    pedido.getPrecioTotal().doubleValue() : 0.0;
                dashboardEventService.orderDelivered(
                    pedido.getPedidoId().toString(),
                    amount
                );
            } catch (Exception e) {
                logger.warn("Error al publicar evento de pedido entregado en dashboard", e);
            }
            
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            pedido.setEstadoEntrega(PedidoEntity.EstadoEntrega.FAILED);
            pedidoRepository.save(pedido);
        } catch (Exception e) {
            pedido.setEstadoEntrega(PedidoEntity.EstadoEntrega.FAILED);
            pedidoRepository.save(pedido);
            throw new RuntimeException("Error during delivery simulation", e);
        }
        
        return CompletableFuture.completedFuture(null);
    }
}

