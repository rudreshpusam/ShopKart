package com.flipkart.repository;

import com.flipkart.model.UserCoupon;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface UserCouponRepository extends JpaRepository<UserCoupon, Long> {
    
    List<UserCoupon> findByUserId(Long userId);
    
    List<UserCoupon> findByUserIdAndIsUsedFalse(Long userId);
    
    @Query("SELECT uc FROM UserCoupon uc WHERE uc.user.id = :userId AND uc.coupon.id = :couponId")
    java.util.Optional<UserCoupon> findByUserIdAndCouponId(@Param("userId") Long userId, 
                                                            @Param("couponId") Long couponId);
    
    Boolean existsByUserIdAndCouponId(Long userId, Long couponId);
}