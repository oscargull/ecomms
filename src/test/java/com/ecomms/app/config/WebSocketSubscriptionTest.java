package com.ecomms.app.config;

import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.AuthorityUtils;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class WebSocketSubscriptionTest {

    @Test
    void wildcardsDoNotReachOtherPeoplesDeliveries() {
        Authentication user = login("ROLE_USER");
        for (String destination : new String[] {"/topic/**", "/topic/*/deliveries", "/topic/admin/deliveries",
                "/topic/dashboard", "/queue/**", "/user/queue/**", "/**", null}) {
            assertFalse(WebSocketConfig.maySubscribe(destination, null), "guest " + destination);
            assertFalse(WebSocketConfig.maySubscribe(destination, user), "user " + destination);
        }
    }

    @Test
    void everyoneKeepsTheirOwnChannel() {
        assertTrue(WebSocketConfig.maySubscribe("/topic/deliveries.public", null));
        assertFalse(WebSocketConfig.maySubscribe("/user/queue/deliveries", null));
        assertTrue(WebSocketConfig.maySubscribe("/user/queue/deliveries", login("ROLE_USER")));
        assertTrue(WebSocketConfig.maySubscribe("/topic/admin/deliveries", login("ROLE_ADMIN")));
    }

    private static Authentication login(String role) {
        return new UsernamePasswordAuthenticationToken("someone", null, AuthorityUtils.createAuthorityList(role));
    }
}
