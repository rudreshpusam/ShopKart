package com.flipkart.service;

import com.flipkart.dto.response.ApiResponse;
import com.flipkart.dto.response.ProductResponse;
import com.flipkart.exception.BadRequestException;
import com.flipkart.exception.ResourceNotFoundException;
import com.flipkart.model.Product;
import com.flipkart.model.User;
import com.flipkart.model.Wishlist;
import com.flipkart.model.WishlistItem;
import com.flipkart.repository.ProductRepository;
import com.flipkart.repository.UserRepository;
import com.flipkart.repository.WishlistItemRepository;
import com.flipkart.repository.WishlistRepository;
import com.flipkart.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final WishlistItemRepository wishlistItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final ProductService productService;
    private final CartService cartService;

    private User getCurrentUser() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();
        return userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public List<ProductResponse> getWishlist() {
        User user = getCurrentUser();
        Wishlist wishlist = getOrCreateWishlist(user);
        
        return wishlist.getItems().stream()
                .map(item -> productService.getProductById(item.getProduct().getId()))
                .collect(Collectors.toList());
    }

    @Transactional
    public ApiResponse addToWishlist(Long productId) {
        User user = getCurrentUser();
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        Wishlist wishlist = getOrCreateWishlist(user);

        boolean alreadyExists = wishlist.getItems().stream()
                .anyMatch(item -> item.getProduct().getId().equals(productId));

        if (alreadyExists) {
            return new ApiResponse(true, "Product already in wishlist");
        }

        WishlistItem item = new WishlistItem();
        item.setWishlist(wishlist);
        item.setProduct(product);
        wishlist.getItems().add(item);
        wishlist.setTotalItems(wishlist.getItems().size());
        wishlistRepository.save(wishlist);

        return new ApiResponse(true, "Product added to wishlist");
    }

    @Transactional
    public ApiResponse removeFromWishlist(Long productId) {
        User user = getCurrentUser();
        Wishlist wishlist = getOrCreateWishlist(user);

        wishlist.getItems().removeIf(item -> item.getProduct().getId().equals(productId));
        wishlist.setTotalItems(wishlist.getItems().size());
        wishlistRepository.save(wishlist);

        return new ApiResponse(true, "Product removed from wishlist");
    }

    public Boolean isInWishlist(Long productId) {
        User user = getCurrentUser();
        Wishlist wishlist = getOrCreateWishlist(user);
        
        return wishlist.getItems().stream()
                .anyMatch(item -> item.getProduct().getId().equals(productId));
    }

    @Transactional
    public ApiResponse clearWishlist() {
        User user = getCurrentUser();
        Wishlist wishlist = getOrCreateWishlist(user);
        wishlist.getItems().clear();
        wishlist.setTotalItems(0);
        wishlistRepository.save(wishlist);
        return new ApiResponse(true, "Wishlist cleared");
    }

    public Integer getWishlistCount() {
        User user = getCurrentUser();
        Wishlist wishlist = getOrCreateWishlist(user);
        return wishlist.getTotalItems();
    }

    @Transactional
    public ApiResponse moveToCart(Long productId) {
        com.flipkart.dto.request.CartItemRequest request = new com.flipkart.dto.request.CartItemRequest();
        request.setProductId(productId);
        request.setQuantity(1);
        cartService.addToCart(request);
        removeFromWishlist(productId);
        return new ApiResponse(true, "Product moved to cart");
    }

    private Wishlist getOrCreateWishlist(User user) {
        return wishlistRepository.findByUserId(user.getId()).orElseGet(() -> {
            Wishlist newWishlist = new Wishlist();
            newWishlist.setUser(user);
            newWishlist.setItems(new ArrayList<>());
            newWishlist.setTotalItems(0);
            return wishlistRepository.save(newWishlist);
        });
    }
}