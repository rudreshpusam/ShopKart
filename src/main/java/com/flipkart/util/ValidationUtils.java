package com.flipkart.util;

import java.util.regex.Pattern;

public class ValidationUtils {
    
    private static final Pattern EMAIL_PATTERN = 
        Pattern.compile(AppConstants.EMAIL_REGEX);
    
    private static final Pattern PHONE_PATTERN = 
        Pattern.compile(AppConstants.PHONE_REGEX);
    
    private static final Pattern PINCODE_PATTERN = 
        Pattern.compile(AppConstants.PINCODE_REGEX);
    
    private static final Pattern PASSWORD_PATTERN = 
        Pattern.compile(AppConstants.PASSWORD_REGEX);
    
    private static final Pattern GST_PATTERN = 
        Pattern.compile(AppConstants.GST_REGEX);
    
    private static final Pattern PAN_PATTERN = 
        Pattern.compile(AppConstants.PAN_REGEX);
    
    /**
     * Validates email format
     */
    public static boolean isValidEmail(String email) {
        return email != null && EMAIL_PATTERN.matcher(email).matches();
    }
    
    /**
     * Validates phone number (10 digits)
     */
    public static boolean isValidPhone(String phone) {
        return phone != null && PHONE_PATTERN.matcher(phone).matches();
    }
    
    /**
     * Validates pincode (6 digits)
     */
    public static boolean isValidPincode(String pincode) {
        return pincode != null && PINCODE_PATTERN.matcher(pincode).matches();
    }
    
    /**
     * Validates password strength
     * Must contain: at least 8 characters, 1 digit, 1 lowercase, 1 uppercase, 1 special character
     */
    public static boolean isStrongPassword(String password) {
        return password != null && PASSWORD_PATTERN.matcher(password).matches();
    }
    
    /**
     * Validates GST number format
     */
    public static boolean isValidGST(String gst) {
        return gst != null && GST_PATTERN.matcher(gst).matches();
    }
    
    /**
     * Validates PAN number format
     */
    public static boolean isValidPAN(String pan) {
        return pan != null && PAN_PATTERN.matcher(pan).matches();
    }
    
    /**
     * Validates if string is null or empty
     */
    public static boolean isNullOrEmpty(String str) {
        return str == null || str.trim().isEmpty();
    }
    
    /**
     * Validates if string is not null and not empty
     */
    public static boolean isNotNullOrEmpty(String str) {
        return !isNullOrEmpty(str);
    }
    
    /**
     * Validates string length is within range
     */
    public static boolean isValidLength(String str, int min, int max) {
        return str != null && str.length() >= min && str.length() <= max;
    }
    
    /**
     * Validates if value is within range
     */
    public static boolean isInRange(int value, int min, int max) {
        return value >= min && value <= max;
    }
    
    /**
     * Validates if value is within range
     */
    public static boolean isInRange(double value, double min, double max) {
        return value >= min && value <= max;
    }
    
    /**
     * Validates product rating (1-5)
     */
    public static boolean isValidRating(int rating) {
        return rating >= 1 && rating <= 5;
    }
    
    /**
     * Validates discount percentage (0-100)
     */
    public static boolean isValidDiscountPercent(int discountPercent) {
        return discountPercent >= 0 && discountPercent <= 100;
    }
    
    /**
     * Validates stock quantity
     */
    public static boolean isValidStockQuantity(int quantity) {
        return quantity >= 0;
    }
    
    /**
     * Validates order quantity
     */
    public static boolean isValidOrderQuantity(int quantity, int availableStock) {
        return quantity > 0 && quantity <= availableStock;
    }
    
    /**
     * Sanitizes input string to prevent XSS
     */
    public static String sanitizeString(String input) {
        if (input == null) {
            return null;
        }
        return input
            .replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
            .replace("\"", "&quot;")
            .replace("'", "&#x27;")
            .replace("/", "&#x2F;");
    }
    
    /**
     * Truncates string to specified length
     */
    public static String truncate(String str, int maxLength) {
        if (str == null) {
            return null;
        }
        return str.length() <= maxLength ? str : str.substring(0, maxLength);
    }
    
    /**
     * Validates file size
     */
    public static boolean isValidFileSize(long fileSize, long maxSize) {
        return fileSize > 0 && fileSize <= maxSize;
    }
    
    /**
     * Validates file extension
     */
    public static boolean isValidImageFile(String fileName) {
        if (fileName == null) {
            return false;
        }
        String extension = fileName.substring(fileName.lastIndexOf('.') + 1).toLowerCase();
        return extension.equals("jpg") || extension.equals("jpeg") || 
               extension.equals("png") || extension.equals("gif") || 
               extension.equals("webp");
    }
    
    /**
     * Calculates discount percentage
     */
    public static int calculateDiscountPercent(double originalPrice, double discountedPrice) {
        if (originalPrice <= 0 || discountedPrice < 0) {
            return 0;
        }
        double discount = ((originalPrice - discountedPrice) / originalPrice) * 100;
        return (int) Math.round(discount);
    }
    
    /**
     * Rounds to 2 decimal places
     */
    public static double roundToTwoDecimals(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
    
    /**
     * Generates slug from string
     */
    public static String generateSlug(String input) {
        if (input == null) {
            return null;
        }
        return input.toLowerCase()
            .replaceAll("[^a-z0-9\\s-]", "")
            .replaceAll("\\s+", "-")
            .replaceAll("-+", "-")
            .trim();
    }
}