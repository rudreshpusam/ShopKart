package com.flipkart;

import com.flipkart.config.TestConfig;
import com.flipkart.model.Role;
import com.flipkart.repository.CategoryRepository;
import com.flipkart.repository.ProductRepository;
import com.flipkart.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles(TestConfig.TEST_PROFILE)
class FlipkartCloneApplicationTests {

    @Autowired
    private UserRepository userRepository;
    @Autowired
    private ProductRepository productRepository;
    @Autowired
    private CategoryRepository categoryRepository;

    @Value("${spring.mail.host}")
    private String mailHost;

    @Test
    void contextLoadsAndSeedsAdminAndCatalogue() {
        var admin = userRepository.findByEmail("admin@test.local").orElseThrow();
        assertThat(admin.getRoles()).extracting(r -> r.getName()).containsExactly(Role.RoleType.ROLE_ADMIN);
        assertThat(productRepository.count()).isGreaterThanOrEqualTo(20);
        assertThat(categoryRepository.count()).isGreaterThanOrEqualTo(11);
    }

    @Test
    void testProfileNeverUsesRealMailServer() {
        assertThat(mailHost).isEqualTo("localhost");
    }
}
