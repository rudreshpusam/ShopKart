package com.flipkart.controller;

import com.flipkart.dto.response.ApiResponse;
import com.flipkart.dto.response.ProductResponse;
import com.flipkart.service.WishlistService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
@RequiredArgsConstructor
public class WishlistController {

    private final WishlistService wishlistService;

    @GetMapping
    public ResponseEntity<List<ProductResponse>> getWishlist() {
        return ResponseEntity.ok(wishlistService.getWishlist());
    }

    @PostMapping("/{productId}")
    public ResponseEntity<ApiResponse> addToWishlist(@PathVariable Long productId) {
        return ResponseEntity.ok(wishlistService.addToWishlist(productId));
    }

    @DeleteMapping("/{productId}")
    public ResponseEntity<ApiResponse> removeFromWishlist(@PathVariable Long productId) {
        return ResponseEntity.ok(wishlistService.removeFromWishlist(productId));
    }

    @GetMapping("/check/{productId}")
    public ResponseEntity<Boolean> isInWishlist(@PathVariable Long productId) {
        return ResponseEntity.ok(wishlistService.isInWishlist(productId));
    }

    @DeleteMapping
    public ResponseEntity<ApiResponse> clearWishlist() {
        return ResponseEntity.ok(wishlistService.clearWishlist());
    }

    @GetMapping("/count")
    public ResponseEntity<Integer> getWishlistCount() {
        return ResponseEntity.ok(wishlistService.getWishlistCount());
    }

    @PostMapping("/{productId}/move-to-cart")
    public ResponseEntity<ApiResponse> moveToCart(@PathVariable Long productId) {
        return ResponseEntity.ok(wishlistService.moveToCart(productId));
    }
}