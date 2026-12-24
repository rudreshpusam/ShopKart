package com.flipkart.service;

import com.flipkart.dto.request.LoginRequest;
import com.flipkart.dto.request.RegisterRequest;
import com.flipkart.dto.response.ApiResponse;
import com.flipkart.dto.response.JwtResponse;
import com.flipkart.exception.BadRequestException;
import com.flipkart.exception.DuplicateResourceException;
import com.flipkart.exception.ForbiddenException;
import com.flipkart.exception.ResourceNotFoundException;
import com.flipkart.model.Role;
import com.flipkart.model.User;
import com.flipkart.repository.RoleRepository;
import com.flipkart.repository.UserRepository;
import com.flipkart.security.JwtTokenProvider;
import com.flipkart.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuthenticationManager authenticationManager;
    private final EmailService emailService;

    @org.springframework.beans.factory.annotation.Value("${app.jwt.expiration-ms}")
    private Long jwtExpirationMs;

    @org.springframework.beans.factory.annotation.Value("${app.frontend-url:http://localhost:3000}")
    private String frontendUrl;

    @Transactional
    public ApiResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Email already registered");
        }
        if (request.getPhone() != null && !request.getPhone().isBlank()
                && Boolean.TRUE.equals(userRepository.existsByPhone(request.getPhone()))) {
            throw new DuplicateResourceException("Phone number already registered");
        }
        User user = new User();
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        Role userRole = roleRepository.findByName(Role.RoleType.ROLE_CUSTOMER)
            .orElseThrow(() -> new ResourceNotFoundException("Role not found"));
        user.getRoles().add(userRole);
        userRepository.save(user);
        return new ApiResponse(true, "User registered successfully");
    }

    public JwtResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));
        checkPortal(authentication, request.getPortal()); // only after the password was right
        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtTokenProvider.generateToken(authentication);
        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        User user = userRepository.findById(userPrincipal.getId())
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        JwtResponse response = new JwtResponse(jwt, "Bearer", user.getId(), user.getEmail(), null);
        response.setFirstName(user.getFirstName());
        response.setLastName(user.getLastName());
        response.setRoles(user.getRoles().stream().map(r -> r.getName().name()).collect(java.util.stream.Collectors.toList()));
        response.setExpiresIn(jwtExpirationMs);
        return response;
    }

    private void checkPortal(Authentication authentication, String portal) {
        Role.RoleType account = Role.RoleType.mainOf(authentication.getAuthorities().stream()
            .map(GrantedAuthority::getAuthority).toList());
        if (account.name().equals("ROLE_" + (portal == null ? "CUSTOMER" : portal))) return;
        throw new ForbiddenException(switch (account) {
            case ROLE_ADMIN -> "This is an admin account. Please sign in at Admin login.";
            case ROLE_SELLER -> "This is a seller account. Please sign in at Seller login.";
            case ROLE_CUSTOMER -> "This is a customer account. Please sign in at Customer login.";
        });
    }

    public JwtResponse refreshToken(String token) {
        if (token.startsWith("Bearer ")) token = token.substring(7);
        if (!jwtTokenProvider.validateToken(token)) throw new BadRequestException("Invalid token");
        String username = jwtTokenProvider.getUsernameFromToken(token);
        User user = userRepository.findByEmail(username).orElseThrow();
        String newToken = jwtTokenProvider.generateToken(null);
        return new JwtResponse(newToken, "Bearer", user.getId(), user.getEmail(), null);
    }

    public ApiResponse logout() {
        SecurityContextHolder.clearContext();
        return new ApiResponse(true, "Logged out");
    }

    @Transactional
    public ApiResponse forgotPassword(String email) {
        userRepository.findByEmail(email).ifPresent(user -> {
            String token = UUID.randomUUID().toString();
            user.setResetToken(token);
            user.setResetTokenExpiry(java.time.LocalDateTime.now().plusHours(24));
            userRepository.save(user);
            emailService.sendPasswordResetEmail(user.getEmail(), frontendUrl + "/reset-password?token=" + token);
        });
        return new ApiResponse(true, "If that email is registered, a reset link has been sent");
    }

    @Transactional
    public ApiResponse resetPassword(String token, String newPassword) {
        if (newPassword == null || newPassword.length() < 6 || newPassword.length() > 40) {
            throw new BadRequestException("Password must be between 6 and 40 characters");
        }
        User user = userRepository.findByResetToken(token)
            .orElseThrow(() -> new BadRequestException("Invalid token"));
        if (user.getResetTokenExpiry() == null || user.getResetTokenExpiry().isBefore(java.time.LocalDateTime.now())) {
            throw new BadRequestException("Token expired");
        }
        user.setPassword(passwordEncoder.encode(newPassword));
        user.setResetToken(null);
        user.setResetTokenExpiry(null);
        userRepository.save(user);
        return new ApiResponse(true, "Password reset successfully");
    }
}