package com.flipkart.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductResponse {
    private Long id;
    private String name;
    private String description;
    private BigDecimal price;
    private BigDecimal discountedPrice;
    private Integer discountPercent;
    private Integer stockQuantity;
    private String brand;
    private String imageUrl;
    private List<String> imageUrls;
    private boolean available;
    private Double averageRating;
    private Integer totalReviews;
    private String categoryName;
    private Long categoryId;
    private String sellerName;
    private Long sellerId;
    private String sku;
    private String color;
    private String size;
    private Double weight;
    private String warranty;
    private Boolean isReturnable;
    private Integer returnDays;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}