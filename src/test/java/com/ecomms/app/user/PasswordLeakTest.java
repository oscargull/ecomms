package com.ecomms.app.user;

import com.ecomms.app.customer.model.CustomerEntity;
import com.ecomms.app.transaction.purchase.model.PurchaseEntity;
import com.ecomms.app.user.model.RoleEntity;
import com.ecomms.app.user.model.UserDTO;
import com.ecomms.app.user.model.UserEntity;
import com.ecomms.app.user.model.UserMapper;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

class PasswordLeakTest {

    private final ObjectMapper json = new ObjectMapper().findAndRegisterModules();

    @Test
    void responsesCarryNoHashesAndNoOtherUsers() throws Exception {
        RoleEntity role = new RoleEntity();
        role.setName("USER");
        UserEntity ana = user("ana", role);
        UserEntity luis = user("luis", role);
        role.setUsers(Set.of(ana, luis));

        String purchase = json.writeValueAsString(new PurchaseEntity(new CustomerEntity("Ana", ana)));
        assertFalse(purchase.contains("hash-"), purchase);
        assertFalse(purchase.contains("luis"), purchase);
        assertFalse(json.writeValueAsString(new UserMapper().toDTO(ana)).contains("hash-"));
    }

    @Test
    void adminCanStillSendAPassword() throws Exception {
        assertEquals("secret", json.readValue("{\"password\":\"secret\"}", UserDTO.class).getPassword());
    }

    private UserEntity user(String name, RoleEntity role) {
        UserEntity user = new UserEntity();
        user.setUsername(name);
        user.setPassword("hash-" + name);
        user.setRoles(Set.of(role));
        return user;
    }
}
