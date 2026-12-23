package com.flipkart.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class JwtResponse {
    private String token;
    private String type = "Bearer";
    private String refreshToken;
    private Long id;
    private String email;
    private String firstName;
    private String lastName;
    private List<String> roles;
    private Long expiresIn;

    public JwtResponse(String token, String type, Long id, String email, String name) {
        this.token = token;
        this.type = type;
        this.id = id;
        this.email = email;
    }
}