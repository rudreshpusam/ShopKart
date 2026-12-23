package com.flipkart.config;

import com.flipkart.model.Role;
import com.flipkart.model.User;
import com.flipkart.security.UserPrincipal;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

/** Small helpers shared by the tests. */
public final class TestConfig {

    public static final String TEST_PROFILE = "test";

    private TestConfig() {
    }

    public static User user(Long id, String email, Role.RoleType... roles) {
        User u = new User();
        u.setId(id);
        u.setEmail(email);
        u.setFirstName("Test");
        u.setLastName("User");
        u.setPassword("x");
        for (Role.RoleType type : roles) {
            Role r = new Role();
            r.setName(type);
            u.getRoles().add(r);
        }
        return u;
    }

    /** Puts {@code user} in the security context, as the JWT filter would. */
    public static void loginAs(User user) {
        UserPrincipal principal = UserPrincipal.create(user);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities()));
    }

    public static void logout() {
        SecurityContextHolder.clearContext();
    }
}
