package com.ecomms.app.business.service;

import com.ecomms.app.admin.model.PlatformConfigEntity;
import com.ecomms.app.admin.repository.PlatformConfigRepository;
import com.ecomms.app.admin.service.DashboardEventService;
import com.ecomms.app.common.toast.ToastService;
import com.ecomms.app.business.dto.PendingBusinessDTO;
import com.ecomms.app.business.dto.SimpleBusinessDTO;
import com.ecomms.app.business.model.BusinessEntity;
import com.ecomms.app.business.model.BusinessMapper;
import com.ecomms.app.business.repository.BusinessInventoryRepository;
import com.ecomms.app.business.repository.BusinessRepository;
import com.ecomms.app.transaction.purchase.repository.PurchaseItemRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AdminBusinessService {

    private final BusinessRepository businessRepository;
    private final BusinessInventoryRepository businessInventoryRepository;
    private final PurchaseItemRepository purchaseItemRepository;
    private final PlatformConfigRepository platformConfigRepository;
    private final DashboardEventService dashboardEventService;
    private final ToastService toastService;
    private final BusinessMapper businessMapper;

    public List<SimpleBusinessDTO> listSummaryBusinesses() {
        BigDecimal baseCommission = getOrCreateConfiguration().getBaseCommissionPercent();

        return businessRepository.findAll()
                .stream()
                .map(business -> toSummaryDTO(business, baseCommission))
                .collect(Collectors.toList());
    }

    public List<PendingBusinessDTO> listPending() {
        // List businesses pending: aquellos que no están actives O no están verifieds
        // Un business está pending si no está completamente active y verified
        return businessRepository.findAll()
                .stream()
                .filter(business -> {
                    Boolean active = business.getActive();
                    Boolean verified = business.getVerified();
                    // Considerar pending si active es false/null O verified es false/null
                    boolean notActive = active == null || Boolean.FALSE.equals(active);
                    boolean noVerified = verified == null || Boolean.FALSE.equals(verified);
                    // Pending si no está active O no está verified
                    return notActive || noVerified;
                })
                .map(businessMapper::toPendingDTO)
                .collect(Collectors.toList());
    }

    /**
     * Brand un business pending como approved, activándolo y marcándolo como verified.
     * El propietario se vincula a través del flujo de configuración del business.
     * Se utiliza desde el panel de administración cuando se aprueba una request de store.
     */
    public void approvePendingBusiness(Long businessId) {
        BusinessEntity business = businessRepository.findById(businessId)
                .orElseThrow(() -> new IllegalArgumentException("Business no found"));
        
        business.setActive(true);
        business.setVerified(true);
        businessRepository.save(business);
        log.info("Business pending approved: id={}, name={}", business.getBusinessId(), business.getName());
        
        // Publish evento de business approved para el dashboard
        try {
            dashboardEventService.businessApproved(
                business.getBusinessId().toString(),
                business.getName()
            );
        } catch (Exception e) {
            log.warn("Failed to publish evento de business approved en dashboard", e);
        }

        // Send toast al dueño del business con credenciales si se creó el user
        try {
            if (business.getUser() != null && business.getUser().getUsername() != null) {
                String message = String.format(
                    "¡Tu business '%s' ha sido approved! Ya está active en la platform.",
                    business.getName()
                );
                toastService.success(business.getUser().getUsername(), message);
            }
        } catch (Exception e) {
            log.warn("Failed to send toast de approval de business", e);
        }
    }

    /**
     * Rechaza un business pending. Por ahora se desactiva el business pero se conserva
     * el registration para poder auditar más adelante.
     */
    public void rejectPendingBusiness(Long businessId) {
        BusinessEntity business = businessRepository.findById(businessId)
                .orElseThrow(() -> new IllegalArgumentException("Business no found"));
        business.setActive(false);
        business.setVerified(false);
        businessRepository.save(business);
        log.info("Business pending rejected: id={}, name={}", business.getBusinessId(), business.getName());
    }

    public void updateBusinessCommission(Long businessId, BigDecimal commissionPercent) {
        BusinessEntity business = businessRepository.findById(businessId)
                .orElseThrow(() -> new IllegalArgumentException("Business no found"));
        business.setCommissionPercent(commissionPercent);
        businessRepository.save(business);
    }

    public PlatformConfigEntity getOrCreateConfiguration() {
        return platformConfigRepository.findAll()
                .stream()
                .findFirst()
                .orElseGet(() -> {
                    PlatformConfigEntity cfg = new PlatformConfigEntity();
                    PlatformConfigEntity saved = platformConfigRepository.save(cfg);
                    log.info("Configuración de platform created con valores por defecto, id={}", saved.getId());
                    return saved;
                });
    }

    public PlatformConfigEntity updateConfig(PlatformConfigEntity nueva) {
        PlatformConfigEntity actual = getOrCreateConfiguration();
        if (nueva.getBaseCommissionPercent() != null) {
            actual.setBaseCommissionPercent(nueva.getBaseCommissionPercent());
        }
        if (nueva.getPlusPricePerMinute() != null) {
            actual.setPlusPricePerMinute(nueva.getPlusPricePerMinute());
        }
        return platformConfigRepository.save(actual);
    }

    private SimpleBusinessDTO toSummaryDTO(BusinessEntity business, BigDecimal baseCommission) {
        long activeProducts = businessInventoryRepository.findByBusinessAndOnSaleTrue(business).size();
        long totalOrders = purchaseItemRepository.countByBusiness_BusinessId(business.getBusinessId());
        return businessMapper.toSimpleDTO(business, activeProducts, totalOrders, baseCommission);
    }

}
