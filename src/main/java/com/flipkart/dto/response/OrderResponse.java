package com.flipkart.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderResponse {
    private Long id;
    private String orderNumber;
    private Long userId;
    private String userName;
    private List<OrderItemResponse> items;
    private BigDecimal totalAmount;
    private BigDecimal shippingCharge;
    private BigDecimal tax;
    private BigDecimal discount;
    private BigDecimal finalAmount;
    private String status;
    private String paymentMethod;
    private String paymentStatus;
    private String shippingAddress;
    private String billingAddress;
    private LocalDateTime orderDate;
    private LocalDateTime deliveryDate;
    private LocalDate expectedDeliveryDate;
    private LocalDateTime cancellationDate;
    private String trackingNumber;
    private String courierName;
    private String orderNotes;
    private Boolean giftWrap;
    private String giftMessage;
    private Integer totalItems;
}

