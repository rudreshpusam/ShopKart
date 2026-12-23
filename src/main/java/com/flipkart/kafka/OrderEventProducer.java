package com.flipkart.kafka;

import com.flipkart.event.OrderPlacedEvent;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.util.concurrent.CompletableFuture;

@Component
@RequiredArgsConstructor
public class OrderEventProducer {

    private static final Logger logger = LoggerFactory.getLogger(OrderEventProducer.class);

    private final KafkaTemplate<String, OrderPlacedEvent> kafkaTemplate;

    /**
     * Sends the event once the surrounding DB transaction commits, so consumers never
     * see an order that was rolled back. Without an active transaction it sends right away.
     */
    public void publishAfterCommit(OrderPlacedEvent event) {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    // Off the request thread: KafkaTemplate.send can block up to max.block.ms
                    // when the broker is unreachable, and the HTTP response should not wait for that.
                    CompletableFuture.runAsync(() -> publish(event));
                }
            });
        } else {
            CompletableFuture.runAsync(() -> publish(event));
        }
    }

    public void publish(OrderPlacedEvent event) {
        try {
            kafkaTemplate.send(KafkaTopicConfig.ORDER_PLACED_TOPIC, event.orderNumber(), event)
                    .whenComplete((result, ex) -> {
                        if (ex == null) {
                            logger.info("Published OrderPlacedEvent {} to {}-{} @ offset {}",
                                    event.orderNumber(),
                                    result.getRecordMetadata().topic(),
                                    result.getRecordMetadata().partition(),
                                    result.getRecordMetadata().offset());
                        } else {
                            logger.error("Failed to publish OrderPlacedEvent {}", event.orderNumber(), ex);
                        }
                    });
        } catch (Exception ex) {
            // e.g. broker unreachable and metadata fetch timed out; never break order placement
            logger.error("Failed to publish OrderPlacedEvent {}", event.orderNumber(), ex);
        }
    }
}
