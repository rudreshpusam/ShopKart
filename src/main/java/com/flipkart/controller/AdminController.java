package com.flipkart.controller;

import com.flipkart.dto.response.ApiResponse;
import com.flipkart.dto.response.OrderResponse;
import com.flipkart.dto.response.PaymentResponse;
import com.flipkart.dto.response.ProductResponse;
import com.flipkart.dto.response.UserResponse;
import com.flipkart.model.Category;
import com.flipkart.model.Coupon;
import com.flipkart.service.CategoryService;
import com.flipkart.service.CouponService;
import com.flipkart.service.DashboardService;
import com.flipkart.service.OrderService;
import com.flipkart.service.PaymentService;
import com.flipkart.service.ProductService;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final DashboardService dashboardService;
    private final OrderService orderService;
    private final PaymentService paymentService;
    private final CategoryService categoryService;
    private final CouponService couponService;
    private final ProductService productService;

    // ---------- Orders ----------

    @GetMapping("/orders")
    public ResponseEntity<Page<OrderResponse>> getAllOrders(
            @RequestParam(required = false) String status,
            @PageableDefault(size = 20, sort = "orderDate", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(orderService.getAllOrders(status, pageable));
    }

    @GetMapping("/orders/{orderId}")
    public ResponseEntity<OrderResponse> getOrder(@PathVariable Long orderId) {
        return ResponseEntity.ok(orderService.getOrderById(orderId));
    }

    @PutMapping("/orders/{orderId}/status")
    public ResponseEntity<OrderResponse> updateOrderStatus(@PathVariable Long orderId, @RequestParam String status) {
        return ResponseEntity.ok(orderService.updateOrderStatus(orderId, status));
    }

    // ---------- Products (incl. deactivated) ----------

    @GetMapping("/products")
    public ResponseEntity<Page<ProductResponse>> getAllProducts(
            @RequestParam(required = false) String keyword,
            @PageableDefault(size = 20, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(productService.getAllProductsForAdmin(keyword, pageable));
    }

    @PutMapping("/products/{id}/restore")
    public ResponseEntity<ProductResponse> restoreProduct(@PathVariable Long id) {
        return ResponseEntity.ok(productService.restoreProduct(id));
    }

    // ---------- Payments ----------

    @GetMapping("/payments")
    public ResponseEntity<List<PaymentResponse>> getAllPayments() {
        return ResponseEntity.ok(paymentService.getAllPayments());
    }

    // ---------- Categories (incl. inactive) ----------

    @GetMapping("/categories")
    public ResponseEntity<List<Category>> getAllCategories() {
        return ResponseEntity.ok(categoryService.getAllCategoriesForAdmin());
    }

    // ---------- Coupons ----------

    @GetMapping("/coupons")
    public ResponseEntity<List<Coupon>> getCoupons() {
        return ResponseEntity.ok(couponService.getAllCoupons());
    }

    @PostMapping("/coupons")
    public ResponseEntity<Coupon> createCoupon(@RequestBody Coupon coupon) {
        coupon.setId(null);
        coupon.setCode(coupon.getCode().trim().toUpperCase());
        return ResponseEntity.ok(couponService.createCoupon(coupon));
    }

    @PutMapping("/coupons/{id}")
    public ResponseEntity<Coupon> updateCoupon(@PathVariable Long id, @RequestBody Coupon coupon) {
        coupon.setCode(coupon.getCode().trim().toUpperCase());
        return ResponseEntity.ok(couponService.updateCoupon(id, coupon));
    }

    @DeleteMapping("/coupons/{id}")
    public ResponseEntity<ApiResponse> deleteCoupon(@PathVariable Long id) {
        return ResponseEntity.ok(couponService.deleteCoupon(id));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        return ResponseEntity.ok(dashboardService.getDashboardStats());
    }

    @GetMapping("/users")
    public ResponseEntity<Page<UserResponse>> getAllUsers(Pageable pageable) {
        return ResponseEntity.ok(dashboardService.getAllUsers(pageable));
    }

    @GetMapping("/users/{userId}")
    public ResponseEntity<UserResponse> getUserDetails(@PathVariable Long userId) {
        return ResponseEntity.ok(dashboardService.getUserDetails(userId));
    }

    @PutMapping("/users/{userId}/toggle-status")
    public ResponseEntity<ApiResponse> toggleUserStatus(@PathVariable Long userId) {
        return ResponseEntity.ok(dashboardService.toggleUserStatus(userId));
    }

    @PutMapping("/users/{userId}/role")
    public ResponseEntity<ApiResponse> updateUserRole(
            @PathVariable Long userId, 
            @RequestParam String role) {
        return ResponseEntity.ok(dashboardService.updateUserRole(userId, role));
    }

    @GetMapping("/revenue")
    public ResponseEntity<Map<String, BigDecimal>> getRevenueStats(
            @RequestParam(required = false) String period) {
        return ResponseEntity.ok(dashboardService.getRevenueStats(period));
    }

    @GetMapping("/top-products")
    public ResponseEntity<?> getTopSellingProducts() {
        return ResponseEntity.ok(dashboardService.getTopSellingProducts());
    }

    @GetMapping("/top-sellers")
    public ResponseEntity<?> getTopSellers() {
        return ResponseEntity.ok(dashboardService.getTopSellers());
    }

    @PostMapping("/send-notification")
    public ResponseEntity<ApiResponse> sendNotification(
            @RequestParam String message,
            @RequestParam(required = false) Long userId) {
        return ResponseEntity.ok(dashboardService.sendNotification(message, userId));
    }
}