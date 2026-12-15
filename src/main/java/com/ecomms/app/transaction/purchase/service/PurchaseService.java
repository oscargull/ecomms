package com.ecomms.app.transaction.purchase.service;

import com.ecomms.app.delivery.dto.RouteDTO;
import com.ecomms.app.delivery.dto.DeliveryDTO;
import com.ecomms.app.delivery.service.DeliveryRedisService;
import com.ecomms.app.delivery.service.RoutesService;
import com.ecomms.app.transaction.purchase.dto.PurchaseDeliverySummaryDTO;
import com.ecomms.app.transaction.purchase.model.PurchaseEntity;
import com.ecomms.app.transaction.purchase.model.PurchaseItemEntity;
import com.ecomms.app.transaction.purchase.repository.PurchaseItemRepository;
import com.ecomms.app.transaction.purchase.repository.PurchaseRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@Slf4j
public class PurchaseService implements PurchaseServiceInterface {

    @Autowired
    private PurchaseRepository repository;

    @Autowired
    private PurchaseItemRepository purchaseItemRepository;

    @Autowired
    private RoutesService routesService;

    @Autowired
    private DeliveryRedisService deliveryRedisService;

    @Override
    public PurchaseEntity createPurchase(PurchaseEntity purchase) {
        return repository.save(purchase);
    }

    @Override
    public PurchaseEntity updatePurchase(Long id, PurchaseEntity purchaseUpdated) {
        return repository.findById(id).map(purchase ->{
            purchase.setStatus(purchaseUpdated.getStatus());
            purchase.setDescription(purchaseUpdated.getDescription());
            purchase.setPurchaseDate(purchaseUpdated.getPurchaseDate());
            purchase.setExpectedDeliveryDate(purchaseUpdated.getExpectedDeliveryDate());
            purchase.setActualDeliveryDate(purchaseUpdated.getActualDeliveryDate());
            purchase.setTotalPrice(purchaseUpdated.getTotalPrice());
            purchase.setDeliveryAddress(purchaseUpdated.getDeliveryAddress());
            return repository.save(purchase);
        }).orElse(null);
    }

    @Override
    public void deletePurchase(Long id) {
        repository.deleteById(id);
    }

    @Override
    public List<PurchaseEntity> listPurchases() {
        return repository.findAll();
    }

    @Override
    public List<PurchaseEntity> listByStatus(PurchaseEntity.PurchaseStatus status) {
        return repository.findByStatus(status);
    }

    @Override
    public List<PurchaseEntity> listByCustomer(Long customerId) {
        return repository.findByCustomer_CustomerId(customerId);
    }

    @Override
    public Optional<PurchaseEntity> getById(Long id) {
        return repository.findById(id);
    }

    public PurchaseEntity searchPurchasesById(Long purchaseId) {
        PurchaseEntity purchase;
        if (purchaseId != null) {
            purchase = repository.findById(purchaseId).orElse(null);
        } else {
             purchase = null;
        }
        return purchase;
    }


    // Método wrapper simple usado en múltiples lugares del controller
    public void save(PurchaseEntity purchase) {
        repository.save(purchase);
    }

    //USED_ONCE - método wrapper simple, considerar usar repository.deleteById directamente
    public void delete(Long id) {
        repository.deleteById(id);
    }

    /**
     * Construye un pequeño summary de delivery para una purchase concreta,
     * incluyendo stores implicadas, items approved y, si existe,
     * algunos datos de la route de reparto calculada.
     */
    public PurchaseDeliverySummaryDTO buildSummaryDelivery(Long purchaseId) {
        if (purchaseId == null) {
            throw new IllegalArgumentException("El identificador de la purchase es obligatorio");
        }

        List<PurchaseItemEntity> items = purchaseItemRepository.findByPurchase_PurchaseId(purchaseId);
        if (items == null || items.isEmpty()) {
            throw new IllegalArgumentException("No se findon líneas de purchase para la purchase " + purchaseId);
        }

        int totalItems = items.size();
        int itemsApproved = (int) items.stream()
                .filter(i -> Boolean.TRUE.equals(i.getApproved()))
                .count();

        Map<Long, List<PurchaseItemEntity>> itemsByBusiness = items.stream()
                .filter(i -> i.getBusiness() != null && i.getBusiness().getBusinessId() != null)
                .collect(Collectors.groupingBy(i -> i.getBusiness().getBusinessId()));

        int totalStores = itemsByBusiness.size();
        int storesCompletamenteAprobadas = (int) itemsByBusiness.values().stream()
                .filter(lista -> lista.stream().allMatch(i -> Boolean.TRUE.equals(i.getApproved())))
                .count();

        Double totalDistanceKm = null;
        List<List<Double>> routeGeometry = null;

        try {
            Optional<RouteDTO> routeOpt = routesService.getLatestRoute(purchaseId);
            if (routeOpt.isPresent() && routeOpt.get().getMetrics() != null) {
                RouteDTO.RouteMetrics metrics = routeOpt.get().getMetrics();
                totalDistanceKm = metrics.getTotalDistanceMeters() > 0
                        ? metrics.getTotalDistanceMeters() / 1000.0
                        : null;
                routeGeometry = metrics.getRouteGeometry();
            }
        } catch (Exception e) {
            log.warn("No se pudo get la route de delivery para la purchase {}: {}", purchaseId, e.getMessage());
        }

        return PurchaseDeliverySummaryDTO.builder()
                .purchaseId(purchaseId)
                .totalStores(totalStores)
                .storesCompletamenteAprobadas(storesCompletamenteAprobadas)
                .totalItems(totalItems)
                .itemsApproved(itemsApproved)
                .totalDistanceKm(totalDistanceKm)
                .routeGeometry(routeGeometry)
                .build();
    }

