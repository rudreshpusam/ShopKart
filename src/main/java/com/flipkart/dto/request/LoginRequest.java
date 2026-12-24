package com.flipkart.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LoginRequest {
    
    @NotBlank(message = "Email is required")
    @Email(message = "Please provide a valid email address")
    private String email;
    
    @NotBlank(message = "Password is required")
    private String password;
    
    /** The login page used. An account can only sign in on the page for its role. */
    @Pattern(regexp = "CUSTOMER|SELLER|ADMIN", message = "Portal must be CUSTOMER, SELLER or ADMIN")
    private String portal = "CUSTOMER";
}