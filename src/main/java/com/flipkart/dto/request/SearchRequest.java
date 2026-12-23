package com.flipkart.dto.request;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SearchRequest {
    
    private String keyword;
    private Long categoryId;
    private BigDecimal minPrice;
    private BigDecimal maxPrice;
    private List<String> brands;
    private Double minRating;
    private Boolean inStock;
    private String sortBy;
    private Integer page = 0;
    private Integer size = 20;
    private List<String> colors;
    private List<String> sizes;
    private BigDecimal minDiscount;
}