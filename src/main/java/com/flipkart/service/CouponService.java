package com.flipkart.service;

import com.flipkart.dto.response.ApiResponse;
import com.flipkart.exception.BadRequestException;
import com.flipkart.exception.ResourceNotFoundException;
import com.flipkart.model.Coupon;
import com.flipkart.model.User;
import com.flipkart.model.UserCoupon;
import com.flipkart.repository.CouponRepository;
import com.flipkart.repository.UserCouponRepository;
import com.flipkart.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CouponService {

    private final CouponRepository couponRepository;
    private final UserCouponRepository userCouponRepository;
    private final UserRepository userRepository;

    public List<Coupon> getAllActiveCoupons() {
        return couponRepository.findActiveCoupons(LocalDateTime.now());
    }

    public Coupon getCouponByCode(String code) {
        return couponRepository.findByCode(code)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon not found"));
    }

    @Transactional
    public Coupon createCoupon(Coupon coupon) {
        if (couponRepository.existsByCode(coupon.getCode())) {
            throw new BadRequestException("Coupon code already exists");
        }
        return couponRepository.save(coupon);
    }

    @Transactional
    public Coupon updateCoupon(Long id, Coupon couponRequest) {
        Coupon coupon = couponRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon not found"));
        
        coupon.setCode(couponRequest.getCode());
        coupon.setDiscountType(couponRequest.getDiscountType());
        coupon.setDiscountValue(couponRequest.getDiscountValue());
        coupon.setMinOrderAmount(couponRequest.getMinOrderAmount());
        coupon.setMaxDiscountAmount(couponRequest.getMaxDiscountAmount());
        coupon.setStartDate(couponRequest.getStartDate());
        coupon.setEndDate(couponRequest.getEndDate());
        coupon.setUsageLimit(couponRequest.getUsageLimit());
        coupon.setIsActive(couponRequest.getIsActive());
        coupon.setDescription(couponRequest.getDescription());
        
        return couponRepository.save(coupon);
    }

    @Transactional
    public ApiResponse deleteCoupon(Long id) {
        Coupon coupon = couponRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon not found"));
        coupon.setIsActive(false);
        couponRepository.save(coupon);
        return new ApiResponse(true, "Coupon deactivated successfully");
    }

    public BigDecimal calculateDiscount(Coupon coupon, BigDecimal orderAmount) {
        if (coupon.getMinOrderAmount() != null && 
            orderAmount.compareTo(coupon.getMinOrderAmount()) < 0) {
            throw new BadRequestException("Minimum order amount not met");
        }

        BigDecimal discount = BigDecimal.ZERO;
        
        switch (coupon.getDiscountType()) {
            case PERCENTAGE:
                discount = orderAmount.multiply(coupon.getDiscountValue())
                        .divide(BigDecimal.valueOf(100), 2, java.math.RoundingMode.HALF_UP);
                if (coupon.getMaxDiscountAmount() != null && 
                    discount.compareTo(coupon.getMaxDiscountAmount()) > 0) {
                    discount = coupon.getMaxDiscountAmount();
                }
                break;
            case FLAT:
                discount = coupon.getDiscountValue();
                break;
            case FREE_SHIPPING:
                discount = BigDecimal.valueOf(40); // Standard shipping charge
                break;
        }
        
        return discount;
    }

    public boolean validateCoupon(String code, BigDecimal orderAmount) {
        Coupon coupon = couponRepository.findValidCoupon(code, LocalDateTime.now())
                .orElseThrow(() -> new BadRequestException("Invalid or expired coupon"));
        
        if (coupon.getMinOrderAmount() != null && 
            orderAmount.compareTo(coupon.getMinOrderAmount()) < 0) {
            throw new BadRequestException("Minimum order amount of " + 
                coupon.getMinOrderAmount() + " required");
        }
        
        return true;
    }

    public List<Coupon> getAllCoupons() {
        return couponRepository.findAll();
    }

    /** Validates the code against the amount and returns the discount (never more than the amount). */
    public BigDecimal discountFor(String code, BigDecimal orderAmount) {
        Coupon coupon = couponRepository.findValidCoupon(code, LocalDateTime.now())
                .orElseThrow(() -> new BadRequestException("Invalid or expired coupon"));
        if (coupon.getMinOrderAmount() != null && orderAmount.compareTo(coupon.getMinOrderAmount()) < 0) {
            throw new BadRequestException("Minimum order amount of \u20b9" + coupon.getMinOrderAmount() + " required for this coupon");
        }
        if (coupon.getDiscountType() == com.flipkart.model.CouponType.BUY_ONE_GET_ONE) {
            throw new BadRequestException("This coupon cannot be applied to the cart");
        }
        return calculateDiscount(coupon, orderAmount).min(orderAmount);
    }

    @Transactional
    public void markUsed(String code) {
        couponRepository.findByCode(code).ifPresent(c -> {
            c.setUsedCount((c.getUsedCount() == null ? 0 : c.getUsedCount()) + 1);
            couponRepository.save(c);
        });
    }
}
