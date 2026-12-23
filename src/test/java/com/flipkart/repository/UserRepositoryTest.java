package com.flipkart.repository;

import com.flipkart.model.Role;
import com.flipkart.model.User;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.dao.DataIntegrityViolationException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@DataJpaTest
@ActiveProfiles("test") // H2 dialect + create-drop schema; the database itself is a fresh embedded one
class UserRepositoryTest {

    @Autowired private UserRepository userRepository;
    @Autowired private RoleRepository roleRepository;

    private User newUser(String email, String phone) {
        User u = new User();
        u.setFirstName("Repo");
        u.setLastName("Test");
        u.setEmail(email);
        u.setPhone(phone);
        u.setPassword("hash");
        return u;
    }

    @Test
    void findsByEmailAndPhoneAndKeepsRoles() {
        Role customer = new Role();
        customer.setName(Role.RoleType.ROLE_CUSTOMER);
        customer = roleRepository.save(customer);
        User u = newUser("repo@example.test", "9000000011");
        u.getRoles().add(customer);
        userRepository.save(u);

        assertThat(userRepository.existsByEmail("repo@example.test")).isTrue();
        assertThat(userRepository.existsByEmail("nobody@example.test")).isFalse();
        assertThat(userRepository.existsByPhone("9000000011")).isTrue();
        User found = userRepository.findByEmail("repo@example.test").orElseThrow();
        assertThat(found.getRoles()).extracting(Role::getName).containsExactly(Role.RoleType.ROLE_CUSTOMER);
        assertThat(found.getCreatedAt()).isNotNull();
        assertThat(found.isEnabled()).isTrue();
    }

    @Test
    void emailMustBeUnique() {
        userRepository.saveAndFlush(newUser("dup@example.test", null));

        assertThatThrownBy(() -> userRepository.saveAndFlush(newUser("dup@example.test", null)))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void findsUserByResetToken() {
        User u = newUser("reset@example.test", null);
        u.setResetToken("token-123");
        userRepository.save(u);

        assertThat(userRepository.findByResetToken("token-123")).isPresent();
        assertThat(userRepository.findByResetToken("other")).isEmpty();
    }
}
