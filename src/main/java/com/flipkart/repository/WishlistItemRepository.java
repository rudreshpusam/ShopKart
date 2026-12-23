package com.flipkart.repository;

import com.flipkart.model.WishlistItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface WishlistItemRepository extends JpaRepository<WishlistItem, Long> {
    
    @Query("SELECT wi FROM WishlistItem wi WHERE wi.wishlist.user.id = :userId AND wi.product.id = :productId")
    Optional<WishlistItem> findByUserIdAndProductId(@Param("userId") Long userId, 
                                                     @Param("productId") Long productId);
    
    void deleteByWishlistIdAndProductId(Long wishlistId, Long productId);
}