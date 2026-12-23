package com.flipkart.kafka;

import com.flipkart.event.OrderPlacedEvent;
import com.flipkart.service.EmailService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class OrderEmailConsumer {

    private static final Logger logger = LoggerFactory.getLogger(OrderEmailConsumer.class);

    static final String GROUP = "order-email-group";

    private final EmailService emailService;
    private final ProcessedEventGuard guard;

    @KafkaListener(topics = KafkaTopicConfig.ORDER_PLACED_TOPIC, groupId = GROUP)
    public void onOrderPlaced(OrderPlacedEvent event) {
        logger.info("[email] Received OrderPlacedEvent {} for {}", event.orderNumber(), event.userEmail());
        if (event.userEmail() == null || event.userEmail().isBlank()) {
            logger.warn("[email] No email on order {}, skipping confirmation", event.orderNumber());
            return;
        }
        // Kafka delivers at-least-once: only the first delivery of an order sends the email
        if (!guard.claim(GROUP, event.orderNumber())) {
            logger.info("[email] Order {} already handled, skipping duplicate delivery", event.orderNumber());
            return;
        }
        emailService.sendOrderConfirmation(event.userEmail(), event.orderNumber());
    }
}
