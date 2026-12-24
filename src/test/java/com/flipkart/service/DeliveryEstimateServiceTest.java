package com.flipkart.service;

import com.flipkart.model.Order;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;

class DeliveryEstimateServiceTest {

    private final DeliveryEstimateService service = new DeliveryEstimateService(5, 2, 12);
    private final LocalDateTime morning = LocalDateTime.of(2026, 12, 30, 11, 59);

    @Test
    void addsTheDaysOfEachOption() {
        assertThat(service.estimate("STANDARD", morning)).isEqualTo(LocalDate.of(2027, 1, 4));
        assertThat(service.estimate("express", morning)).isEqualTo(LocalDate.of(2027, 1, 1));
        assertThat(service.estimate(null, morning)).isEqualTo(LocalDate.of(2027, 1, 4));
    }

    @Test
    void sameDayMovesToTomorrowFromTheCutoff() {
        assertThat(service.estimate("SAME_DAY", morning)).isEqualTo(LocalDate.of(2026, 12, 30));
        assertThat(service.estimate("SAME_DAY", morning.withHour(12).withMinute(0))).isEqualTo(LocalDate.of(2026, 12, 31));
    }

    @Test
    void olderOrdersAreWorkedOutFromTheirShippingCharge() {
        Order order = new Order();
        order.setOrderDate(morning);
        order.setShippingCharge(new BigDecimal("40"));
        assertThat(service.expectedDate(order)).isEqualTo(LocalDate.of(2027, 1, 4));
        order.setShippingCharge(new BigDecimal("139"));
        assertThat(service.expectedDate(order)).isEqualTo(LocalDate.of(2027, 1, 1));
        order.setShippingCharge(new BigDecimal("199"));
        assertThat(service.expectedDate(order)).isEqualTo(LocalDate.of(2026, 12, 30));

        order.setExpectedDeliveryDate(LocalDate.of(2027, 2, 2)); // a stored date always wins
        assertThat(service.expectedDate(order)).isEqualTo(LocalDate.of(2027, 2, 2));
    }
}
