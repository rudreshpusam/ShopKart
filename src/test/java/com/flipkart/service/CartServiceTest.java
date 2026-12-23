package com.flipkart.service;

import com.flipkart.config.TestConfig;
import com.flipkart.dto.request.CartItemRequest;
import com.flipkart.exception.BadRequestException;
import com.flipkart.model.Cart;
import com.flipkart.model.Product;
import com.flipkart.model.Role;
import com.flipkart.model.User;
import com.flipkart.repository.CartRepository;
import com.flipkart.repository.ProductRepository;
import com.flipkart.repository.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CartServiceTest {

    @Mock private CartRepository cartRepository;
    @Mock private ProductRepository productRepository;
    @Mock private UserRepository userRepository;
    @Mock private CouponService couponService;

    @InjectMocks private CartService cartService;

    private User user;
    private Cart cart;
    private Product phone;

    @BeforeEach
    void setUp() {
        user = TestConfig.user(7L, "shopper@example.test", Role.RoleType.ROLE_CUSTOMER);
        TestConfig.loginAs(user);
        cart = new Cart();
        cart.setId(1L);
        cart.setUser(user);
        cart.setCartItems(new ArrayList<>());
        phone = new Product();
        phone.setId(10L);
        phone.setName("Phone");
        phone.setPrice(new BigDecimal("1000"));
        phone.setDiscountedPrice(new BigDecimal("800"));
        phone.setStockQuantity(5);
        phone.setAvailable(true);

        when(userRepository.findById(7L)).thenReturn(Optional.of(user));
        when(cartRepository.findByUserId(7L)).thenReturn(Optional.of(cart));
    }

    @AfterEach
    void tearDown() {
        TestConfig.logout();
    }

    private CartItemRequest add(int qty) {
        CartItemRequest r = new CartItemRequest();
        r.setProductId(10L);
        r.setQuantity(qty);
        return r;
    }

    @Test
    void addToCartUsesDiscountedPriceAndTotals() {
        when(productRepository.findById(10L)).thenReturn(Optional.of(phone));
        when(cartRepository.save(any(Cart.class))).thenAnswer(inv -> inv.getArgument(0));

        var response = cartService.addToCart(add(2));

        assertThat(response.getTotalItems()).isEqualTo(2);
        assertThat(response.getTotalAmount()).isEqualByComparingTo("1600");
        assertThat(response.getFinalAmount()).isEqualByComparingTo("1600");
        assertThat(response.getItems()).hasSize(1);
    }

    @Test
    void addingSameProductAgainIncreasesQuantity() {
        when(productRepository.findById(10L)).thenReturn(Optional.of(phone));
        when(cartRepository.save(any(Cart.class))).thenAnswer(inv -> inv.getArgument(0));

        cartService.addToCart(add(1));
        var response = cartService.addToCart(add(2));

        assertThat(response.getItems()).hasSize(1);
        assertThat(response.getItems().get(0).getQuantity()).isEqualTo(3);
    }

    @Test
    void cannotAddMoreThanStock() {
        when(productRepository.findById(10L)).thenReturn(Optional.of(phone));

        assertThatThrownBy(() -> cartService.addToCart(add(6)))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Only 5");
        verify(cartRepository, never()).save(any());
    }

    @Test
    void cannotAddUnavailableProduct() {
        phone.setAvailable(false);
        when(productRepository.findById(10L)).thenReturn(Optional.of(phone));

        assertThatThrownBy(() -> cartService.addToCart(add(1)))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("not available");
    }
}
