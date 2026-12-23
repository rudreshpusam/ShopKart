package com.flipkart.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AddressResponse {
    private Long id;
    private String fullName;
    private String phone;
    private String alternatePhone;
    private String streetAddress;
    private String city;
    private String state;
    private String pincode;
    private String landmark;
    private String addressType;
    private Boolean isDefault;
    private String country;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}