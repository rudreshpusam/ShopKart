package com.flipkart.controller;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

import java.util.Map;
import java.util.UUID;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Customers shop, sellers manage their own products, admins run the store; each signs in on its own page. */
class RoleAccessTest extends ApiTestSupport {

    private static final String PASSWORD = "secret123";

    private ResultActions signIn(String email, String password, String portal) throws Exception {
        return mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(body(Map.of("email", email, "password", password, "portal", portal))));
    }

    private String register() throws Exception {
        String email = "role-" + UUID.randomUUID() + "@example.test";
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                .content(body(Map.of("firstName", "Role", "lastName", "Tester", "email", email, "password", PASSWORD))))
                .andExpect(status().isOk());
        return email;
    }

    private void setRole(String email, String portal, String role) throws Exception {
        long id = read(signIn(email, PASSWORD, portal).andReturn().getResponse().getContentAsString()).get("id").asLong();
        mvc.perform(put("/api/admin/users/" + id + "/role").param("role", role).header("Authorization", admin()))
                .andExpect(status().isOk());
    }

    private void expectNoShopping(String token) throws Exception {
        for (String[] call : new String[][]{
                {"GET", "/api/cart"}, {"POST", "/api/cart/items"}, {"GET", "/api/wishlist"}, {"GET", "/api/orders"},
                {"POST", "/api/orders"}, {"POST", "/api/payments/process"}, {"GET", "/api/payments/user"},
                {"POST", "/api/payments/order/1/approve"}, {"GET", "/api/users/addresses"}, {"POST", "/api/reviews"},
                {"GET", "/api/reviews/user"}}) {
            mvc.perform(request(HttpMethod.valueOf(call[0]), call[1]).header("Authorization", token)
                            .contentType(MediaType.APPLICATION_JSON).content("{}"))
                    .andExpect(status().isForbidden())
                    .andExpect(jsonPath("$.message").value(containsString("customer account")));
        }
    }

    @Test
    void sellersAndAdminsCannotShop() throws Exception {
        String email = register();
        setRole(email, "CUSTOMER", "SELLER");
        expectNoShopping("Bearer " + login(email, PASSWORD, "SELLER"));
        expectNoShopping(admin());
    }

    @Test
    void sellerSeesAndManagesOnlyOwnProducts() throws Exception {
        String email = register();
        setRole(email, "CUSTOMER", "SELLER");
        String seller = "Bearer " + login(email, PASSWORD, "SELLER");
        mvc.perform(get("/api/products/mine").header("Authorization", seller))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(0));
        mvc.perform(put("/api/products/" + anyProductId() + "/stock").param("delta", "1").header("Authorization", seller))
                .andExpect(status().isForbidden());
    }

    @Test
    void switchingRolesTakesAwayAndGivesBackShopping() throws Exception {
        String email = register();
        setRole(email, "CUSTOMER", "SELLER");
        signIn(email, PASSWORD, "SELLER").andExpect(status().isOk())
                .andExpect(jsonPath("$.roles.length()").value(1))
                .andExpect(jsonPath("$.roles[0]").value("ROLE_SELLER"));

        setRole(email, "SELLER", "CUSTOMER");
        String customer = "Bearer " + login(email, PASSWORD, "CUSTOMER");
        mvc.perform(get("/api/orders").header("Authorization", customer)).andExpect(status().isOk());
    }

    @Test
    void eachAccountSignsInOnItsOwnPage() throws Exception {
        String email = register();
        signIn(email, PASSWORD, "SELLER").andExpect(status().isForbidden())
                .andExpect(jsonPath("$.token").doesNotExist())
                .andExpect(jsonPath("$.message").value(containsString("customer account")));
        signIn(email, PASSWORD, "ADMIN").andExpect(status().isForbidden());
        signIn(ADMIN_EMAIL, ADMIN_PASSWORD, "CUSTOMER").andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value(containsString("Admin login")));
        setRole(email, "CUSTOMER", "SELLER");
        signIn(email, PASSWORD, "CUSTOMER").andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value(containsString("Seller login")));
        signIn(email, PASSWORD, "BOSS").andExpect(status().isBadRequest());
    }

    @Test
    void wrongPasswordLooksTheSameEverywhere() throws Exception {
        for (String portal : new String[]{"CUSTOMER", "SELLER", "ADMIN"}) {
            for (String email : new String[]{ADMIN_EMAIL, "nobody@example.test"}) {
                signIn(email, "wrong-password", portal).andExpect(status().isUnauthorized())
                        .andExpect(jsonPath("$.message").value("Invalid email or password"));
            }
        }
    }

    @Test
    void disabledAccountIsOnlyRevealedAfterTheRightPassword() throws Exception {
        String email = register();
        long id = read(signIn(email, PASSWORD, "CUSTOMER").andReturn().getResponse().getContentAsString()).get("id").asLong();
        mvc.perform(put("/api/admin/users/" + id + "/toggle-status").header("Authorization", admin())).andExpect(status().isOk());
        signIn(email, "wrong-password", "CUSTOMER").andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Invalid email or password"));
        signIn(email, PASSWORD, "CUSTOMER").andExpect(jsonPath("$.token").doesNotExist());
    }
}
