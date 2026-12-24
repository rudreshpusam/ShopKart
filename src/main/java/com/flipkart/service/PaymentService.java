package com.flipkart.service;

import com.flipkart.dto.request.PaymentRequest;
import com.flipkart.dto.response.ApiResponse;
import com.flipkart.dto.response.PaymentResponse;
import com.flipkart.exception.BadRequestException;
import com.flipkart.exception.ForbiddenException;
import com.flipkart.exception.ResourceNotFoundException;
import com.flipkart.model.*;
import com.flipkart.repository.OrderRepository;
import com.flipkart.repository.PaymentRepository;
import com.flipkart.repository.UserRepository;
import com.flipkart.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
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

    /** Not a secret: the demo bank page shows it to the customer. */
    private static final String DEMO_OTP = "123456";
    private static final String TIME_RAN_OUT = "The time to approve this payment ran out";

    @Value("${app.payments.approval-minutes:5}")
    private int approvalMinutes;

    private User getCurrentUser() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();
        return userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private boolean isAdmin() {
        return SecurityContextHolder.getContext().getAuthentication().getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
    }

    private void checkOwner(Order order) {
        if (order.getUser() == null || !order.getUser().getId().equals(getCurrentUser().getId())) {
            throw new ForbiddenException("This payment belongs to another account");
        }
    }

    private Order lockOwnOrder(Long orderId) {
        Order order = orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        checkOwner(order);
        return order;
    }

    /**
     * Demo gateway, step 1: opens a payment that waits for the customer's approval. No real money moves.
     * Starting again (a retry, or another method) reuses the order's payment row and restarts the clock.
     */
    @Transactional
    public PaymentResponse startPayment(PaymentRequest request) {
        Order order = lockOwnOrder(request.getOrderId());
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
        if (method == PaymentMethod.CASH_ON_DELIVERY || order.getPaymentMethod() == PaymentMethod.CASH_ON_DELIVERY) {
            throw new BadRequestException("Cash on delivery is collected when the order is delivered");
        }
        validateDetails(method, request);

        // One payment row per order: retrying a failed payment reuses it
        Payment payment = paymentRepository.findByOrderIdForUpdate(order.getId()).orElseGet(Payment::new);
        payment.setOrder(order);
        payment.setAmount(order.getFinalAmount()); // never trust the client-side amount
        payment.setPaymentMethod(method);
        payment.setCurrency(request.getCurrency() != null ? request.getCurrency() : "INR");
        payment.setDescription(request.getDescription() != null ? request.getDescription()
                : "Payment for order " + order.getOrderNumber());
        payment.setTransactionId("TXN" + UUID.randomUUID().toString().replace("-", "").substring(0, 16).toUpperCase());
        payment.setPaymentDate(LocalDateTime.now());

        if (isDeclined(request)) {
            fail(payment, "The payment was declined");
        } else {
            payment.setStatus(PaymentStatus.PENDING);
            payment.setExpiresAt(LocalDateTime.now().plusMinutes(approvalMinutes));
            payment.setGatewayResponse("Waiting for approval");
            order.setPaymentStatus(PaymentStatus.PENDING);
        }
        orderRepository.save(order);
        return convertToResponse(paymentRepository.save(payment));
    }

    /**
     * Step 2: the customer approves. Approving a paid order again changes nothing; approving after a
     * cancel or after the time ran out is refused (and the late payment is saved as failed).
     */
    @Transactional(noRollbackFor = BadRequestException.class)
    public PaymentResponse approvePayment(Long orderId, String otp) {
        Order order = lockOwnOrder(orderId);
        Payment payment = paymentRepository.findByOrderIdForUpdate(orderId)
                .orElseThrow(() -> new BadRequestException("Start the payment first"));
        if (payment.getStatus() == PaymentStatus.COMPLETED) {
            return convertToResponse(payment);
        }
        if (payment.getStatus() != PaymentStatus.PENDING) {
            throw new BadRequestException("This payment is closed. Start it again from your order.");
        }
        if (isExpired(payment)) {
            fail(payment, TIME_RAN_OUT);
            throw new BadRequestException(TIME_RAN_OUT);
        }
        if (needsOtp(payment) && (otp == null || !DEMO_OTP.equals(otp.trim()))) {
            throw new BadRequestException("That OTP is not correct");
        }
        payment.setStatus(PaymentStatus.COMPLETED);
        payment.setPaymentDate(LocalDateTime.now());
        payment.setGatewayResponse("Payment approved (demo)");
        order.setPaymentMethod(payment.getPaymentMethod());
        order.setPaymentStatus(PaymentStatus.COMPLETED);
        if (order.getStatus() == OrderStatus.PENDING) {
            order.setStatus(OrderStatus.CONFIRMED);
        }
        return convertToResponse(payment);
    }

    /** The customer cancels, or the page's timer reached zero. The order stays, unpaid, and can be paid again. */
    @Transactional
    public PaymentResponse cancelPayment(Long orderId) {
        lockOwnOrder(orderId);
        Payment payment = paymentRepository.findByOrderIdForUpdate(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found for order"));
        if (payment.getStatus() == PaymentStatus.COMPLETED) {
            throw new BadRequestException("This order is already paid");
        }
        if (payment.getStatus() == PaymentStatus.PENDING) {
            fail(payment, isExpired(payment) ? TIME_RAN_OUT : "You cancelled the payment");
        }
        return convertToResponse(payment);
    }

    /** Closes payments whose page was left open or closed without an answer. */
    @Scheduled(fixedDelay = 60_000, initialDelay = 60_000)
    @Transactional
    public void closeExpiredPayments() {
        for (Long orderId : paymentRepository.findOrderIdsWithExpiredPayments(LocalDateTime.now())) {
            orderRepository.findByIdForUpdate(orderId);
            paymentRepository.findByOrderIdForUpdate(orderId)
                    .filter(p -> p.getStatus() == PaymentStatus.PENDING && isExpired(p))
                    .ifPresent(p -> fail(p, TIME_RAN_OUT));
        }
    }

    private void fail(Payment payment, String reason) {
        payment.setStatus(PaymentStatus.FAILED);
        payment.setGatewayResponse(reason);
        payment.getOrder().setPaymentStatus(PaymentStatus.FAILED);
    }

    private boolean isExpired(Payment payment) {
        return payment.getExpiresAt() == null || !payment.getExpiresAt().isAfter(LocalDateTime.now());
    }

    private boolean needsOtp(Payment payment) {
        return payment.getPaymentMethod() != PaymentMethod.UPI;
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
     * Two test inputs are always declined so the failure path can be tried:
     * a card number ending in 0000, or a UPI ID starting with "fail".
     */
    private boolean isDeclined(PaymentRequest request) {
        return (request.getCardNumber() != null && request.getCardNumber().replaceAll("\\s", "").endsWith("0000"))
                || (request.getUpiId() != null && request.getUpiId().toLowerCase().startsWith("fail"));
    }

    public PaymentResponse getPaymentDetails(Long paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));
        if (!isAdmin()) checkOwner(payment.getOrder());
        return convertToResponse(payment);
    }

    public PaymentResponse getPaymentByOrder(Long orderId) {
        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found for order"));
        checkOwner(payment.getOrder());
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
        boolean waiting = payment.getStatus() == PaymentStatus.PENDING && payment.getExpiresAt() != null;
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
                .secondsLeft(waiting ? Math.max(0, Duration.between(LocalDateTime.now(), payment.getExpiresAt()).toSeconds()) : null)
                .demoOtp(waiting && needsOtp(payment) ? DEMO_OTP : null)
                .build();
    }
}