package com.flipkart.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WishlistResponse {
    private Long id;
    private Long userId;
    private List<WishlistItemResponse> items;
    private Integer totalItems;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
class WishlistItemResponse {
    private Long productId;
    private String productName;
    private String productImage;
    private Double price;
    private Double discountedPrice;
    private Integer discountPercent;
    private Double averageRating;
    private Boolean inStock;
    private LocalDateTime addedAt;
}