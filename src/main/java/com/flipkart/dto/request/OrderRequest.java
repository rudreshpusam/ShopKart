package com.flipkart.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderRequest {
    
    @NotNull(message = "Shipping address ID is required")
    private Long shippingAddressId;
    
    private Long billingAddressId;
    
    @NotBlank(message = "Payment method is required")
    private String paymentMethod; // CREDIT_CARD, DEBIT_CARD, NET_BANKING, UPI, CASH_ON_DELIVERY, WALLET
    
    private String couponCode;
    
    private String orderNotes;
    
    private Boolean giftWrap = false;
    
    private String giftMessage;
    
    private String deliveryPreference; // STANDARD, EXPRESS, SAME_DAY
}