package com.flipkart.kafka;

import com.flipkart.model.ProcessedEvent;
import com.flipkart.repository.ProcessedEventRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Idempotency guard for Kafka consumers. {@link #claim} records (consumer, key) and returns
 * true the first time only; any later delivery of the same event returns false.
 * The database unique constraint decides the winner if two deliveries race.
 */
@Component
@RequiredArgsConstructor
public class ProcessedEventGuard {

    private final ProcessedEventRepository repository;

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public boolean claim(String consumer, String eventKey) {
        if (eventKey == null || eventKey.isBlank()) {
            return true; // nothing to de-duplicate on
        }
        if (repository.existsByConsumerAndEventKey(consumer, eventKey)) {
            return false;
        }
        try {
            repository.saveAndFlush(new ProcessedEvent(consumer, eventKey));
            return true;
        } catch (DataIntegrityViolationException duplicate) {
            return false;
        }
    }
}
