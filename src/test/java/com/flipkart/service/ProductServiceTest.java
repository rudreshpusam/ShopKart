package com.flipkart.service;

import com.flipkart.config.TestConfig;
import com.flipkart.dto.request.ProductRequest;
import com.flipkart.exception.BadRequestException;
import com.flipkart.exception.ForbiddenException;
import com.flipkart.model.Category;
import com.flipkart.model.Product;
import com.flipkart.model.Role;
import com.flipkart.model.User;
import com.flipkart.repository.CategoryRepository;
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
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock private ProductRepository productRepository;
    @Mock private CategoryRepository categoryRepository;
    @Mock private UserRepository userRepository;

    @InjectMocks private ProductService productService;

    private User seller;
    private User otherSeller;
    private User admin;
    private Category category;
    private Product product;

    @BeforeEach
    void setUp() {
        seller = TestConfig.user(1L, "seller@example.test", Role.RoleType.ROLE_CUSTOMER, Role.RoleType.ROLE_SELLER);
        otherSeller = TestConfig.user(2L, "other@example.test", Role.RoleType.ROLE_CUSTOMER, Role.RoleType.ROLE_SELLER);
        admin = TestConfig.user(3L, "admin@example.test", Role.RoleType.ROLE_ADMIN);
        category = new Category();
        category.setId(5L);
        category.setName("Audio");
        product = new Product();
        product.setId(100L);
        product.setName("Speaker");
        product.setPrice(new BigDecimal("2000"));
        product.setStockQuantity(3);
        product.setCategory(category);
        product.setSeller(seller);
        lenient().when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));
    }

    @AfterEach
    void tearDown() {
        TestConfig.logout();
    }

    private ProductRequest request(String name) {
        ProductRequest r = new ProductRequest();
        r.setName(name);
        r.setPrice(new BigDecimal("1500"));
        r.setDiscountedPrice(new BigDecimal("1200"));
        r.setStockQuantity(4);
        r.setCategoryId(5L);
        return r;
    }

    @Test
    void createProductBelongsToCurrentSeller() {
        TestConfig.loginAs(seller);
        when(userRepository.findById(1L)).thenReturn(Optional.of(seller));
        when(categoryRepository.findById(5L)).thenReturn(Optional.of(category));

        var created = productService.createProduct(request("Headphones"));

        assertThat(created.getName()).isEqualTo("Headphones");
        assertThat(created.getSellerId()).isEqualTo(1L);
        assertThat(created.isAvailable()).isTrue();
    }

    @Test
    void sellerCanUpdateOwnProduct() {
        TestConfig.loginAs(seller);
        when(productRepository.findById(100L)).thenReturn(Optional.of(product));
        when(categoryRepository.findById(5L)).thenReturn(Optional.of(category));

        var updated = productService.updateProduct(100L, request("Speaker v2"));

        assertThat(updated.getName()).isEqualTo("Speaker v2");
    }

    @Test
    void sellerCannotTouchSomeoneElsesProduct() {
        TestConfig.loginAs(otherSeller);
        when(productRepository.findById(100L)).thenReturn(Optional.of(product));

        assertThatThrownBy(() -> productService.updateProduct(100L, request("Hijack"))).isInstanceOf(ForbiddenException.class);
        assertThatThrownBy(() -> productService.deleteProduct(100L)).isInstanceOf(ForbiddenException.class);
        assertThatThrownBy(() -> productService.updateStock(100L, 5)).isInstanceOf(ForbiddenException.class);
        assertThatThrownBy(() -> productService.restoreProduct(100L)).isInstanceOf(ForbiddenException.class);
        verify(productRepository, never()).save(any());
    }

    @Test
    void adminCanManageAnyProduct() {
        TestConfig.loginAs(admin);
        when(productRepository.findById(100L)).thenReturn(Optional.of(product));

        productService.deleteProduct(100L);
        assertThat(product.isAvailable()).isFalse();
        productService.restoreProduct(100L);
        assertThat(product.isAvailable()).isTrue();
    }

    @Test
    void stockCannotGoNegative() {
        TestConfig.loginAs(seller);
        when(productRepository.findById(100L)).thenReturn(Optional.of(product));

        assertThatThrownBy(() -> productService.updateStock(100L, -4)).isInstanceOf(BadRequestException.class);
        assertThat(productService.updateStock(100L, 2).getStockQuantity()).isEqualTo(5);
    }
}