    public boolean areAllItemsApproved(Long purchaseId) {
        long pendingCount = purchaseItemRepository.countByPurchase_PurchaseIdAndApprovedFalse(purchaseId);
        List<PurchaseItemEntity> allItems = purchaseItemRepository.findByPurchase_PurchaseId(purchaseId);
        long totalCount = allItems != null ? allItems.size() : 0;
        log.info("Purchase {}: {} items pending de approval de {} totales", purchaseId, pendingCount, totalCount);
        return pendingCount == 0;
    }

    public void startDeliverySiPurchaseLista(Long purchaseId) {
        log.info("🚚 [StartDelivery] Verificando si la purchase {} está lista para start delivery en Redis", purchaseId);
        
        if (!areAllItemsApproved(purchaseId)) {
            log.info("🚚 [StartDelivery] Purchase {} aún no tiene all los items approved. No se startá la delivery todavía.", purchaseId);
            return;
        }
        
        log.info("🚚 [StartDelivery] ✓ Todos los items de la purchase {} han sido approved. Procediendo a start delivery...", purchaseId);
        
        Optional<PurchaseEntity> purchaseOpt = repository.findById(purchaseId);
        if (purchaseOpt.isEmpty()) {
            log.warn("Purchase {} no encontrada al intentar start delivery", purchaseId);
            return;
        }
        
        PurchaseEntity purchase = purchaseOpt.get();
        log.info("Status actual de purchase {}: {}", purchaseId, purchase.getStatus());
        
        // Update purchase state to CONFIRMED if all items are approved
        if (purchase.getStatus() == PurchaseEntity.PurchaseStatus.PENDING) {
            purchase.setStatus(PurchaseEntity.PurchaseStatus.CONFIRMED);
            repository.save(purchase);
            log.info("Status de purchase {} updated a CONFIRMED", purchaseId);
        }
        
        if (purchase.getStatus() == PurchaseEntity.PurchaseStatus.PENDING ||
                purchase.getStatus() == PurchaseEntity.PurchaseStatus.CONFIRMED) {
            try {
                log.info("🚛 [PurchaseService] Iniciando cálculo de route para purchase {}", purchaseId);
                RouteDTO route = routesService.calculateOptimalRoute(purchaseId);
                String routeIdStr = route.getRouteId() != null ? route.getRouteId().toString() : null;
                log.info("🚛 [PurchaseService] Route calculada successfully para purchase {}. RouteId: {}", purchaseId, routeIdStr);
                
                // Create delivery en Redis para WebSocket
                try {
                    String deliveryId = routeIdStr != null ? routeIdStr : "delivery-" + purchaseId;
                    Long customerId = purchase.getCustomer() != null ? purchase.getCustomer().getCustomerId() : null;
                    
                    log.info("🚚 [PurchaseService] Preparando DeliveryDTO - deliveryId: {}, purchaseId: {}, customerId: {}, routeId: {}", 
                            deliveryId, purchaseId, customerId, routeIdStr);
                    
                    DeliveryDTO deliveryStatus = DeliveryDTO.builder()
                            .deliveryId(deliveryId)
                            .driverId(null) // Se puede assign después
                            .purchaseId(purchaseId)
                            .customerId(customerId)
                            .route(route)
                            .build();
                    
                    log.info("🚚 [PurchaseService] Creando delivery en Redis para purchase {} - deliveryId: {}, customerId: {}, routeId: {}", 
                            purchaseId, deliveryId, customerId, routeIdStr);
                    deliveryRedisService.startDelivery(deliveryStatus);
                    log.info("🚚 [PurchaseService] ✓ Delivery created successfully en Redis para purchase {} - deliveryId: {}", 
                            purchaseId, deliveryId);
                } catch (Exception redisEx) {
                    log.error("🚚 [PurchaseService] ✗ Failed to create delivery en Redis para purchase {}: {}", 
                            purchaseId, redisEx.getMessage(), redisEx);
                }
            } catch (Exception e) {
                log.error("Failed to start el proceso de delivery para purchase {}", purchaseId, e);
                throw new RuntimeException("Failed to start el proceso de delivery", e);
            }
        } else {
            log.warn("Purchase {} no puede start delivery porque su status es {} (debe ser PENDING o CONFIRMED)", 
                    purchaseId, purchase.getStatus());
        }
    }
}

