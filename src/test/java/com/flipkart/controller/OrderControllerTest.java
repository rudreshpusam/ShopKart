package com.flipkart.controller;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.hamcrest.Matchers.containsString;

class OrderControllerTest extends ApiTestSupport {

    private long addAddress(String token) throws Exception {
        String res = mvc.perform(post("/api/users/addresses").header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(Map.of("fullName", "Api Tester", "phone", "9876543210", "streetAddress", "1 MG Road",
                                "city", "Bengaluru", "state", "Karnataka", "pincode", "560001", "addressType", "HOME"))))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return read(res).get("id").asLong();
    }

    private JsonOrder placeOrder(String token) throws Exception {
        long addressId = addAddress(token);
        mvc.perform(post("/api/cart/items").header("Authorization", token).contentType(MediaType.APPLICATION_JSON)
                        .content(body(Map.of("productId", anyProductId(), "quantity", 1))))
                .andExpect(status().isOk());
        String res = mvc.perform(post("/api/orders").header("Authorization", token).contentType(MediaType.APPLICATION_JSON)
                        .content(body(Map.of("shippingAddressId", addressId, "paymentMethod", "CASH_ON_DELIVERY"))))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        var node = read(res);
        return new JsonOrder(node.get("id").asLong(), node.get("orderNumber").asText());
    }

    private record JsonOrder(long id, String number) {
    }

    @Test
    void customerPlacesTracksAndCancelsOrder() throws Exception {
        String token = newCustomer();
        JsonOrder order = placeOrder(token);

        mvc.perform(get("/api/orders").header("Authorization", token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].orderNumber").value(order.number()));
        mvc.perform(get("/api/orders/track/" + order.number()).header("Authorization", token))
                .andExpect(status().isOk());
        mvc.perform(get("/api/orders/invoice/" + order.id()).header("Authorization", token))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString(order.number())));

        mvc.perform(post("/api/orders/" + order.id() + "/cancel").header("Authorization", token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));
        mvc.perform(post("/api/orders/" + order.id() + "/cancel").header("Authorization", token))
                .andExpect(status().isBadRequest());
    }

    @Test
    void addressNeedsATenDigitPhoneAndSixDigitPincode() throws Exception {
        String token = newCustomer();
        for (String[] bad : new String[][]{{"98765432101", "560001", "phone"}, {"98765abcde", "560001", "phone"}, {"9876543210", "5600012", "pincode"}}) {
            mvc.perform(post("/api/users/addresses").header("Authorization", token).contentType(MediaType.APPLICATION_JSON)
                            .content(body(Map.of("fullName", "Api Tester", "phone", bad[0], "streetAddress", "1 MG Road",
                                    "city", "Bengaluru", "state", "Karnataka", "pincode", bad[1], "addressType", "HOME"))))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.errors." + bad[2]).isNotEmpty());
        }
    }

    @Test
    void deliveryEstimatesArePublic() throws Exception {
        mvc.perform(get("/api/public/delivery-estimates")).andExpect(status().isOk())
                .andExpect(jsonPath("$.STANDARD").isNotEmpty())
                .andExpect(jsonPath("$.EXPRESS").isNotEmpty())
                .andExpect(jsonPath("$.SAME_DAY").isNotEmpty());
    }

    @Test
    void emptyCartCannotBeOrdered() throws Exception {
        String token = newCustomer();
        long addressId = addAddress(token);
        mvc.perform(post("/api/orders").header("Authorization", token).contentType(MediaType.APPLICATION_JSON)
                        .content(body(Map.of("shippingAddressId", addressId, "paymentMethod", "UPI"))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void customersCannotSeeEachOthersOrders() throws Exception {
        JsonOrder order = placeOrder(newCustomer());
        String stranger = newCustomer();
        mvc.perform(get("/api/orders/" + order.id()).header("Authorization", stranger))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminMovesOrderThroughStatusesButCannotPlaceOrders() throws Exception {
        JsonOrder order = placeOrder(newCustomer());
        String admin = admin();

        mvc.perform(put("/api/admin/orders/" + order.id() + "/status").header("Authorization", admin).param("status", "SHIPPED"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.trackingNumber").isNotEmpty());
        mvc.perform(put("/api/admin/orders/" + order.id() + "/status").header("Authorization", admin).param("status", "PENDING"))
                .andExpect(status().isBadRequest());
        mvc.perform(get("/api/orders").header("Authorization", admin)).andExpect(status().isForbidden());
    }
}
