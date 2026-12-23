package com.flipkart.util;

import java.math.BigDecimal;

public class AppConstants {
    
    // Pagination defaults
    public static final String DEFAULT_PAGE_NUMBER = "0";
    public static final String DEFAULT_PAGE_SIZE = "10";
    public static final String DEFAULT_SORT_BY = "id";
    public static final String DEFAULT_SORT_DIRECTION = "asc";
    public static final int MAX_PAGE_SIZE = 50;
    
    // Order constants
    public static final String ORDER_PREFIX = "FK";
    public static final double TAX_RATE = 0.18;
    public static final BigDecimal FREE_SHIPPING_THRESHOLD = new BigDecimal("500");
    public static final BigDecimal STANDARD_SHIPPING_CHARGE = new BigDecimal("40");
    public static final BigDecimal EXPRESS_SHIPPING_CHARGE = new BigDecimal("100");
    
    // Product constants
    public static final String PRODUCT_IMAGES_DIR = "uploads/products/";
    public static final long MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    public static final String[] ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/gif", "image/webp"};
    public static final int MIN_STOCK_THRESHOLD = 5;
    
    // User roles
    public static final String ROLE_CUSTOMER = "ROLE_CUSTOMER";
    public static final String ROLE_SELLER = "ROLE_SELLER";
    public static final String ROLE_ADMIN = "ROLE_ADMIN";
    
    // JWT constants
    public static final String TOKEN_PREFIX = "Bearer ";
    public static final String HEADER_STRING = "Authorization";
    public static final long TOKEN_EXPIRATION_MS = 86400000; // 24 hours
    public static final long REFRESH_TOKEN_EXPIRATION_MS = 604800000; // 7 days
    
    // Payment constants
    public static final String CURRENCY = "INR";
    public static final String PAYMENT_STATUS_PENDING = "PENDING";
    public static final String PAYMENT_STATUS_COMPLETED = "COMPLETED";
    public static final String PAYMENT_STATUS_FAILED = "FAILED";
    public static final String PAYMENT_STATUS_REFUNDED = "REFUNDED";
    
    // Order status
    public static final String ORDER_STATUS_PENDING = "PENDING";
    public static final String ORDER_STATUS_CONFIRMED = "CONFIRMED";
    public static final String ORDER_STATUS_PROCESSING = "PROCESSING";
    public static final String ORDER_STATUS_SHIPPED = "SHIPPED";
    public static final String ORDER_STATUS_DELIVERED = "DELIVERED";
    public static final String ORDER_STATUS_CANCELLED = "CANCELLED";
    public static final String ORDER_STATUS_RETURNED = "RETURNED";
    
    // Cache constants
    public static final String CACHE_PRODUCTS = "products";
    public static final String CACHE_CATEGORIES = "categories";
    public static final String CACHE_USERS = "users";
    public static final long CACHE_TTL_MINUTES = 30;
    
    // Email constants
    public static final String EMAIL_FROM = "noreply@flipkartclone.com";
    public static final String EMAIL_SUBJECT_WELCOME = "Welcome to Flipkart Clone!";
    public static final String EMAIL_SUBJECT_ORDER_CONFIRMATION = "Order Confirmation";
    public static final String EMAIL_SUBJECT_PASSWORD_RESET = "Password Reset Request";
    
    // API endpoints
    public static final String API_BASE_URL = "/api";
    public static final String AUTH_BASE_URL = "/api/auth";
    public static final String PRODUCTS_BASE_URL = "/api/products";
    public static final String ORDERS_BASE_URL = "/api/orders";
    public static final String CART_BASE_URL = "/api/cart";
    public static final String USERS_BASE_URL = "/api/users";
    public static final String ADMIN_BASE_URL = "/api/admin";
    
    // Messages
    public static final String SUCCESS = "Success";
    public static final String ERROR = "Error";
    public static final String RESOURCE_NOT_FOUND = "Resource not found";
    public static final String UNAUTHORIZED = "Unauthorized access";
    public static final String FORBIDDEN = "Access denied";
    public static final String VALIDATION_FAILED = "Validation failed";
    public static final String INTERNAL_SERVER_ERROR = "Internal server error";
    
    // Regex patterns
    public static final String EMAIL_REGEX = "^[A-Za-z0-9+_.-]+@(.+)$";
    public static final String PHONE_REGEX = "^[0-9]{10}$";
    public static final String PINCODE_REGEX = "^[0-9]{6}$";
    public static final String PASSWORD_REGEX = "^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%^&+=])(?=\\S+$).{8,}$";
    public static final String GST_REGEX = "^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$";
    public static final String PAN_REGEX = "^[A-Z]{5}[0-9]{4}[A-Z]{1}$";
}