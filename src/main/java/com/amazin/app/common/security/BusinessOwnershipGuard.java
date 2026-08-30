package com.amazin.app.common.security;

import com.amazin.app.business.model.BusinessEntity;
import com.amazin.app.business.repository.BusinessRepository;
import com.amazin.app.transaction.order.model.OrderEntity;
import com.amazin.app.transaction.order.repository.OrderRepository;
import com.amazin.app.user.repository.UserRepository;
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
