package com.flipkart.controller;

import com.flipkart.service.DeliveryEstimateService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class DeliveryController {

    private final DeliveryEstimateService deliveryEstimateService;

    /** Expected delivery date per option for an order placed now, e.g. {"STANDARD": "2026-12-29", ...}. */
    @GetMapping("/delivery-estimates")
    public Map<String, LocalDate> getDeliveryEstimates() {
        return deliveryEstimateService.estimates(LocalDateTime.now());
    }
}
