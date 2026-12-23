package com.flipkart.controller;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class ProductControllerTest extends ApiTestSupport {

    private Map<String, Object> product(String name) {
        return Map.of("name", name, "price", 999, "stockQuantity", 5, "categoryId", 1);
    }

    @Test
    void catalogueIsPublic() throws Exception {
        mvc.perform(get("/api/products").param("size", "5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(5));
        mvc.perform(get("/api/products/" + anyProductId())).andExpect(status().isOk());
        mvc.perform(get("/api/products/search").param("keyword", "phone")).andExpect(status().isOk());
        mvc.perform(get("/api/products/brands")).andExpect(status().isOk());
        mvc.perform(get("/api/products/999999")).andExpect(status().isNotFound());
    }

    @Test
    void customersCannotCreateProducts() throws Exception {
        mvc.perform(post("/api/products").header("Authorization", newCustomer())
                        .contentType(MediaType.APPLICATION_JSON).content(body(product("Nope"))))
                .andExpect(status().isForbidden());
        mvc.perform(post("/api/products").contentType(MediaType.APPLICATION_JSON).content(body(product("Nope"))))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void adminCreatesUpdatesDeactivatesAndRestores() throws Exception {
        String admin = admin();
        String res = mvc.perform(post("/api/products").header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON).content(body(product("Controller Test Lamp"))))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long id = read(res).get("id").asLong();

        mvc.perform(put("/api/products/" + id).header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON).content(body(product("Controller Test Lamp 2"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Controller Test Lamp 2"));
        mvc.perform(put("/api/products/" + id + "/stock").header("Authorization", admin).param("delta", "3"))
                .andExpect(jsonPath("$.stockQuantity").value(8));
        mvc.perform(delete("/api/products/" + id).header("Authorization", admin)).andExpect(status().isOk());
        mvc.perform(get("/api/products/" + id)).andExpect(jsonPath("$.available").value(false));
        mvc.perform(put("/api/admin/products/" + id + "/restore").header("Authorization", admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.available").value(true));
    }

    @Test
    void invalidProductIs400() throws Exception {
        mvc.perform(post("/api/products").header("Authorization", admin())
                        .contentType(MediaType.APPLICATION_JSON).content(body(Map.of("name", "x", "price", -1))))
                .andExpect(status().isBadRequest());
    }
}
