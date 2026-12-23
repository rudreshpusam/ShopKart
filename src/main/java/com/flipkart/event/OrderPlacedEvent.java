package com.flipkart.event;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Published to the "order-placed" Kafka topic after an order is committed.
 */
public record OrderPlacedEvent(
        Long orderId,
        String orderNumber,
        Long userId,
        String userEmail,
        BigDecimal totalAmount,
        List<Item> items,
        LocalDateTime placedAt
) {

    public record Item(Long productId, Integer quantity) {
    }
}
