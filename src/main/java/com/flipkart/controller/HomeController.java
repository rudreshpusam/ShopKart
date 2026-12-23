package com.flipkart.controller;

import com.flipkart.dto.response.ProductResponse;
import com.flipkart.model.Category;
import com.flipkart.service.CategoryService;
import com.flipkart.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/home")
@RequiredArgsConstructor
public class HomeController {

    private final ProductService productService;
    private final CategoryService categoryService;

    @GetMapping
    public ResponseEntity<Map<String, Object>> getHomePageData() {
        Map<String, Object> response = new HashMap<>();
        
        // Get categories
        List<Category> categories = categoryService.getParentCategories();
        response.put("categories", categories);
        
        // Get featured products
        List<ProductResponse> featuredProducts = productService.getFeaturedProducts();
        response.put("featuredProducts", featuredProducts);
        
        // Get deals
        List<ProductResponse> deals = productService.getDeals();
        response.put("deals", deals);
        
        // Get top rated
        List<ProductResponse> topRated = productService.getTopRatedProducts();
        response.put("topRated", topRated);
        
        // Get new arrivals
        List<ProductResponse> newArrivals = productService.getNewArrivals();
        response.put("newArrivals", newArrivals);
        
        return ResponseEntity.ok(response);
    }

    /** One banner per top-level category, linking to that category's real id. */
    @GetMapping("/banners")
    public ResponseEntity<List<Map<String, String>>> getBanners() {
        List<Map<String, String>> banners = categoryService.getParentCategories().stream()
                .limit(4)
                .map(c -> Map.of(
                        "title", c.getName(),
                        "subtitle", c.getDescription() != null ? c.getDescription() : "Shop the collection",
                        "imageUrl", c.getImageUrl() != null ? c.getImageUrl() : "",
                        "link", "/products?category=" + c.getId()))
                .toList();
        return ResponseEntity.ok(banners);
    }

    @GetMapping("/search-suggestions")
    public ResponseEntity<List<String>> getSearchSuggestions() {
        List<String> suggestions = List.of(
            "Mobile Phones", "Laptops", "Shoes", 
            "T-shirts", "Watches", "Books",
            "Headphones", "Cameras", "Toys"
        );
        return ResponseEntity.ok(suggestions);
    }
}