package com.flipkart.config;

import com.flipkart.security.JwtAuthenticationFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import com.flipkart.model.Role;
import org.springframework.security.authentication.AccountStatusUserDetailsChecker;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.access.intercept.RequestAuthorizationContext;
import org.springframework.security.authorization.AuthorizationDecision;
import org.springframework.security.authorization.AuthorizationManager;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.http.HttpMethod;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;
    private final UserDetailsService userDetailsService;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .cors(org.springframework.security.config.Customizer.withDefaults())
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(
                    "/api/auth/**",
                    "/api/public/**",
                    "/swagger-ui/**",
                    "/v3/api-docs/**",
                    "/swagger-ui.html",
                    "/actuator/health",
                    "/error"
                ).permitAll()
                // Public catalogue browsing (read-only)
                .requestMatchers(org.springframework.http.HttpMethod.GET,
                    "/api/products/**",
                    "/api/categories/**",
                    "/api/home/**",
                    "/api/reviews/product/**",
                    "/api/coupons",
                    "/uploads/**"
                ).permitAll()
                .requestMatchers(org.springframework.http.HttpMethod.OPTIONS, "/**").permitAll()
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                // Invoices may be downloaded by the order's customer or by an admin (checked in OrderService)
                .requestMatchers(HttpMethod.GET, "/api/orders/invoice/**").authenticated()
                // Any customer or seller may close their own account
                .requestMatchers("/api/users/account").hasAnyRole("CUSTOMER", "SELLER")
                // Shopping is for customers only: sellers and admins do their own work
                .requestMatchers(
                    "/api/cart/**",
                    "/api/wishlist/**",
                    "/api/orders/**",
                    "/api/payments/process",
                    "/api/payments/user",
                    "/api/payments/order/**",
                    "/api/users/addresses/**",
                    "/api/reviews/user"
                ).access(shopperOnly())
                .requestMatchers(HttpMethod.POST, "/api/reviews/**").access(shopperOnly())
                .requestMatchers(HttpMethod.PUT, "/api/reviews/**").access(shopperOnly())
                .requestMatchers(HttpMethod.DELETE, "/api/reviews/**").access(shopperOnly())
                .requestMatchers("/api/seller/**").hasAnyRole("SELLER", "ADMIN")
                .anyRequest().authenticated()
            )
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint((req, res, e) -> {
                    res.setStatus(401);
                    res.setContentType("application/json");
                    res.getWriter().write("{\"status\":401,\"message\":\"Please login to continue\"}");
                })
                .accessDeniedHandler((req, res, e) -> {
                    res.setStatus(403);
                    res.setContentType("application/json");
                    var auth = SecurityContextHolder.getContext().getAuthentication();
                    boolean customer = auth != null && mainRole(auth) == Role.RoleType.ROLE_CUSTOMER;
                    res.getWriter().write("{\"status\":403,\"message\":\"" + (customer
                        ? "You do not have permission to do this."
                        : "Seller and admin accounts cannot shop. Please use a customer account.") + "\"}");
                }))

            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            .authenticationProvider(authenticationProvider())
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    private static Role.RoleType mainRole(Authentication auth) {
        return Role.RoleType.mainOf(auth.getAuthorities().stream().map(GrantedAuthority::getAuthority).toList());
    }

    /** Logged-in customers, not sellers or admins. */
    private static AuthorizationManager<RequestAuthorizationContext> shopperOnly() {
        return (authentication, context) -> {
            var auth = authentication.get();
            boolean loggedIn = auth != null && auth.isAuthenticated() && !(auth instanceof AnonymousAuthenticationToken);
            return new AuthorizationDecision(loggedIn && mainRole(auth) == Role.RoleType.ROLE_CUSTOMER);
        };
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
        authProvider.setUserDetailsService(userDetailsService);
        authProvider.setPasswordEncoder(passwordEncoder());
        // Check "disabled" after the password, so a wrong password never tells whether an account exists
        authProvider.setPreAuthenticationChecks(user -> { });
        authProvider.setPostAuthenticationChecks(new AccountStatusUserDetailsChecker());
        return authProvider;
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}