package com.flipkart.repository;

import com.flipkart.model.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.math.BigDecimal;
import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    
    Page<Product> findByAvailableTrue(Pageable pageable);

    /**
     * Atomically takes {@code qty} units if (and only if) that many are in stock.
     * Returns 1 on success, 0 when there is not enough stock. Safe under concurrent orders.
     */
    @Modifying(flushAutomatically = true)
    @Query("UPDATE Product p SET p.stockQuantity = p.stockQuantity - :qty WHERE p.id = :id AND p.stockQuantity >= :qty")
    int decrementStock(@Param("id") Long id, @Param("qty") int qty);

    /** Atomically puts {@code qty} units back (cancel / return). */
    @Modifying(flushAutomatically = true)
    @Query("UPDATE Product p SET p.stockQuantity = p.stockQuantity + :qty WHERE p.id = :id")
    int incrementStock(@Param("id") Long id, @Param("qty") int qty);

    Page<Product> findByNameContainingIgnoreCase(String name, Pageable pageable);
    
    List<Product> findByCategoryId(Long categoryId);
    
    List<Product> findBySellerId(Long sellerId);
    
    @Query("SELECT p FROM Product p WHERE p.available = true AND (" +
           "LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(p.description) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(p.brand) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    List<Product> searchProducts(@Param("keyword") String keyword);
    
    @Query("SELECT p FROM Product p LEFT JOIN p.category c LEFT JOIN c.parentCategory pc " +
           "WHERE p.available = true AND " +
           "(:minPrice IS NULL OR COALESCE(p.discountedPrice, p.price) >= :minPrice) AND " +
           "(:maxPrice IS NULL OR COALESCE(p.discountedPrice, p.price) <= :maxPrice) AND " +
           "(:brand IS NULL OR LOWER(p.brand) = LOWER(:brand)) AND " +
           "(:minRating IS NULL OR p.averageRating >= :minRating) AND " +
           "(:categoryId IS NULL OR c.id = :categoryId OR pc.id = :categoryId) AND " +
           "(:keyword IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "  OR LOWER(p.brand) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "  OR LOWER(c.name) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "  OR LOWER(pc.name) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    List<Product> filterProducts(@Param("minPrice") BigDecimal minPrice,
                                @Param("maxPrice") BigDecimal maxPrice,
                                @Param("brand") String brand,
                                @Param("minRating") Double minRating,
                                @Param("categoryId") Long categoryId,
                                @Param("keyword") String keyword);

    @Query("SELECT DISTINCT p.brand FROM Product p WHERE p.available = true AND p.brand IS NOT NULL ORDER BY p.brand")
    List<String> findAllBrands();

    @Query("SELECT p FROM Product p LEFT JOIN p.category c LEFT JOIN c.parentCategory pc " +
           "WHERE p.available = true AND (c.id = :categoryId OR pc.id = :categoryId)")
    List<Product> findAvailableByCategoryTree(@Param("categoryId") Long categoryId);
    
    @Query("SELECT p FROM Product p WHERE p.discountPercent >= :minDiscount AND p.available = true")
    List<Product> findDeals(@Param("minDiscount") Integer minDiscount);
    
    @Query("SELECT p FROM Product p WHERE p.available = true ORDER BY p.averageRating DESC")
    List<Product> findTopRatedProducts(Pageable pageable);
    
    @Query("SELECT p FROM Product p WHERE p.available = true ORDER BY p.createdAt DESC")
    List<Product> findNewArrivals(Pageable pageable);
    
    List<Product> findByBrand(String brand);
    
    @Query("SELECT p FROM Product p WHERE p.stockQuantity < :threshold")
    List<Product> findLowStockProducts(@Param("threshold") Integer threshold);
    
    @Query("SELECT COUNT(p) FROM Product p WHERE p.available = true")
    Long countAvailableProducts();
}