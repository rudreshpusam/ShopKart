package com.flipkart.service;

import com.flipkart.dto.request.PaymentRequest;
import com.flipkart.dto.response.ApiResponse;
import com.flipkart.dto.response.PaymentResponse;
import com.flipkart.exception.BadRequestException;
import com.flipkart.exception.PaymentFailedException;
import com.flipkart.exception.ResourceNotFoundException;
import com.flipkart.model.*;
import com.flipkart.repository.OrderRepository;
import com.flipkart.repository.PaymentRepository;
import com.flipkart.repository.UserRepository;
import com.flipkart.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    private User getCurrentUser() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();
        return userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @Transactional
    public PaymentResponse processPayment(PaymentRequest request) {
        User user = getCurrentUser();
        Order order = orderRepository.findById(request.getOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        if (order.getUser() == null || !order.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("You can only pay for your own orders");
        }
        if (order.getPaymentStatus() == PaymentStatus.COMPLETED) {
            throw new BadRequestException("This order is already paid");
        }
        if (order.getStatus() == OrderStatus.CANCELLED || order.getStatus() == OrderStatus.RETURNED) {
            throw new BadRequestException("This order is " + order.getStatus() + " and cannot be paid");
        }

        PaymentMethod method;
        try {
            method = PaymentMethod.valueOf(request.getPaymentMethod());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Unknown payment method: " + request.getPaymentMethod());
        }
        if (method == PaymentMethod.CASH_ON_DELIVERY) {
            throw new BadRequestException("Cash on delivery is collected when the order is delivered");
        }
        validateDetails(method, request);

        // One payment row per order: retrying a failed payment reuses it
        Payment payment = paymentRepository.findByOrderId(order.getId()).orElseGet(Payment::new);
        payment.setOrder(order);
        payment.setAmount(order.getFinalAmount()); // never trust the client-side amount
        payment.setPaymentMethod(method);
        payment.setCurrency(request.getCurrency() != null ? request.getCurrency() : "INR");
        payment.setDescription(request.getDescription() != null ? request.getDescription()
                : "Payment for order " + order.getOrderNumber());
        payment.setTransactionId("TXN" + UUID.randomUUID().toString().replace("-", "").substring(0, 16).toUpperCase());
        payment.setPaymentDate(LocalDateTime.now());

        boolean paymentSuccess = simulatePaymentProcessing(method, request);

        if (paymentSuccess) {
            payment.setStatus(PaymentStatus.COMPLETED);
            payment.setGatewayResponse("Payment processed successfully");
            order.setPaymentMethod(method);
            order.setPaymentStatus(PaymentStatus.COMPLETED);
            if (order.getStatus() == OrderStatus.PENDING) {
                order.setStatus(OrderStatus.CONFIRMED);
            }
        } else {
            payment.setStatus(PaymentStatus.FAILED);
            payment.setGatewayResponse("Payment declined by the (simulated) gateway");
            order.setPaymentStatus(PaymentStatus.FAILED);
        }

        orderRepository.save(order);
        Payment savedPayment = paymentRepository.save(payment);
        return convertToResponse(savedPayment);
    }

    private void validateDetails(PaymentMethod method, PaymentRequest request) {
        switch (method) {
            case CREDIT_CARD, DEBIT_CARD, EMI -> {
                String card = request.getCardNumber() == null ? "" : request.getCardNumber().replaceAll("\\s", "");
                if (!card.matches("\\d{12,19}")) throw new BadRequestException("Enter a valid card number");
                if (request.getCvv() == null || !request.getCvv().matches("\\d{3,4}")) throw new BadRequestException("Enter a valid CVV");
                if (request.getExpiryMonth() == null || request.getExpiryYear() == null) throw new BadRequestException("Enter the card expiry date");
            }
            case UPI -> {
                if (request.getUpiId() == null || !request.getUpiId().matches("[\\w.-]{2,}@[a-zA-Z]{2,}")) {
                    throw new BadRequestException("Enter a valid UPI ID (e.g. name@upi)");
                }
            }
            case NET_BANKING -> {
                if (request.getBankName() == null || request.getBankName().isBlank()) throw new BadRequestException("Select a bank");
            }
            default -> { }
        }
    }

    /**
     * Demo gateway, no real money moves. It approves everything except two test inputs so the
     * failure path can be tried: a card number ending in 0000, or a UPI ID starting with "fail".
     */
    private boolean simulatePaymentProcessing(PaymentMethod method, PaymentRequest request) {
        if (request.getCardNumber() != null && request.getCardNumber().replaceAll("\\s", "").endsWith("0000")) {
            return false;
        }
        return request.getUpiId() == null || !request.getUpiId().toLowerCase().startsWith("fail");
    }

    public PaymentResponse getPaymentDetails(Long paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));
        return convertToResponse(payment);
    }

    public PaymentResponse getPaymentByOrder(Long orderId) {
        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found for order"));
        return convertToResponse(payment);
    }

    public List<PaymentResponse> getUserPayments() {
        User user = getCurrentUser();
        return paymentRepository.findByUserId(user.getId()).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public PaymentResponse processRefund(Long paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));

        if (payment.getStatus() != PaymentStatus.COMPLETED) {
            throw new BadRequestException("Can only refund completed payments");
        }

        payment.setStatus(PaymentStatus.REFUNDED);
        payment.setRefundAmount(payment.getAmount());
        payment.setRefundDate(LocalDateTime.now());
        payment.setRefundStatus("REFUNDED");

        Order order = payment.getOrder();
        order.setPaymentStatus(PaymentStatus.REFUNDED);
        orderRepository.save(order);

        return convertToResponse(paymentRepository.save(payment));
    }

    public List<PaymentResponse> getAllPayments() {
        return paymentRepository.findAll(org.springframework.data.domain.Sort.by(
                org.springframework.data.domain.Sort.Direction.DESC, "paymentDate")).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public ApiResponse verifyPayment(String paymentId, String orderId, String signature) {
        // Simplified verification
        return new ApiResponse(true, "Payment verified successfully");
    }

    public ApiResponse handleWebhook(String payload, String signature) {
        // Handle payment gateway webhooks
        return new ApiResponse(true, "Webhook processed");
    }

    private PaymentResponse convertToResponse(Payment payment) {
        return PaymentResponse.builder()
                .id(payment.getId())
                .orderId(payment.getOrder().getId())
                .orderNumber(payment.getOrder().getOrderNumber())
                .amount(payment.getAmount())
                .paymentMethod(payment.getPaymentMethod().name())
                .status(payment.getStatus().name())
                .transactionId(payment.getTransactionId())
                .gatewayResponse(payment.getGatewayResponse())
                .paymentDate(payment.getPaymentDate())
                .refundDate(payment.getRefundDate())
                .refundAmount(payment.getRefundAmount())
                .refundStatus(payment.getRefundStatus())
                .currency(payment.getCurrency())
                .description(payment.getDescription())
                .build();
    }
}