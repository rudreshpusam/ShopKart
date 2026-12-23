package com.flipkart.dto.request;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymentRequest {
    
    @NotNull(message = "Order ID is required")
    private Long orderId;
    
    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.01", message = "Amount must be greater than 0")
    private BigDecimal amount;
    
    @NotBlank(message = "Payment method is required")
    private String paymentMethod;
    
    private String cardNumber;
    
    private String cardHolderName;
    
    private String expiryMonth;
    
    private String expiryYear;
    
    private String cvv;
    
    private String upiId;
    
    private String walletProvider;
    
    private String bankName;
    
    private Boolean saveCard = false;
    
    @NotBlank(message = "Currency is required")
    private String currency = "INR";
    
    private String description;
}