package com.flipkart.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardResponse {
    private Long totalUsers;
    private Long totalOrders;
    private Long totalProducts;
    private Long totalSellers;
    private BigDecimal totalRevenue;
    private Long pendingOrders;
    private Long deliveredOrders;
    private Long cancelledOrders;
    private Map<String, Long> ordersByStatus;
    private Map<String, BigDecimal> revenueByMonth;
    private Map<String, Long> usersByMonth;
    private Map<String, Long> ordersByCategory;
}