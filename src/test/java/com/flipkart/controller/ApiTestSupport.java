package com.flipkart.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.flipkart.config.TestConfig;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.util.Map;
import java.util.UUID;

import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Base for controller tests: the full app (security, JWT filter, H2) driven through MockMvc,
 * logging in with real tokens. Built by hand so every test class shares one Spring context.
 */
@SpringBootTest
@ActiveProfiles(TestConfig.TEST_PROFILE)
abstract class ApiTestSupport {

    protected static final String ADMIN_EMAIL = "admin@test.local";
    protected static final String ADMIN_PASSWORD = "AdminPass1";

    @Autowired private WebApplicationContext context;
    @Autowired protected ObjectMapper json;

    protected MockMvc mvc;

    @BeforeEach
    void buildMockMvc() {
        mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    }

    protected String body(Object o) throws Exception {
        return json.writeValueAsString(o);
    }

    protected JsonNode read(String s) throws Exception {
        return json.readTree(s);
    }

    protected String login(String email, String password, String portal) throws Exception {
        String res = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(body(Map.of("email", email, "password", password, "portal", portal))))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return read(res).get("token").asText();
    }

    /** Registers a fresh customer and returns their bearer header value. */
    protected String newCustomer() throws Exception {
        String email = "c-" + UUID.randomUUID() + "@example.test";
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content(body(Map.of("firstName", "Api", "lastName", "Tester", "email", email, "password", "secret123"))))
                .andExpect(status().isOk());
        return "Bearer " + login(email, "secret123", "CUSTOMER");
    }

    protected String admin() throws Exception {
        return "Bearer " + login(ADMIN_EMAIL, ADMIN_PASSWORD, "ADMIN");
    }

    protected long anyProductId() throws Exception {
        String res = mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get("/api/products")
                        .param("size", "1")).andReturn().getResponse().getContentAsString();
        return read(res).get("content").get(0).get("id").asLong();
    }
}
