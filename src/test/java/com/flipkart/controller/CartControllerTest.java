package com.flipkart.controller;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class CartControllerTest extends ApiTestSupport {

    @Test
    void cartNeedsLogin() throws Exception {
        mvc.perform(get("/api/cart")).andExpect(status().isUnauthorized());
    }

    @Test
    void customerCanAddCouponAndClear() throws Exception {
        String token = newCustomer();
        long productId = anyProductId();

        mvc.perform(post("/api/cart/items").header("Authorization", token).contentType(MediaType.APPLICATION_JSON)
                        .content(body(Map.of("productId", productId, "quantity", 2))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalItems").value(2))
                .andExpect(jsonPath("$.items[0].productId").value(productId));

        mvc.perform(post("/api/cart/apply-coupon").header("Authorization", token).param("couponCode", "SAVE10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.couponCode").value("SAVE10"));

        mvc.perform(post("/api/cart/apply-coupon").header("Authorization", token).param("couponCode", "NOPE"))
                .andExpect(status().isBadRequest());

        mvc.perform(delete("/api/cart").header("Authorization", token)).andExpect(status().isOk());
        mvc.perform(get("/api/cart").header("Authorization", token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(0));
    }

    @Test
    void cannotAddMoreThanStock() throws Exception {
        String token = newCustomer();
        mvc.perform(post("/api/cart/items").header("Authorization", token).contentType(MediaType.APPLICATION_JSON)
                        .content(body(Map.of("productId", anyProductId(), "quantity", 100000))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void adminCannotUseTheCart() throws Exception {
        mvc.perform(get("/api/cart").header("Authorization", admin())).andExpect(status().isForbidden());
    }
}
