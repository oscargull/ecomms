package com.ecomms.app.business.service;

import com.ecomms.app.business.model.BusinessEntity;
import com.ecomms.app.business.repository.BusinessRepository;
import com.ecomms.app.user.model.UserEntity;
import com.ecomms.app.business.dto.SetupRequest;
import com.ecomms.app.customer.service.CustomerService;
import com.ecomms.app.user.model.RoleEntity;
import com.ecomms.app.user.repository.RoleRepository;
import com.ecomms.app.user.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import com.ecomms.app.admin.service.DashboardEventService;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

/** POST /api/setup/{id} is public, so it must never change an existing owner's account. */
class BusinessSetupTest {

    private final UserRepository users = mock(UserRepository.class);
    private final RoleRepository roles = mock(RoleRepository.class);
    private final BusinessService service = new BusinessService(mock(BusinessRepository.class), users,
            mock(DashboardEventService.class), roles, mock(PasswordEncoder.class), mock(CustomerService.class));

    @Test
    void refusesAStoreThatHasAnOwner() {
        UserEntity owner = new UserEntity();
        owner.setUsername("owner");
        BusinessEntity store = new BusinessEntity();
        store.setUser(owner);

        assertThrows(IllegalStateException.class, () -> service.completeUserSetup(store, request()));

        assertEquals("owner", owner.getUsername());
        assertSame(owner, store.getUser());
        verifyNoInteractions(users);
    }

    @Test
    void createsTheOwnerOfAnUnownedStore() {
        when(roles.findByName("USER")).thenReturn(Optional.of(new RoleEntity()));
        when(users.save(any())).thenAnswer(call -> call.getArgument(0));
        BusinessEntity store = new BusinessEntity();

        service.completeUserSetup(store, request());

        assertEquals("newcomer", store.getUser().getUsername());
    }

    private static SetupRequest request() {
        SetupRequest request = new SetupRequest();
        request.setUsername("newcomer");
        request.setPassword("test-only");
        return request;
    }
}
