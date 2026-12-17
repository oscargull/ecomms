package com.ecomms.app.business.service;

import com.ecomms.app.business.model.BusinessEntity;
import com.ecomms.app.business.dto.BusinessStatsDTO;
import com.ecomms.app.business.repository.BusinessRepository;
import com.ecomms.app.transaction.purchase.model.PurchaseEntity;
import com.ecomms.app.transaction.purchase.model.PurchaseItemEntity;
import com.ecomms.app.transaction.purchase.repository.PurchaseItemRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class BusinessStatisticsService {

    private final BusinessRepository businessRepository;
    private final PurchaseItemRepository purchaseItemRepository;

    public BusinessStatisticsService(BusinessRepository businessRepository,
                                      PurchaseItemRepository purchaseItemRepository) {
        this.businessRepository = businessRepository;
        this.purchaseItemRepository = purchaseItemRepository;
    }

    public BusinessStatsDTO getStatistics(Long businessId) {
        BusinessEntity business = businessRepository.findById(businessId)
                .orElseThrow(() -> new IllegalArgumentException("Business no found: " + businessId));

        List<PurchaseItemEntity> items = purchaseItemRepository.findByBusiness_BusinessId(business.getBusinessId());

        BigDecimal totalSales = BigDecimal.ZERO;
        BigDecimal salesLast30Days = BigDecimal.ZERO;
        Map<String, Long> ordersByStatus = new HashMap<>();
        Map<Long, Map<String, Object>> topProductsMap = new HashMap<>();
        Set<Long> uniqueOrders = new HashSet<>();

        LocalDateTime hace30Dias = LocalDateTime.now().minusDays(30);

        for (PurchaseItemEntity item : items) {
            PurchaseEntity purchase = item.getPurchase();
            if (purchase == null) continue;

            // one count per order, not per line
            String status = purchase.getStatus() != null ? purchase.getStatus().name() : "PENDING";
            if (uniqueOrders.add(purchase.getPurchaseId())) ordersByStatus.merge(status, 1L, Long::sum);
            if (purchase.getStatus() == PurchaseEntity.PurchaseStatus.CANCELLED) continue; // not a sale

            BigDecimal subtotal = item.getSubtotal() != null
                    ? item.getSubtotal()
                    : item.getUnitPrice() != null
                        ? item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()))
                        : BigDecimal.ZERO;

            totalSales = totalSales.add(subtotal);
            if (purchase.getPurchaseDate() != null && purchase.getPurchaseDate().isAfter(hace30Dias)) {
                salesLast30Days = salesLast30Days.add(subtotal);
            }

            if (item.getProduct() != null) {
                Long productId = item.getProduct().getProductId();
                Map<String, Object> productData = topProductsMap.computeIfAbsent(productId, id -> {
                    Map<String, Object> entry = new HashMap<>();
                    entry.put("productId", productId);
                    entry.put("title", item.getProduct().getTitle());
                    entry.put("soldQuantity", 0L);
                    entry.put("totalRevenue", BigDecimal.ZERO);
                    return entry;
                });
                productData.put("soldQuantity", ((Long) productData.get("soldQuantity")) + item.getQuantity());
                productData.put("totalRevenue", ((BigDecimal) productData.get("totalRevenue")).add(subtotal));
            }
        }

        List<Map<String, Object>> topProducts = topProductsMap.values().stream()
                .sorted(Comparator.comparing(p -> (Long) p.get("soldQuantity"), Comparator.reverseOrder()))
                .limit(5)
                .collect(Collectors.toList());

        BusinessStatsDTO dto = new BusinessStatsDTO();
        dto.setTotalSales(totalSales);
        dto.setSalesLast30Days(salesLast30Days);
        dto.setTotalOrders((long) uniqueOrders.size());
        dto.setOrdersByStatus(ordersByStatus);
        dto.setTopProducts(topProducts);
        return dto;
    }
}
