package com.flipkart.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.Collection;

@Entity
@Table(name = "roles")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Role {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(unique = true, nullable = false)
    @Enumerated(EnumType.STRING)
    private RoleType name;
    
    public enum RoleType {
        ROLE_CUSTOMER,
        ROLE_SELLER,
        ROLE_ADMIN;

        /** What an account is for. Older sellers also hold ROLE_CUSTOMER; the highest role decides. */
        public static RoleType mainOf(Collection<String> roles) {
            return roles.contains(ROLE_ADMIN.name()) ? ROLE_ADMIN
                : roles.contains(ROLE_SELLER.name()) ? ROLE_SELLER : ROLE_CUSTOMER;
        }
    }
}