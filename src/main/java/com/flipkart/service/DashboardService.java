package com.flipkart.service;

import com.flipkart.dto.response.ApiResponse;
import com.flipkart.dto.response.UserResponse;
import com.flipkart.exception.BadRequestException;
import com.flipkart.exception.ResourceNotFoundException;
import com.flipkart.model.OrderStatus;
import com.flipkart.model.Role;
import com.flipkart.model.User;
import com.flipkart.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardService {

    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final PaymentRepository paymentRepository;
    private final OrderItemRepository orderItemRepository;
    private final RoleRepository roleRepository;
    private final CategoryRepository categoryRepository;
    private final EmailService emailService;

    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("totalOrders", orderRepository.count());
        stats.put("totalProducts", productRepository.count());
        stats.put("activeProducts", productRepository.countAvailableProducts());
        stats.put("totalCategories", categoryRepository.count());
        stats.put("pendingOrders", orderRepository.countByStatus(OrderStatus.PENDING)
                + orderRepository.countByStatus(OrderStatus.CONFIRMED)
                + orderRepository.countByStatus(OrderStatus.PROCESSING));
        stats.put("deliveredOrders", orderRepository.countByStatus(OrderStatus.DELIVERED));
        stats.put("cancelledOrders", orderRepository.countByStatus(OrderStatus.CANCELLED));
        stats.put("lowStockProducts", productRepository.findLowStockProducts(5).size());

        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (OrderStatus s : OrderStatus.values()) {
            byStatus.put(s.name(), orderRepository.countByStatus(s));
        }
        stats.put("ordersByStatus", byStatus);

        LocalDateTime startOfMonth = LocalDateTime.now().withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
        BigDecimal monthlyRevenue = paymentRepository.calculateRevenueBetweenDates(startOfMonth, LocalDateTime.now());
        stats.put("monthlyRevenue", monthlyRevenue != null ? monthlyRevenue : BigDecimal.ZERO);
        BigDecimal totalRevenue = paymentRepository.calculateRevenueBetweenDates(LocalDateTime.of(2000, 1, 1, 0, 0), LocalDateTime.now());
        stats.put("totalRevenue", totalRevenue != null ? totalRevenue : BigDecimal.ZERO);
        return stats;
    }

    public Page<UserResponse> getAllUsers(Pageable pageable) {
        return userRepository.findAll(pageable).map(this::toUserResponse);
    }

    public UserResponse getUserDetails(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return toUserResponse(user);
    }

    @Transactional
    public ApiResponse toggleUserStatus(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setEnabled(!user.isEnabled());
        userRepository.save(user);
        return new ApiResponse(true, "User " + (user.isEnabled() ? "enabled" : "disabled"));
    }

    /** Role is CUSTOMER, SELLER or ADMIN (with or without the ROLE_ prefix). Customers and sellers also keep CUSTOMER; an admin gets ADMIN only. */
    @Transactional
    public ApiResponse updateUserRole(Long userId, String role) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        String name = role.trim().toUpperCase();
        if (!name.startsWith("ROLE_")) name = "ROLE_" + name;
        Role.RoleType type;
        try {
            type = Role.RoleType.valueOf(name);
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Unknown role: " + role);
        }
        Role target = roleRepository.findByName(type)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found"));
        Role customer = roleRepository.findByName(Role.RoleType.ROLE_CUSTOMER)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found"));
        user.getRoles().clear();
        if (type != Role.RoleType.ROLE_ADMIN) {
            user.getRoles().add(customer); // customers and sellers can shop; admins only administer
        }
        user.getRoles().add(target);
        userRepository.save(user);
        return new ApiResponse(true, "Role updated to " + type.name().substring(5));
    }

    public Map<String, BigDecimal> getRevenueStats(String period) {
        LocalDateTime startDate;
        LocalDateTime endDate = LocalDateTime.now();
        switch (period != null ? period : "monthly") {
            case "weekly":
                startDate = endDate.minusWeeks(1);
                break;
            case "yearly":
                startDate = endDate.minusYears(1);
                break;
            default:
                startDate = endDate.minusMonths(1);
        }
        BigDecimal revenue = paymentRepository.calculateRevenueBetweenDates(startDate, endDate);
        Map<String, BigDecimal> stats = new HashMap<>();
        stats.put("revenue", revenue != null ? revenue : BigDecimal.ZERO);
        stats.put("startDate", BigDecimal.valueOf(startDate.toEpochSecond(java.time.ZoneOffset.UTC)));
        stats.put("endDate", BigDecimal.valueOf(endDate.toEpochSecond(java.time.ZoneOffset.UTC)));
        return stats;
    }

    public List<Map<String, Object>> getTopSellingProducts() {
        return orderItemRepository.topSellingProductStats(PageRequest.of(0, 10)).stream().map(row -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("productId", row[0]);
            m.put("productName", row[1]);
            m.put("imageUrl", row[2]);
            m.put("totalSold", row[3]);
            m.put("revenue", row[4]);
            return m;
        }).collect(Collectors.toList());
    }

    public List<Map<String, Object>> getTopSellers() {
        return orderItemRepository.topSellerStats(PageRequest.of(0, 10)).stream().map(row -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("sellerId", row[0]);
            m.put("sellerName", row[1] + " " + row[2]);
            m.put("totalOrders", row[3]);
            m.put("revenue", row[4]);
            return m;
        }).collect(Collectors.toList());
    }

    /** Emails one user, or every active user when userId is null. Sending is asynchronous. */
    public ApiResponse sendNotification(String message, Long userId) {
        if (message == null || message.isBlank()) {
            throw new BadRequestException("Message cannot be empty");
        }
        List<User> recipients = userId != null
                ? List.of(userRepository.findById(userId).orElseThrow(() -> new ResourceNotFoundException("User not found")))
                : userRepository.findAll().stream().filter(User::isEnabled).collect(Collectors.toList());
        for (User u : recipients) {
            emailService.sendSimpleEmail(u.getEmail(), "A message from Flipkart Clone", message);
        }
        return new ApiResponse(true, "Notification queued for " + recipients.size() + " user(s)");
    }

    private UserResponse toUserResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .roles(user.getRoles().stream()
                        .map(role -> role.getName().name())
                        .collect(Collectors.toSet()))
                .enabled(user.isEnabled())
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .build();
    }
}
