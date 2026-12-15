package com.ecomms.app.delivery.service;

import com.ecomms.app.business.repository.BusinessRepository;
import com.ecomms.app.customer.repository.CustomerRepository;
import com.ecomms.app.delivery.dto.DeliveryDTO;
import com.ecomms.app.delivery.dto.RouteDTO;
import com.ecomms.app.delivery.dto.RouteWaypointDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;

// Who may see a delivery: admins see all, users see the ones they take part in
// (as the customer or as owner of a store on the route), guests see an anonymized feed.
@Component
@RequiredArgsConstructor
public class DeliveryVisibility {

    private final CustomerRepository customerRepository;
    private final BusinessRepository businessRepository;

    public Set<String> participants(DeliveryDTO delivery) {
        Set<String> usernames = new HashSet<>();
        if (delivery.getCustomerId() != null) {
            customerRepository.findUsernameByCustomerId(delivery.getCustomerId()).ifPresent(usernames::add);
        }
        List<Long> businessIds = waypoints(delivery).stream()
                .map(RouteWaypointDTO::getBusinessId)
                .filter(Objects::nonNull)
                .distinct()
                .toList();
        if (!businessIds.isEmpty()) {
            usernames.addAll(businessRepository.findOwnerUsernames(businessIds));
        }
        return usernames;
    }

    public List<DeliveryDTO> visibleTo(Authentication auth, List<DeliveryDTO> deliveries) {
        if (!isAuthenticated(auth)) {
            return deliveries.stream().map(this::anonymize).toList();
        }
        if (isAdmin(auth)) {
            return deliveries;
        }
        return deliveries.stream().filter(d -> participants(d).contains(auth.getName())).toList();
    }

    // Guest/public view: geometry and timing only, no ids that point at people or orders.
    public DeliveryDTO anonymize(DeliveryDTO delivery) {
        RouteDTO route = delivery.getRoute();
        RouteDTO publicRoute = route == null ? null : RouteDTO.builder()
                .metrics(route.getMetrics())
                .waypoints(waypoints(delivery).stream()
                        .map(w -> RouteWaypointDTO.builder()
                                .sequence(w.getSequence())
                                .type(w.getType())
                                .businessId(w.getBusinessId())
                                .lat(w.getLat())
                                .lon(w.getLon())
                                .build())
                        .toList())
                .build();
        return DeliveryDTO.builder()
                .deliveryId(delivery.getDeliveryId())
                .status(delivery.getStatus())
                .startTime(delivery.getStartTime())
                .lastUpdated(delivery.getLastUpdated())
                .eventType(delivery.getEventType())
                .route(publicRoute)
                .build();
    }

    public static boolean isAuthenticated(Authentication auth) {
        return auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getPrincipal());
    }

    public static boolean isAdmin(Authentication auth) {
        return auth.getAuthorities().stream().anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
    }

    private static List<RouteWaypointDTO> waypoints(DeliveryDTO delivery) {
        RouteDTO route = delivery.getRoute();
        return route == null || route.getWaypoints() == null ? List.of() : route.getWaypoints();
    }
}
