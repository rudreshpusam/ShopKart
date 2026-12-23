package com.flipkart.repository;

import com.flipkart.model.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    
    List<OrderItem> findByOrderId(Long orderId);
    
    @Query("SELECT oi FROM OrderItem oi WHERE oi.product.seller.id = :sellerId")
    List<OrderItem> findBySellerId(@Param("sellerId") Long sellerId);
    
    @Query("SELECT oi.product.id, SUM(oi.quantity) as totalSold FROM OrderItem oi " +
           "GROUP BY oi.product.id ORDER BY totalSold DESC")
    List<Object[]> findTopSellingProducts();

    @Query("SELECT COUNT(oi) > 0 FROM OrderItem oi WHERE oi.order.user.id = :userId " +
           "AND oi.product.id = :productId AND oi.order.status = com.flipkart.model.OrderStatus.DELIVERED")
    boolean hasUserReceivedProduct(@Param("userId") Long userId, @Param("productId") Long productId);

    @Query("SELECT p.id, p.name, p.imageUrl, SUM(oi.quantity), SUM(oi.totalPrice) FROM OrderItem oi JOIN oi.product p " +
           "JOIN oi.order o WHERE o.status NOT IN (com.flipkart.model.OrderStatus.CANCELLED, " +
           "com.flipkart.model.OrderStatus.RETURNED, com.flipkart.model.OrderStatus.FAILED) " +
           "GROUP BY p.id, p.name, p.imageUrl ORDER BY SUM(oi.quantity) DESC")
    List<Object[]> topSellingProductStats(org.springframework.data.domain.Pageable pageable);

    @Query("SELECT s.id, s.firstName, s.lastName, COUNT(DISTINCT o.id), SUM(oi.totalPrice) FROM OrderItem oi " +
           "JOIN oi.product p JOIN p.seller s JOIN oi.order o WHERE o.status NOT IN " +
           "(com.flipkart.model.OrderStatus.CANCELLED, com.flipkart.model.OrderStatus.RETURNED, " +
           "com.flipkart.model.OrderStatus.FAILED) GROUP BY s.id, s.firstName, s.lastName ORDER BY SUM(oi.totalPrice) DESC")
    List<Object[]> topSellerStats(org.springframework.data.domain.Pageable pageable);
}