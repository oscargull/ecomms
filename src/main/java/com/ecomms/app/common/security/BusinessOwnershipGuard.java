package com.ecomms.app.common.security;

import com.ecomms.app.business.model.BusinessEntity;
import com.ecomms.app.business.repository.BusinessRepository;
import com.ecomms.app.transaction.order.model.OrderEntity;
import com.ecomms.app.transaction.order.repository.OrderRepository;
import com.ecomms.app.customer.repository.CustomerRepository;
import com.ecomms.app.transaction.purchase.repository.PurchaseRepository;
import com.ecomms.app.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class BusinessOwnershipGuard {

    private final BusinessRepository businessRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final PurchaseRepository purchaseRepository;

    public boolean isAdmin() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return authentication != null
                && authentication.getAuthorities().stream()
                .anyMatch(authority -> "ROLE_ADMIN".equals(authority.getAuthority()));
    }

    public void requireBusinessOwner(Long businessId) {
        if (isAdmin()) {
            return;
        }
        BusinessEntity business = businessRepository.findById(businessId)
                .orElseThrow(() -> new IllegalArgumentException("Business no found: " + businessId));
        requireOwnerOf(business);
    }

    public void requireOrderOwner(Long orderId) {
        if (isAdmin()) {
            return;
        }
        OrderEntity order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order no found: " + orderId));
        requireOwnerOf(order.getBusiness());
    }

    /** Same answer for someone else's record and for one that doesn't exist, so ids can't be probed. */
    public void requireCustomer(Long customerId) {
        if (isAdmin()) {
            return;
        }
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String owner = customerRepository.findUsernameByCustomerId(customerId).orElse(null);
        if (authentication == null || owner == null || !owner.equals(authentication.getName())) {
            throw new AccessDeniedException("Not your customer record");
        }
    }

    /** A delivery route ends at the customer's door: only they, the stores in the purchase and admins see it. */
    public void requirePurchaseParticipant(Long purchaseId) {
        if (isAdmin()) {
            return;
        }
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !purchaseRepository.isParticipant(purchaseId, authentication.getName())) {
            throw new AccessDeniedException("Not your purchase");
        }
    }

    public boolean canAccessBusiness(Long businessId) {
        if (isAdmin()) {
            return true;
        }
        return businessRepository.findById(businessId)
                .map(this::currentUserOwns)
                .orElse(false);
    }

    private void requireOwnerOf(BusinessEntity business) {
        if (business == null || business.getUser() == null || !currentUserOwns(business)) {
            throw new AccessDeniedException("User does not own this business");
        }
    }

    private boolean currentUserOwns(BusinessEntity business) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getName() == null) {
            return false;
        }
        return userRepository.findByUsername(authentication.getName())
                .map(user -> business.getUser() != null
                        && user.getUser_id() == business.getUser().getUser_id())
                .orElse(false);
    }
}
