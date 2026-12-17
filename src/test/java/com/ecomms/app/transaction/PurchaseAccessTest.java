package com.ecomms.app.transaction;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class PurchaseAccessTest {

    @Autowired
    private MockMvc mvc;

    @Test
    void guestsCannotReadOrTouchOrders() throws Exception {
        mvc.perform(get("/api/purchases")).andExpect(status().isForbidden());
        mvc.perform(get("/api/purchases/businesses/1/items")).andExpect(status().isForbidden());
        mvc.perform(post("/api/purchases/items/1/approve")).andExpect(status().isForbidden());
        mvc.perform(post("/api/delivery/agentauto/purchases/1/create-delivery")).andExpect(status().isForbidden());
    }
}
