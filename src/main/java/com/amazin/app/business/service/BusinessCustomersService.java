package com.amazin.app.business.service;

import com.amazin.app.customer.model.CustomerEntity;
import com.amazin.app.business.model.BusinessCustomerEntity;
import com.amazin.app.business.dto.BusinessCustomerDTO;
import com.amazin.app.business.model.BusinessEntity;
import com.amazin.app.business.repository.BusinessCustomerRepository;
import com.amazin.app.business.repository.BusinessRepository;
import com.amazin.app.transaction.purchase.model.PurchaseEntity;
import com.amazin.app.transaction.purchase.model.PurchaseItemEntity;
import com.amazin.app.transaction.purchase.repository.PurchaseItemRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class BusinessCustomersService {

    private final BusinessRepository businessRepository;
    private final PurchaseItemRepository purchaseItemRepository;
    private final BusinessCustomerRepository businessCustomerRepository;

    public BusinessCustomersService(
            BusinessRepository businessRepository,
            PurchaseItemRepository purchaseItemRepository,
            BusinessCustomerRepository businessCustomerRepository
    ) {
        this.businessRepository = businessRepository;
        this.purchaseItemRepository = purchaseItemRepository;
        this.businessCustomerRepository = businessCustomerRepository;
    }

    /**
     * Obtiene un summary de customers para un business concreto a partir de los
     * items de purchase asociados a ese business.
     *
     * Nota: se agregan purchases históricas, sin rango temporal de momento.
     */
    public List<BusinessCustomerDTO> getCustomersByBusiness(Long businessId) {
        BusinessEntity business = businessRepository.findById(businessId)
                .orElseThrow(() -> new IllegalArgumentException("Business no found: " + businessId));

        List<PurchaseItemEntity> items = purchaseItemRepository.findByBusiness_BusinessId(businessId);

        Map<Long, CustomerStats> statsByCustomer = new HashMap<>();

        for (PurchaseItemEntity item : items) {
            PurchaseEntity purchase = item.getPurchase();
            if (purchase == null || purchase.getCustomer() == null) {
                continue;
            }
            CustomerEntity customer = purchase.getCustomer();
            Long customerId = customer.getCustomerId();

            CustomerStats stats = statsByCustomer.computeIfAbsent(customerId, id -> new CustomerStats(customer));
            // Incrementar contador de orders únicos por purchase
            stats.purchaseIds.add(purchase.getPurchaseId());
            // Sumar total de la purchase (incluye ya el delivery_cost)
            if (purchase.getTotalPrice() != null) {
                stats.totalSpent = stats.totalSpent.add(purchase.getTotalPrice());
            }
        }

        // Cargar info VIP en bloque para evitar muchas queries
        List<BusinessCustomerEntity> relacionesVip = businessCustomerRepository.findByBusiness(business);
        Set<Long> customersVip = relacionesVip.stream()
                .filter(rel -> Boolean.TRUE.equals(rel.getEsVip()) && rel.getCustomer() != null)
                .map(rel -> rel.getCustomer().getCustomerId())
                .collect(Collectors.toSet());

        return statsByCustomer.values().stream()
                .map(stats -> {
                    BusinessCustomerDTO dto = new BusinessCustomerDTO();
                    dto.setCustomerId(stats.customer.getCustomerId());
                    dto.setName(stats.customer.getName());
                    dto.setLastNames(stats.customer.getLastNames());
                    dto.setPhone(stats.customer.getPhone());
                    dto.setTotalOrders((long) stats.purchaseIds.size());
                    dto.setTotalSpent(stats.totalSpent);
                    dto.setVip(customersVip.contains(stats.customer.getCustomerId()));
                    return dto;
                })
                // Ordenar por dinero gastado descendente
                .sorted(Comparator.comparing(BusinessCustomerDTO::getTotalSpent,
                        Comparator.nullsFirst(Comparator.reverseOrder())))
                .toList();
    }

    /**
     * Brand o desbrand a un customer como VIP para un business concreto.
     */
    public void establecerVip(Long businessId, Long customerId, boolean vip) {
        BusinessEntity business = businessRepository.findById(businessId)
                .orElseThrow(() -> new IllegalArgumentException("Business no found: " + businessId));
        CustomerEntity customer = new CustomerEntity();
        customer.setCustomerId(customerId);

        Optional<BusinessCustomerEntity> existingOpt = businessCustomerRepository.findByBusinessAndCustomer(business, customer);
        BusinessCustomerEntity entity = existingOpt.orElseGet(() -> {
            BusinessCustomerEntity relation = new BusinessCustomerEntity();
            relation.setBusiness(business);
            relation.setCustomer(customer);
            return relation;
        });
        entity.setEsVip(vip);
        businessCustomerRepository.save(entity);
    }

    /**
     * Indica si un customer es VIP para un business. Devuelve false si no hay relación.
     */
    public boolean esVip(Long businessId, Long customerId) {
        if (businessId == null || customerId == null) {
            return false;
        }
        BusinessEntity business = businessRepository.findById(businessId)
                .orElseThrow(() -> new IllegalArgumentException("Business no found: " + businessId));
        CustomerEntity customer = new CustomerEntity();
        customer.setCustomerId(customerId);
        return businessCustomerRepository.findByBusinessAndCustomer(business, customer)
                .map(BusinessCustomerEntity::getEsVip)
                .orElse(Boolean.FALSE);
    }

    private static class CustomerStats {
        final CustomerEntity customer;
        final Set<Long> purchaseIds = new HashSet<>();
        BigDecimal totalSpent = BigDecimal.ZERO;

        CustomerStats(CustomerEntity customer) {
            this.customer = customer;
        }
    }
}
