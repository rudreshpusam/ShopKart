package com.flipkart.kafka;

import com.flipkart.event.OrderPlacedEvent;
import com.flipkart.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

/**
 * Stock is reserved synchronously inside OrderService.createOrder (so an order can never
 * oversell). This consumer reacts to the committed order: it logs the movement and raises
 * low-stock warnings, which is where restock alerts / analytics can hook in.
 */
@Component
@RequiredArgsConstructor
public class InventoryConsumer {

    private static final Logger logger = LoggerFactory.getLogger(InventoryConsumer.class);
    private static final int LOW_STOCK_THRESHOLD = 5;

    static final String GROUP = "inventory-group";

    private final ProductRepository productRepository;
    private final ProcessedEventGuard guard;

    @KafkaListener(topics = KafkaTopicConfig.ORDER_PLACED_TOPIC, groupId = GROUP)
    public void onOrderPlaced(OrderPlacedEvent event) {
        if (event.items() == null) {
            return;
        }
        // This consumer never changes stock (OrderService does, once, in the order's own
        // transaction). The guard just stops duplicate log lines / low-stock alerts.
        if (!guard.claim(GROUP, event.orderNumber())) {
            logger.info("[inventory] Order {} already handled, skipping duplicate delivery", event.orderNumber());
            return;
        }
        logger.info("[inventory] Order {} reserved {} line(s)", event.orderNumber(), event.items().size());
        for (OrderPlacedEvent.Item item : event.items()) {
            if (item.productId() == null) {
                continue;
            }
            productRepository.findById(item.productId()).ifPresent(product -> {
                logger.info("[inventory] Product {} '{}' -{} -> {} left",
                        product.getId(), product.getName(), item.quantity(), product.getStockQuantity());
                if (product.getStockQuantity() <= LOW_STOCK_THRESHOLD) {
                    logger.warn("[inventory] LOW STOCK: product {} '{}' has only {} unit(s) left",
                            product.getId(), product.getName(), product.getStockQuantity());
                }
            });
        }
    }
}
