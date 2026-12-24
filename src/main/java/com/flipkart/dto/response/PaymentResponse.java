package com.flipkart.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PaymentResponse {
    private Long id;
    private Long orderId;
    private String orderNumber;
    private BigDecimal amount;
    private String paymentMethod;
    private String status;
    private String transactionId;
    private String gatewayResponse;
    private LocalDateTime paymentDate;
    private LocalDateTime refundDate;
    private BigDecimal refundAmount;
    private String refundStatus;
    private String currency;
    private String description;
    /** Only while the payment is waiting for approval. */
    private Long secondsLeft;
    /** Shown on the demo bank page, for card and net banking payments waiting for approval. */
    private String demoOtp;
}