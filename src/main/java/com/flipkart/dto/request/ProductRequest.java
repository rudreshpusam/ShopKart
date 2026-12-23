package com.flipkart.dto.request;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductRequest {
    
    @NotBlank(message = "Product name is required")
    @Size(min = 3, max = 200, message = "Product name must be between 3 and 200 characters")
    private String name;
    
    @Size(max = 2000, message = "Description cannot exceed 2000 characters")
    private String description;
    
    @NotNull(message = "Price is required")
    @DecimalMin(value = "0.01", message = "Price must be greater than 0")
    @DecimalMax(value = "999999.99", message = "Price cannot exceed 999999.99")
    private BigDecimal price;
    
    @DecimalMin(value = "0.0", message = "Discounted price cannot be negative")
    private BigDecimal discountedPrice;
    
    @NotNull(message = "Stock quantity is required")
    @Min(value = 0, message = "Stock quantity cannot be negative")
    @Max(value = 9999, message = "Stock quantity cannot exceed 9999")
    private Integer stockQuantity;
    
    @Size(max = 100, message = "Brand name cannot exceed 100 characters")
    private String brand;
    
    private String imageUrl;
    
    private List<String> imageUrls;
    
    @NotNull(message = "Category ID is required")
    private Long categoryId;
    
    private String sku;
    
    private String color;
    
    private String size;
    
    private Double weight;
    
    private String warranty;
    
    private Boolean isReturnable = true;
    
    private Integer returnDays = 7;
}