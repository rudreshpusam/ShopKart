package com.flipkart.controller;

import com.flipkart.repository.PaymentRepository;
import com.flipkart.service.PaymentService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** The demo gateway: an online order is only paid once its owner approves it in time. */
class PaymentControllerTest extends ApiTestSupport {

    @Autowired private PaymentRepository paymentRepository;
    @Autowired private PaymentService paymentService;

    private String token;
    private long orderId;

    @BeforeEach
    void placeUnpaidOrder() throws Exception {
        token = newCustomer();
        orderId = placeOrder("UPI");
    }

    private long placeOrder(String method) throws Exception {
        long addressId = read(call(token, "/api/users/addresses", Map.of("fullName", "Api Tester", "phone", "9876543210",
                "streetAddress", "1 MG Road", "city", "Bengaluru", "state", "Karnataka", "pincode", "560001", "addressType", "HOME"))
                .andReturn().getResponse().getContentAsString()).get("id").asLong();
        call(token, "/api/cart/items", Map.of("productId", anyProductId(), "quantity", 1)).andExpect(status().isOk());
        return read(call(token, "/api/orders", Map.of("shippingAddressId", addressId, "paymentMethod", method))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString()).get("id").asLong();
    }

    private ResultActions call(String who, String url, Object content) throws Exception {
        return mvc.perform(post(url).header("Authorization", who).contentType(MediaType.APPLICATION_JSON).content(body(content)));
    }

    private ResultActions start(String method, Map<String, Object> details) throws Exception {
        Map<String, Object> request = new HashMap<>(details);
        request.putAll(Map.of("orderId", orderId, "amount", 1, "paymentMethod", method));
        return call(token, "/api/payments/process", request);
    }

    private ResultActions startUpi() throws Exception {
        return start("UPI", Map.of("upiId", "asha@okbank"));
    }

    private ResultActions approve(String who, String otp) throws Exception {
        return call(who, "/api/payments/order/" + orderId + "/approve", otp == null ? Map.of() : Map.of("otp", otp));
    }

    private ResultActions cancel() throws Exception {
        return call(token, "/api/payments/order/" + orderId + "/cancel", Map.of());
    }

    private void expectOrder(String orderStatus, String paymentStatus) throws Exception {
        mvc.perform(get("/api/orders/" + orderId).header("Authorization", token))
                .andExpect(jsonPath("$.status").value(orderStatus))
                .andExpect(jsonPath("$.paymentStatus").value(paymentStatus));
    }

    private void letTimeRunOut() {
        var payment = paymentRepository.findByOrderId(orderId).orElseThrow();
        payment.setExpiresAt(LocalDateTime.now().minusSeconds(1));
        paymentRepository.save(payment);
    }

    @Test
    void upiPaymentWaitsForApprovalAndApprovingTwiceChangesNothing() throws Exception {
        startUpi().andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.secondsLeft").isNumber());
        expectOrder("PENDING", "PENDING");

        String first = approve(token, null).andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED")).andReturn().getResponse().getContentAsString();
        expectOrder("CONFIRMED", "COMPLETED");

        String second = approve(token, null).andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        assertThat(read(second).get("transactionId")).isEqualTo(read(first).get("transactionId"));
        cancel().andExpect(status().isBadRequest());
        startUpi().andExpect(status().isBadRequest());
        expectOrder("CONFIRMED", "COMPLETED");
    }

    @Test
    void cancelledPaymentCannotBeApprovedButCanBeRetried() throws Exception {
        approve(token, null).andExpect(status().isBadRequest()); // nothing started yet
        startUpi();
        cancel().andExpect(status().isOk()).andExpect(jsonPath("$.status").value("FAILED"));
        cancel().andExpect(status().isOk());
        approve(token, null).andExpect(status().isBadRequest());
        expectOrder("PENDING", "FAILED");

        startUpi().andExpect(jsonPath("$.status").value("PENDING"));
        approve(token, null).andExpect(status().isOk());
        expectOrder("CONFIRMED", "COMPLETED");
    }

    @Test
    void expiredPaymentIsRejectedAndMarkedFailed() throws Exception {
        startUpi();
        letTimeRunOut();
        approve(token, null).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value(containsString("ran out")));
        expectOrder("PENDING", "FAILED");
    }

    @Test
    void abandonedPaymentsAreClosedInTheBackground() throws Exception {
        startUpi();
        paymentService.closeExpiredPayments();
        expectOrder("PENDING", "PENDING");
        letTimeRunOut();
        paymentService.closeExpiredPayments();
        expectOrder("PENDING", "FAILED");
    }

    @Test
    void cardNeedsTheDemoOtp() throws Exception {
        String otp = read(start("CREDIT_CARD", Map.of("cardNumber", "4111111111111111", "cvv", "123", "expiryMonth", "12", "expiryYear", "2099"))
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andReturn().getResponse().getContentAsString()).get("demoOtp").asText();
        approve(token, "000000").andExpect(status().isBadRequest());
        approve(token, null).andExpect(status().isBadRequest());
        expectOrder("PENDING", "PENDING");
        approve(token, otp).andExpect(status().isOk());
        expectOrder("CONFIRMED", "COMPLETED");
    }

    @Test
    void testInputsAreStillDeclined() throws Exception {
        start("DEBIT_CARD", Map.of("cardNumber", "4111111111110000", "cvv", "123", "expiryMonth", "12", "expiryYear", "2099"))
                .andExpect(jsonPath("$.status").value("FAILED"));
        start("UPI", Map.of("upiId", "fail@okbank")).andExpect(jsonPath("$.status").value("FAILED"));
        approve(token, null).andExpect(status().isBadRequest());
        expectOrder("PENDING", "FAILED");
    }

    @Test
    void onlyTheOwnerCanSeeOrApproveAPayment() throws Exception {
        long paymentId = read(startUpi().andReturn().getResponse().getContentAsString()).get("id").asLong();
        String stranger = newCustomer();
        approve(stranger, null).andExpect(status().isForbidden());
        mvc.perform(get("/api/payments/order/" + orderId).header("Authorization", stranger)).andExpect(status().isForbidden());
        mvc.perform(get("/api/payments/" + paymentId).header("Authorization", stranger)).andExpect(status().isForbidden());
        mvc.perform(get("/api/payments/" + paymentId).header("Authorization", admin())).andExpect(status().isOk());
        expectOrder("PENDING", "PENDING");
    }

    @Test
    void cancellingTheOrderClosesItsPayment() throws Exception {
        startUpi();
        call(token, "/api/orders/" + orderId + "/cancel", Map.of()).andExpect(status().isOk());
        approve(token, null).andExpect(status().isBadRequest());
        letTimeRunOut();
        paymentService.closeExpiredPayments();
        expectOrder("CANCELLED", "CANCELLED");
    }

    @Test
    void cashOnDeliveryNeedsNoApproval() throws Exception {
        orderId = placeOrder("CASH_ON_DELIVERY");
        expectOrder("CONFIRMED", "PENDING");
        startUpi().andExpect(status().isBadRequest());
        expectOrder("CONFIRMED", "PENDING");
    }
}
