package com.flipkart.service;

import com.flipkart.dto.request.RegisterRequest;
import com.flipkart.exception.DuplicateResourceException;
import com.flipkart.model.Role;
import com.flipkart.model.User;
import com.flipkart.repository.RoleRepository;
import com.flipkart.repository.UserRepository;
import com.flipkart.security.JwtTokenProvider;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private RoleRepository roleRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private JwtTokenProvider jwtTokenProvider;
    @Mock private AuthenticationManager authenticationManager;
    @Mock private EmailService emailService;

    @InjectMocks private AuthService authService;

    private RegisterRequest request;

    @BeforeEach
    void setUp() {
        request = new RegisterRequest();
        request.setFirstName("Asha");
        request.setLastName("Rao");
        request.setEmail("asha@example.test");
        request.setPassword("secret123");
        request.setPhone("9000000001");
    }

    @Test
    void registerHashesPasswordAndGivesCustomerRole() {
        Role customer = new Role();
        customer.setName(Role.RoleType.ROLE_CUSTOMER);
        when(userRepository.existsByEmail("asha@example.test")).thenReturn(false);
        when(userRepository.existsByPhone("9000000001")).thenReturn(false);
        when(roleRepository.findByName(Role.RoleType.ROLE_CUSTOMER)).thenReturn(Optional.of(customer));
        when(passwordEncoder.encode("secret123")).thenReturn("hashed");

        var response = authService.register(request);

        ArgumentCaptor<User> saved = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(saved.capture());
        assertThat(response.isSuccess()).isTrue();
        assertThat(saved.getValue().getPassword()).isEqualTo("hashed");
        assertThat(saved.getValue().getRoles()).containsExactly(customer);
    }

    @Test
    void registerRejectsDuplicateEmail() {
        when(userRepository.existsByEmail("asha@example.test")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(request))
                .isInstanceOf(DuplicateResourceException.class)
                .hasMessageContaining("Email");
        verify(userRepository, never()).save(any());
    }

    @Test
    void registerRejectsDuplicatePhone() {
        when(userRepository.existsByEmail("asha@example.test")).thenReturn(false);
        when(userRepository.existsByPhone("9000000001")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(request))
                .isInstanceOf(DuplicateResourceException.class)
                .hasMessageContaining("Phone");
        verify(userRepository, never()).save(any());
    }
}
