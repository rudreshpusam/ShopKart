package com.flipkart.controller;

import com.flipkart.dto.request.PaymentApprovalRequest;
import com.flipkart.dto.request.PaymentRequest;
import com.flipkart.dto.response.ApiResponse;
import com.flipkart.dto.response.PaymentResponse;
import com.flipkart.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    /** Starts an online payment. It stays PENDING until the customer approves it on the demo payment page. */
    @PostMapping("/process")
    public ResponseEntity<PaymentResponse> processPayment(@Valid @RequestBody PaymentRequest request) {
        return ResponseEntity.ok(paymentService.startPayment(request));
    }

    @PostMapping("/order/{orderId}/approve")
    public ResponseEntity<PaymentResponse> approvePayment(@PathVariable Long orderId,
                                                          @RequestBody(required = false) PaymentApprovalRequest request) {
        return ResponseEntity.ok(paymentService.approvePayment(orderId, request == null ? null : request.otp()));
    }

    @PostMapping("/order/{orderId}/cancel")
    public ResponseEntity<PaymentResponse> cancelPayment(@PathVariable Long orderId) {
        return ResponseEntity.ok(paymentService.cancelPayment(orderId));
    }

    @GetMapping("/{paymentId}")
    public ResponseEntity<PaymentResponse> getPaymentDetails(@PathVariable Long paymentId) {
        return ResponseEntity.ok(paymentService.getPaymentDetails(paymentId));
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<PaymentResponse> getPaymentByOrder(@PathVariable Long orderId) {
        return ResponseEntity.ok(paymentService.getPaymentByOrder(orderId));
    }

    @GetMapping("/user")
    public ResponseEntity<List<PaymentResponse>> getUserPayments() {
        return ResponseEntity.ok(paymentService.getUserPayments());
    }

    @PostMapping("/{paymentId}/refund")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PaymentResponse> processRefund(@PathVariable Long paymentId) {
        return ResponseEntity.ok(paymentService.processRefund(paymentId));
    }

    @GetMapping("/verify")
    public ResponseEntity<ApiResponse> verifyPayment(
            @RequestParam String paymentId,
            @RequestParam String orderId,
            @RequestParam String signature) {
        return ResponseEntity.ok(paymentService.verifyPayment(paymentId, orderId, signature));
    }

    @PostMapping("/webhook")
    public ResponseEntity<ApiResponse> paymentWebhook(@RequestBody String payload,
                                                        @RequestHeader("X-Razorpay-Signature") String signature) {
        return ResponseEntity.ok(paymentService.handleWebhook(payload, signature));
    }
}