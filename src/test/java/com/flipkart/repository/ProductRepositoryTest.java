package com.flipkart.repository;

import com.flipkart.model.Category;
import com.flipkart.model.Product;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.data.domain.PageRequest;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@ActiveProfiles("test") // H2 dialect + create-drop schema; the database itself is a fresh embedded one
class ProductRepositoryTest {

    @Autowired private ProductRepository productRepository;
    @Autowired private CategoryRepository categoryRepository;
    @Autowired private TestEntityManager em;

    private Category electronics;
    private Category mobiles;
    private Product phone;
    private Product hidden;

    private Product product(String name, String brand, Category c, int stock, boolean available) {
        Product p = new Product();
        p.setName(name);
        p.setBrand(brand);
        p.setPrice(new BigDecimal("1000"));
        p.setStockQuantity(stock);
        p.setCategory(c);
        p.setAvailable(available);
        return productRepository.save(p);
    }

    @BeforeEach
    void setUp() {
        electronics = new Category();
        electronics.setName("Electronics");
        electronics = categoryRepository.save(electronics);
        mobiles = new Category();
        mobiles.setName("Mobiles");
        mobiles.setParentCategory(electronics);
        mobiles = categoryRepository.save(mobiles);

        phone = product("Galaxy Phone", "Samsung", mobiles, 5, true);
        product("Laptop Pro", "Apple", electronics, 2, true);
        hidden = product("Old Phone", "Nokia", mobiles, 9, false);
    }

    @Test
    void keywordAlsoMatchesCategoryAndParentCategoryNames() {
        assertThat(productRepository.filterProducts(null, null, null, null, null, "mobile"))
                .extracting(Product::getName).containsExactly("Galaxy Phone"); // category name, inactive product left out
        assertThat(productRepository.filterProducts(null, null, null, null, null, "electronics"))
                .extracting(Product::getName).containsExactlyInAnyOrder("Galaxy Phone", "Laptop Pro"); // parent category too
    }

    @Test
    void decrementStockOnlySucceedsWhenEnoughIsLeft() {
        assertThat(productRepository.decrementStock(phone.getId(), 3)).isEqualTo(1);
        assertThat(productRepository.decrementStock(phone.getId(), 3)).isEqualTo(0); // only 2 left
        em.clear();
        assertThat(productRepository.findById(phone.getId()).orElseThrow().getStockQuantity()).isEqualTo(2);

        productRepository.incrementStock(phone.getId(), 3);
        em.clear();
        assertThat(productRepository.findById(phone.getId()).orElseThrow().getStockQuantity()).isEqualTo(5);
    }

    @Test
    void parentCategoryIncludesSubcategoryProductsButNotInactiveOnes() {
        assertThat(productRepository.findAvailableByCategoryTree(electronics.getId()))
                .extracting(Product::getName)
                .containsExactlyInAnyOrder("Galaxy Phone", "Laptop Pro");
    }

    @Test
    void searchAndBrandsSkipInactiveProducts() {
        assertThat(productRepository.searchProducts("phone")).extracting(Product::getName).containsExactly("Galaxy Phone");
        assertThat(productRepository.findAllBrands()).containsExactly("Apple", "Samsung");
        assertThat(productRepository.findByAvailableTrue(PageRequest.of(0, 10)).getTotalElements()).isEqualTo(2);
        assertThat(productRepository.findByNameContainingIgnoreCase("PHONE", PageRequest.of(0, 10)).getTotalElements())
                .isEqualTo(2); // admin search includes the inactive one
        assertThat(hidden.isAvailable()).isFalse();
    }

    @Test
    void lowStockQuery() {
        assertThat(productRepository.findLowStockProducts(3)).extracting(Product::getName).containsExactly("Laptop Pro");
    }
}
