package com.flipkart.service;

import com.flipkart.dto.request.ProductRequest;
import com.flipkart.dto.response.ApiResponse;
import com.flipkart.dto.response.ProductResponse;
import com.flipkart.exception.BadRequestException;
import com.flipkart.exception.ForbiddenException;
import com.flipkart.exception.ResourceNotFoundException;
import com.flipkart.model.Category;
import com.flipkart.model.Product;
import com.flipkart.model.User;
import com.flipkart.repository.CategoryRepository;
import com.flipkart.repository.ProductRepository;
import com.flipkart.repository.UserRepository;
import com.flipkart.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    private User getCurrentUser() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();
        return userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    /** Admins can manage every product; a seller only the products they listed. */
    private void assertCanManage(Product product) {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        boolean admin = auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
        if (admin) {
            return;
        }
        Long me = ((UserPrincipal) auth.getPrincipal()).getId();
        if (product.getSeller() == null || !product.getSeller().getId().equals(me)) {
            throw new ForbiddenException("You can only manage your own products");
        }
    }

    /** Products listed by the logged-in seller, including deactivated ones. */
    public List<ProductResponse> getMyProducts() {
        Long me = ((UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal()).getId();
        return getSellerProducts(me);
    }

    /** Admin listing: includes deactivated (soft-deleted) products. */
    public Page<ProductResponse> getAllProductsForAdmin(String keyword, Pageable pageable) {
        Page<Product> page = (keyword == null || keyword.isBlank())
                ? productRepository.findAll(pageable)
                : productRepository.findByNameContainingIgnoreCase(keyword.trim(), pageable);
        return page.map(this::convertToResponse);
    }

    @Transactional
    @CacheEvict(value = "products", allEntries = true)
    public ProductResponse restoreProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        assertCanManage(product);
        product.setAvailable(true);
        return convertToResponse(productRepository.save(product));
    }

    public Page<ProductResponse> getAllProducts(Pageable pageable) {
        return productRepository.findByAvailableTrue(pageable)
                .map(this::convertToResponse);
    }

    @Cacheable(value = "products", key = "#id")
    public ProductResponse getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        return convertToResponse(product);
    }

    public List<ProductResponse> searchProducts(String keyword) {
        return productRepository.searchProducts(keyword).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public List<ProductResponse> getProductsByCategory(Long categoryId) {
        return productRepository.findAvailableByCategoryTree(categoryId).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public List<ProductResponse> filterProducts(BigDecimal minPrice, BigDecimal maxPrice,
                                                 String brand, Double minRating) {
        return filterProducts(minPrice, maxPrice, brand, minRating, null, null);
    }

    public List<ProductResponse> filterProducts(BigDecimal minPrice, BigDecimal maxPrice, String brand,
                                                 Double minRating, Long categoryId, String keyword) {
        String b = brand == null || brand.isBlank() ? null : brand.trim();
        String k = keyword == null || keyword.isBlank() ? null : keyword.trim();
        Double r = minRating == null || minRating <= 0 ? null : minRating;
        return productRepository.filterProducts(minPrice, maxPrice, b, r, categoryId, k).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public List<ProductResponse> getDeals() {
        return productRepository.findDeals(30).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public List<ProductResponse> getTopRatedProducts() {
        return productRepository.findTopRatedProducts(PageRequest.of(0, 10)).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public List<ProductResponse> getFeaturedProducts() {
        return productRepository.findTopRatedProducts(PageRequest.of(0, 8)).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public List<ProductResponse> getNewArrivals() {
        return productRepository.findNewArrivals(PageRequest.of(0, 10)).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public List<ProductResponse> getSellerProducts(Long sellerId) {
        return productRepository.findBySellerId(sellerId).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    @CacheEvict(value = "products", allEntries = true)
    public ProductResponse createProduct(ProductRequest request) {
        User seller = getCurrentUser();
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        Product product = new Product();
        updateProductFromRequest(product, request, category);
        product.setSeller(seller);
        product.setAvailable(true);

        Product savedProduct = productRepository.save(product);
        return convertToResponse(savedProduct);
    }

    @Transactional
    @CacheEvict(value = "products", allEntries = true)
    public ProductResponse updateProduct(Long id, ProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        assertCanManage(product);

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        updateProductFromRequest(product, request, category);
        Product updatedProduct = productRepository.save(product);
        return convertToResponse(updatedProduct);
    }

    @Transactional
    @CacheEvict(value = "products", allEntries = true)
    public ApiResponse deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        assertCanManage(product);
        product.setAvailable(false);
        productRepository.save(product);
        return new ApiResponse(true, "Product deleted successfully");
    }

    @Transactional
    @CacheEvict(value = "products", allEntries = true)
    public ProductResponse updateStock(Long id, Integer quantity) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        assertCanManage(product);

        int newStock = product.getStockQuantity() + quantity;
        if (newStock < 0) {
            throw new BadRequestException("Insufficient stock");
        }
        
        product.setStockQuantity(newStock);
        productRepository.save(product);
        return convertToResponse(product);
    }

    private void updateProductFromRequest(Product product, ProductRequest request, Category category) {
        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setDiscountedPrice(request.getDiscountedPrice());
        product.setStockQuantity(request.getStockQuantity());
        product.setBrand(request.getBrand());
        product.setImageUrl(request.getImageUrl());
        product.setImageUrls(request.getImageUrls() != null ? new java.util.ArrayList<>(request.getImageUrls()) : new java.util.ArrayList<>());
        product.setCategory(category);
        product.setSku(request.getSku());
        product.setColor(request.getColor());
        product.setSize(request.getSize());
        product.setWeight(request.getWeight());
        product.setWarranty(request.getWarranty());
        product.setIsReturnable(request.getIsReturnable());
        product.setReturnDays(request.getReturnDays());
    }

    private ProductResponse convertToResponse(Product product) {
        return ProductResponse.builder()
                .id(product.getId())
                .name(product.getName())
                .description(product.getDescription())
                .price(product.getPrice())
                .discountedPrice(product.getDiscountedPrice())
                .discountPercent(product.getDiscountPercent())
                .stockQuantity(product.getStockQuantity())
                .brand(product.getBrand())
                .imageUrl(product.getImageUrl())
                .imageUrls(product.getImageUrls() != null ? new java.util.ArrayList<>(product.getImageUrls()) : new java.util.ArrayList<>())
                .available(product.isAvailable())
                .averageRating(product.getAverageRating())
                .totalReviews(product.getTotalReviews())
                .categoryName(product.getCategory() != null ? product.getCategory().getName() : null)
                .categoryId(product.getCategory() != null ? product.getCategory().getId() : null)
                .sellerName(product.getSeller() != null ? product.getSeller().getFirstName() + " " + product.getSeller().getLastName() : null)
                .sellerId(product.getSeller() != null ? product.getSeller().getId() : null)
                .sku(product.getSku())
                .color(product.getColor())
                .size(product.getSize())
                .weight(product.getWeight())
                .warranty(product.getWarranty())
                .isReturnable(product.getIsReturnable())
                .returnDays(product.getReturnDays())
                .createdAt(product.getCreatedAt())
                .updatedAt(product.getUpdatedAt())
                .build();
    }

    public List<String> getBrands() {
        return productRepository.findAllBrands();
    }
}
