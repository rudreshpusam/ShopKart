package com.flipkart.service;

import com.flipkart.dto.request.ReviewRequest;
import com.flipkart.dto.response.ApiResponse;
import com.flipkart.dto.response.ReviewResponse;
import com.flipkart.exception.BadRequestException;
import com.flipkart.exception.ResourceNotFoundException;
import com.flipkart.model.Product;
import com.flipkart.model.Review;
import com.flipkart.model.User;
import com.flipkart.repository.OrderItemRepository;
import com.flipkart.repository.ProductRepository;
import com.flipkart.repository.ReviewRepository;
import com.flipkart.repository.UserRepository;
import com.flipkart.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final OrderItemRepository orderItemRepository;

    private User getCurrentUser() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();
        return userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public Page<ReviewResponse> getProductReviews(Long productId, Pageable pageable) {
        return reviewRepository.findByProductId(productId, pageable).map(this::toResponse);
    }

    public Double getProductAverageRating(Long productId) {
        Double avgRating = reviewRepository.getAverageRatingForProduct(productId);
        return avgRating != null ? Math.round(avgRating * 10.0) / 10.0 : 0.0;
    }

    public List<ReviewResponse> getUserReviews() {
        User user = getCurrentUser();
        return reviewRepository.findByUserId(user.getId()).stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public ReviewResponse createReview(ReviewRequest request) {
        User user = getCurrentUser();
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        if (reviewRepository.existsByUserIdAndProductId(user.getId(), product.getId())) {
            throw new BadRequestException("You have already reviewed this product");
        }

        Review review = new Review();
        review.setProduct(product);
        review.setUser(user);
        review.setRating(request.getRating());
        review.setTitle(titleOrDefault(request));
        review.setComment(request.getComment());
        review.setImageUrls(request.getImageUrls() != null ? request.getImageUrls() : new java.util.ArrayList<>());
        review.setIsVerifiedPurchase(orderItemRepository.hasUserReceivedProduct(user.getId(), product.getId()));
        Review savedReview = reviewRepository.save(review);
        updateProductRating(product);
        return toResponse(savedReview);
    }

    @Transactional
    public ReviewResponse updateReview(Long reviewId, ReviewRequest request) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found"));

        User user = getCurrentUser();
        if (!review.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("You can only update your own reviews");
        }

        review.setRating(request.getRating());
        review.setTitle(titleOrDefault(request));
        review.setComment(request.getComment());
        if (request.getImageUrls() != null) review.setImageUrls(request.getImageUrls());
        Review savedReview = reviewRepository.save(review);
        updateProductRating(review.getProduct());
        return toResponse(savedReview);
    }

    @Transactional
    public ApiResponse deleteReview(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found"));

        User user = getCurrentUser();
        if (!review.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("You can only delete your own reviews");
        }

        Product product = review.getProduct();
        reviewRepository.delete(review);
        updateProductRating(product);

        return new ApiResponse(true, "Review deleted successfully");
    }

    @Transactional
    public ApiResponse markHelpful(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found"));
        review.setHelpfulCount(review.getHelpfulCount() + 1);
        reviewRepository.save(review);
        return new ApiResponse(true, "Marked as helpful");
    }

    public List<ReviewResponse> getTopReviews(Long productId) {
        return reviewRepository.findTopReviews(productId, PageRequest.of(0, 5)).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    private void updateProductRating(Product product) {
        Double avgRating = reviewRepository.getAverageRatingForProduct(product.getId());
        Long reviewCount = reviewRepository.getReviewCountForProduct(product.getId());
        
        product.setAverageRating(avgRating != null ? avgRating : 0.0);
        product.setTotalReviews(reviewCount != null ? reviewCount.intValue() : 0);
        productRepository.save(product);
    }

    private String titleOrDefault(ReviewRequest request) {
        if (request.getTitle() != null && !request.getTitle().isBlank()) {
            return request.getTitle().trim();
        }
        return switch (request.getRating()) {
            case 5 -> "Excellent";
            case 4 -> "Very good";
            case 3 -> "Good";
            case 2 -> "Average";
            default -> "Poor";
        };
    }

    private ReviewResponse toResponse(Review r) {
        User u = r.getUser();
        Product p = r.getProduct();
        return ReviewResponse.builder()
                .id(r.getId())
                .productId(p != null ? p.getId() : null)
                .productName(p != null ? p.getName() : null)
                .userId(u != null ? u.getId() : null)
                .userName(u != null ? u.getFirstName() + " " + u.getLastName() : "Anonymous")
                .userProfileImage(u != null ? u.getProfileImageUrl() : null)
                .rating(r.getRating())
                .title(r.getTitle())
                .comment(r.getComment())
                .imageUrls(r.getImageUrls() != null ? new java.util.ArrayList<>(r.getImageUrls()) : List.of())
                .isVerifiedPurchase(r.getIsVerifiedPurchase())
                .helpfulCount(r.getHelpfulCount())
                .createdAt(r.getCreatedAt())
                .updatedAt(r.getUpdatedAt())
                .build();
    }
}
