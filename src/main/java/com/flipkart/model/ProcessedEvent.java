package com.flipkart.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Remembers which Kafka events each consumer has already handled, so a re-delivered
 * message (consumer restart, rebalance, retry) is not processed twice.
 * The unique key (consumer, event_key) is what makes the check race-free.
 */
@Entity
@Table(name = "processed_events",
       uniqueConstraints = @UniqueConstraint(name = "uk_processed_event", columnNames = {"consumer", "event_key"}))
@Data
@NoArgsConstructor
public class ProcessedEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** The consumer group that handled the event, e.g. "order-email-group". */
    @Column(nullable = false, length = 100)
    private String consumer;

    /** The event's business key, e.g. the order number. */
    @Column(name = "event_key", nullable = false, length = 100)
    private String eventKey;

    @Column(name = "processed_at", nullable = false)
    private LocalDateTime processedAt;

    public ProcessedEvent(String consumer, String eventKey) {
        this.consumer = consumer;
        this.eventKey = eventKey;
        this.processedAt = LocalDateTime.now();
    }
}
