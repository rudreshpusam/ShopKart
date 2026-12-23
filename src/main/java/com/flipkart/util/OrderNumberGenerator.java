package com.flipkart.util;

import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Random;
import java.util.concurrent.atomic.AtomicInteger;

@Component
public class OrderNumberGenerator {
    
    private static final AtomicInteger counter = new AtomicInteger(new Random().nextInt(1000));
    private static final DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");
    
    /**
     * Generates a unique order number
     * Format: FK-YYYYMMDDHHMMSS-XXXX (e.g., FK-20240101120000-0001)
     */
    public String generateOrderNumber() {
        String timestamp = LocalDateTime.now().format(dateFormatter);
        int sequence = counter.incrementAndGet() % 10000;
        String sequenceStr = String.format("%04d", sequence);
        
        return AppConstants.ORDER_PREFIX + "-" + timestamp + "-" + sequenceStr;
    }
    
    /**
     * Generates a unique tracking number for shipments
     * Format: TRK-XXXXXXXXXXXX (e.g., TRK-A1B2C3D4E5F6)
     */
    public String generateTrackingNumber() {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        StringBuilder trackingNumber = new StringBuilder("TRK-");
        Random random = new Random();
        
        for (int i = 0; i < 12; i++) {
            trackingNumber.append(chars.charAt(random.nextInt(chars.length())));
        }
        
        return trackingNumber.toString();
    }
    
    /**
     * Generates a unique payment transaction ID
     * Format: PAY-YYYYMMDDHHMMSS-XXXX
     */
    public String generateTransactionId() {
        String timestamp = LocalDateTime.now().format(dateFormatter);
        int random = new Random().nextInt(10000);
        
        return "PAY-" + timestamp + "-" + String.format("%04d", random);
    }
    
    /**
     * Generates a unique invoice number
     * Format: INV-YYYYMMDD-XXXX (e.g., INV-20240101-0001)
     */
    public String generateInvoiceNumber() {
        String date = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        int sequence = counter.incrementAndGet() % 10000;
        
        return "INV-" + date + "-" + String.format("%04d", sequence);
    }
    
    /**
     * Generates a unique SKU for products
     * Format: SKU-XXXXXXXX (e.g., SKU-A1B2C3D4)
     */
    public String generateSKU(String category, String brand) {
        String catPrefix = category.substring(0, Math.min(category.length(), 3)).toUpperCase();
        String brandPrefix = brand.substring(0, Math.min(brand.length(), 3)).toUpperCase();
        int random = new Random().nextInt(10000);
        
        return "SKU-" + catPrefix + "-" + brandPrefix + "-" + String.format("%04d", random);
    }
    
    /**
     * Generates a unique coupon code
     * Format: FKXXXXXXXX (e.g., FKSALE2024)
     */
    public String generateCouponCode(String prefix) {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        StringBuilder code = new StringBuilder("FK");
        
        if (prefix != null && !prefix.isEmpty()) {
            code.append(prefix.toUpperCase());
        }
        
        Random random = new Random();
        int remainingLength = 10 - code.length();
        for (int i = 0; i < remainingLength; i++) {
            code.append(chars.charAt(random.nextInt(chars.length())));
        }
        
        return code.toString();
    }
    
    /**
     * Generates a unique return/refund request number
     * Format: RET-YYYYMMDDHHMMSS-XXXX
     */
    public String generateReturnNumber() {
        String timestamp = LocalDateTime.now().format(dateFormatter);
        int random = new Random().nextInt(10000);
        
        return "RET-" + timestamp + "-" + String.format("%04d", random);
    }
}