package com.flipkart.controller;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import java.util.Map;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AuthControllerTest extends ApiTestSupport {

    @Test
    void registerThenLoginReturnsJwtWithCustomerRole() throws Exception {
        String email = "auth-" + UUID.randomUUID() + "@example.test";
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content(body(Map.of("firstName", "Auth", "lastName", "Test", "email", email, "password", "secret123"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(body(Map.of("email", email, "password", "secret123"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.roles[0]").value("ROLE_CUSTOMER"));
    }

    @Test
    void duplicateEmailIsRejectedWith409() throws Exception {
        String email = "dup-" + UUID.randomUUID() + "@example.test";
        var req = body(Map.of("firstName", "Dup", "lastName", "User", "email", email, "password", "secret123"));
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(req)).andExpect(status().isOk());
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(req)).andExpect(status().isConflict());
    }

    @Test
    void wrongPasswordIs401() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(body(Map.of("email", ADMIN_EMAIL, "password", "wrong-password"))))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void invalidRegistrationIs400() throws Exception {
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content(body(Map.of("firstName", "", "email", "not-an-email", "password", "1"))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void adminLoginHasOnlyAdminRole() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(body(Map.of("email", ADMIN_EMAIL, "password", ADMIN_PASSWORD, "portal", "ADMIN"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.roles.length()").value(1))
                .andExpect(jsonPath("$.roles[0]").value("ROLE_ADMIN"));
    }
}
