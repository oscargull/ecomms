package com.ecomms.app.common.security;

import com.ecomms.app.business.model.BusinessEntity;
import com.ecomms.app.business.repository.BusinessRepository;
import com.ecomms.app.transaction.order.repository.OrderRepository;
import com.ecomms.app.customer.repository.CustomerRepository;
import com.ecomms.app.transaction.purchase.repository.PurchaseRepository;
import com.ecomms.app.user.model.UserEntity;
import com.ecomms.app.user.repository.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class BusinessOwnershipGuardTest {

    private static final long OWNED = 1L;
    private static final long UNOWNED = 2L;

    private final BusinessRepository businesses = mock(BusinessRepository.class);
    private final UserRepository users = mock(UserRepository.class);
    private final PurchaseRepository purchases = mock(PurchaseRepository.class);
    private final CustomerRepository customers = mock(CustomerRepository.class);
    private final BusinessOwnershipGuard guard =
            new BusinessOwnershipGuard(businesses, mock(OrderRepository.class), users, customers, purchases);

    @BeforeEach
    void setUp() {
        UserEntity owner = user(10, "owner");
        user(11, "other");
        BusinessEntity owned = new BusinessEntity();
        owned.setUser(owner);
        when(businesses.findById(OWNED)).thenReturn(Optional.of(owned));
        when(businesses.findById(UNOWNED)).thenReturn(Optional.of(new BusinessEntity()));
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void ownerAndAdminMayChangeAStore() {
        login("owner", "ROLE_USER");
        assertDoesNotThrow(() -> guard.requireBusinessOwner(OWNED));
        login("admin", "ROLE_ADMIN");
        assertDoesNotThrow(() -> guard.requireBusinessOwner(OWNED));
    }

    @Test
    void everyoneElseIsRejected() {
        assertThrows(AccessDeniedException.class, () -> guard.requireBusinessOwner(OWNED)); // guest
        login("other", "ROLE_USER");
        assertThrows(AccessDeniedException.class, () -> guard.requireBusinessOwner(OWNED));
        assertThrows(AccessDeniedException.class, () -> guard.requireBusinessOwner(UNOWNED));
    }

    @Test
    void customerRecordIsOnlyForItsUserAndAdmins() {
        when(customers.findUsernameByCustomerId(5L)).thenReturn(Optional.of("owner"));
        assertThrows(AccessDeniedException.class, () -> guard.requireCustomer(5L)); // guest
        login("other", "ROLE_USER");
        assertThrows(AccessDeniedException.class, () -> guard.requireCustomer(5L));
        assertThrows(AccessDeniedException.class, () -> guard.requireCustomer(99L)); // doesn't exist
        login("owner", "ROLE_USER");
        assertDoesNotThrow(() -> guard.requireCustomer(5L));
        login("admin", "ROLE_ADMIN");
        assertDoesNotThrow(() -> guard.requireCustomer(5L));
    }

    @Test
    void purchaseIsOnlyForItsParticipantsAndAdmins() {
        when(purchases.isParticipant(7L, "owner")).thenReturn(true);
        assertThrows(AccessDeniedException.class, () -> guard.requirePurchaseParticipant(7L)); // guest
        login("other", "ROLE_USER");
        assertThrows(AccessDeniedException.class, () -> guard.requirePurchaseParticipant(7L));
        login("owner", "ROLE_USER");
        assertDoesNotThrow(() -> guard.requirePurchaseParticipant(7L));
        login("admin", "ROLE_ADMIN");
        assertDoesNotThrow(() -> guard.requirePurchaseParticipant(7L));
    }

    private UserEntity user(int id, String username) {
        UserEntity user = new UserEntity();
        user.setUser_id(id);
        user.setUsername(username);
        when(users.findByUsername(username)).thenReturn(Optional.of(user));
        return user;
    }

    private static void login(String username, String role) {
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(
                username, null, AuthorityUtils.createAuthorityList(role)));
    }
}
