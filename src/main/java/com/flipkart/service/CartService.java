package com.flipkart.service;

import com.flipkart.dto.request.CartItemRequest;
import com.flipkart.dto.response.ApiResponse;
import com.flipkart.dto.response.CartItemResponse;
import com.flipkart.dto.response.CartResponse;
import com.flipkart.exception.BadRequestException;
import com.flipkart.exception.ResourceNotFoundException;
import com.flipkart.model.*;
import com.flipkart.repository.*;
import com.flipkart.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CartService {

    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final CouponService couponService;

    private User getCurrentUser() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userRepository.findById(principal.getId())
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @Transactional
    public CartResponse getCart() {
        User user = getCurrentUser();
        Cart cart = getOrCreateCart(user);
        return convertToResponse(cart);
    }

    @Transactional
    public CartResponse addToCart(CartItemRequest request) {
        User user = getCurrentUser();
        Cart cart = getOrCreateCart(user);
        Product product = productRepository.findById(request.getProductId())
            .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        if (!product.isAvailable()) {
            throw new BadRequestException("Product is not available");
        }
        Optional<CartItem> existing = cart.getCartItems().stream()
            .filter(item -> item.getProduct().getId().equals(product.getId())).findFirst();
        int newQuantity = request.getQuantity() + existing.map(CartItem::getQuantity).orElse(0);
        if (newQuantity > product.getStockQuantity()) {
            throw new BadRequestException("Only " + product.getStockQuantity() + " unit(s) of " + product.getName() + " in stock");
        }
        if (existing.isPresent()) {
            existing.get().setQuantity(newQuantity);
        } else {
            CartItem newItem = new CartItem();
            newItem.setCart(cart);
            newItem.setProduct(product);
            newItem.setQuantity(request.getQuantity());
            newItem.setSize(request.getSize());
            newItem.setColor(request.getColor());
            newItem.setPrice(product.getDiscountedPrice() != null ? product.getDiscountedPrice() : product.getPrice());
            cart.getCartItems().add(newItem);
        }
        updateCartTotals(cart);
        return convertToResponse(cartRepository.save(cart));
    }

    @Transactional
    public CartResponse updateCartItem(Long itemId, Integer quantity) {
        User user = getCurrentUser();
        Cart cart = getOrCreateCart(user);
        CartItem item = cart.getCartItems().stream().filter(i -> i.getId().equals(itemId)).findFirst()
            .orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));
        if (quantity <= 0) {
            cart.getCartItems().remove(item);
        } else {
            if (quantity > item.getProduct().getStockQuantity()) {
                throw new BadRequestException("Only " + item.getProduct().getStockQuantity() + " unit(s) in stock");
            }
            item.setQuantity(quantity);
        }
        updateCartTotals(cart);
        return convertToResponse(cartRepository.save(cart));
    }

    @Transactional
    public CartResponse removeFromCart(Long itemId) {
        User user = getCurrentUser();
        Cart cart = getOrCreateCart(user);
        cart.getCartItems().removeIf(i -> i.getId().equals(itemId));
        updateCartTotals(cart);
        return convertToResponse(cartRepository.save(cart));
    }

    @Transactional
    public ApiResponse clearCart() {
        User user = getCurrentUser();
        Cart cart = getOrCreateCart(user);
        cart.getCartItems().clear();
        cart.setCouponCode(null);
        updateCartTotals(cart);
        cartRepository.save(cart);
        return new ApiResponse(true, "Cart cleared");
    }

    @Transactional
    public Integer getCartItemCount() {
        Cart cart = getOrCreateCart(getCurrentUser());
        return cart.getTotalItems();
    }

    @Transactional
    public CartResponse applyCoupon(String code) {
        Cart cart = getOrCreateCart(getCurrentUser());
        if (cart.getCartItems().isEmpty()) {
            throw new BadRequestException("Your cart is empty");
        }
        String normalized = code == null ? "" : code.trim().toUpperCase();
        // Throws BadRequestException when the coupon is invalid / expired / min amount not met
        couponService.discountFor(normalized, cartSubtotal(cart));
        cart.setCouponCode(normalized);
        updateCartTotals(cart);
        return convertToResponse(cartRepository.save(cart));
    }

    @Transactional
    public CartResponse removeCoupon() {
        Cart cart = getOrCreateCart(getCurrentUser());
        cart.setCouponCode(null);
        updateCartTotals(cart);
        return convertToResponse(cartRepository.save(cart));
    }

    private Cart getOrCreateCart(User user) {
        return cartRepository.findByUserId(user.getId()).orElseGet(() -> {
            Cart c = new Cart();
            c.setUser(user);
            c.setCartItems(new ArrayList<>());
            return cartRepository.save(c);
        });
    }

    private BigDecimal cartSubtotal(Cart cart) {
        return cart.getCartItems().stream()
            .map(i -> i.getPrice().multiply(BigDecimal.valueOf(i.getQuantity())))
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private void updateCartTotals(Cart cart) {
        int total = cart.getCartItems().stream().mapToInt(CartItem::getQuantity).sum();
        BigDecimal amount = cartSubtotal(cart);
        BigDecimal discount = BigDecimal.ZERO;
        if (cart.getCouponCode() != null) {
            try {
                discount = couponService.discountFor(cart.getCouponCode(), amount);
            } catch (RuntimeException e) {
                // coupon no longer applies (e.g. cart dropped below the minimum) -> drop it
                cart.setCouponCode(null);
            }
        }
        cart.setTotalItems(total);
        cart.setTotalAmount(amount);
        cart.setDiscount(discount);
        cart.setFinalAmount(amount.subtract(discount).max(BigDecimal.ZERO));
    }

    private CartResponse convertToResponse(Cart cart) {
        List<CartItemResponse> items = cart.getCartItems().stream().map(i -> {
            Product p = i.getProduct();
            return CartItemResponse.builder()
                .id(i.getId())
                .productId(p.getId())
                .productName(p.getName())
                .productImage(p.getImageUrl())
                .price(i.getPrice())
                .originalPrice(p.getPrice())
                .quantity(i.getQuantity())
                .stockAvailable(p.getStockQuantity())
                .size(i.getSize())
                .color(i.getColor())
                .totalPrice(i.getTotalPrice())
                .build();
        }).collect(Collectors.toList());
        CartResponse r = new CartResponse();
        r.setId(cart.getId());
        r.setUserId(cart.getUser() != null ? cart.getUser().getId() : null);
        r.setItems(items);
        r.setTotalItems(cart.getTotalItems());
        r.setTotalAmount(cart.getTotalAmount());
        r.setDiscount(cart.getDiscount());
        r.setCouponCode(cart.getCouponCode());
        r.setFinalAmount(cart.getFinalAmount());
        return r;
    }
}
