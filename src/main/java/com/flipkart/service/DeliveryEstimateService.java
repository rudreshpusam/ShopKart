package com.flipkart.service;

import com.flipkart.model.Order;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * The one place that decides when an order is expected to arrive.
 * The numbers are the app.delivery.* settings in application.properties.
 */
@Service
public class DeliveryEstimateService {

    private final int standardDays;
    private final int expressDays;
    private final LocalTime sameDayCutoff;

    public DeliveryEstimateService(@Value("${app.delivery.standard-days:5}") int standardDays,
                                   @Value("${app.delivery.express-days:2}") int expressDays,
                                   @Value("${app.delivery.same-day-cutoff-hour:12}") int sameDayCutoffHour) {
        this.standardDays = standardDays;
        this.expressDays = expressDays;
        this.sameDayCutoff = LocalTime.of(sameDayCutoffHour, 0);
    }

    /** Expected date for an order placed at {@code orderedAt}; an unknown or missing option counts as STANDARD. */
    public LocalDate estimate(String deliveryPreference, LocalDateTime orderedAt) {
        LocalDate day = orderedAt.toLocalDate();
        String option = deliveryPreference == null ? "" : deliveryPreference.trim().toUpperCase();
        return switch (option) {
            case "EXPRESS" -> day.plusDays(expressDays);
            case "SAME_DAY" -> orderedAt.toLocalTime().isBefore(sameDayCutoff) ? day : day.plusDays(1);
            default -> day.plusDays(standardDays);
        };
    }

    /** Expected date per delivery option if the order were placed at {@code orderedAt}. */
    public Map<String, LocalDate> estimates(LocalDateTime orderedAt) {
        Map<String, LocalDate> dates = new LinkedHashMap<>();
        for (String option : new String[]{"STANDARD", "EXPRESS", "SAME_DAY"}) {
            dates.put(option, estimate(option, orderedAt));
        }
        return dates;
    }

    /**
     * The date stored when the order was placed. Orders from before that existed get one worked out from
     * their order date and delivery option, which was not saved but can be told from the shipping charge.
     */
    public LocalDate expectedDate(Order order) {
        if (order.getExpectedDeliveryDate() != null) return order.getExpectedDeliveryDate();
        if (order.getOrderDate() == null) return null;
        BigDecimal charge = order.getShippingCharge() == null ? BigDecimal.ZERO : order.getShippingCharge();
        String option = charge.compareTo(OrderService.SAME_DAY_EXTRA) >= 0 ? "SAME_DAY"
                : charge.compareTo(OrderService.EXPRESS_EXTRA) >= 0 ? "EXPRESS" : "STANDARD";
        return estimate(option, order.getOrderDate());
    }
}
