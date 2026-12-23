package com.flipkart.controller;

import com.flipkart.dto.request.CartItemRequest;
import com.flipkart.dto.response.ApiResponse;
import com.flipkart.dto.response.CartResponse;
import com.flipkart.service.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @GetMapping
    public ResponseEntity<CartResponse> getCart() {
        return ResponseEntity.ok(cartService.getCart());
    }

    @PostMapping("/items")
    public ResponseEntity<CartResponse> addToCart(@Valid @RequestBody CartItemRequest request) {
        return ResponseEntity.ok(cartService.addToCart(request));
    }

    @PutMapping("/items/{itemId}")
    public ResponseEntity<CartResponse> updateCartItem(@PathVariable Long itemId, 
            @RequestParam Integer quantity) {
        return ResponseEntity.ok(cartService.updateCartItem(itemId, quantity));
    }

    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<CartResponse> removeFromCart(@PathVariable Long itemId) {
        return ResponseEntity.ok(cartService.removeFromCart(itemId));
    }

    @GetMapping("/count")
    public ResponseEntity<Integer> getCartItemCount() {
        return ResponseEntity.ok(cartService.getCartItemCount());
    }

    @PostMapping("/apply-coupon")
    public ResponseEntity<CartResponse> applyCoupon(@RequestParam String couponCode) {
        return ResponseEntity.ok(cartService.applyCoupon(couponCode));
    }

    @DeleteMapping("/remove-coupon")
    public ResponseEntity<CartResponse> removeCoupon() {
        return ResponseEntity.ok(cartService.removeCoupon());
    }

    @DeleteMapping
    public ResponseEntity<ApiResponse> clearCart() {
        return ResponseEntity.ok(cartService.clearCart());
    }
}