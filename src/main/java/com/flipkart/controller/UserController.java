package com.flipkart.controller;

import com.flipkart.dto.request.UpdateProfileRequest;
import com.flipkart.dto.request.ChangePasswordRequest;
import com.flipkart.dto.request.AddressRequest;
import com.flipkart.dto.response.ApiResponse;
import com.flipkart.dto.response.UserResponse;
import com.flipkart.model.Address;
import com.flipkart.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/profile")
    public ResponseEntity<UserResponse> getProfile() {
        return ResponseEntity.ok(userService.getProfile());
    }

    @PutMapping("/profile")
    public ResponseEntity<UserResponse> updateProfile(@Valid @RequestBody UpdateProfileRequest request) {
        return ResponseEntity.ok(userService.updateProfile(request));
    }

    @PutMapping("/change-password")
    public ResponseEntity<ApiResponse> changePassword(@Valid @RequestBody ChangePasswordRequest request) {
        return ResponseEntity.ok(userService.changePassword(request));
    }

    @GetMapping("/addresses")
    public ResponseEntity<List<Address>> getAddresses() {
        return ResponseEntity.ok(userService.getAddresses());
    }

    @PostMapping("/addresses")
    public ResponseEntity<Address> addAddress(@Valid @RequestBody AddressRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(userService.addAddress(request));
    }

    @PutMapping("/addresses/{addressId}")
    public ResponseEntity<Address> updateAddress(@PathVariable Long addressId, 
                                                   @Valid @RequestBody AddressRequest request) {
        return ResponseEntity.ok(userService.updateAddress(addressId, request));
    }

    @DeleteMapping("/addresses/{addressId}")
    public ResponseEntity<ApiResponse> deleteAddress(@PathVariable Long addressId) {
        return ResponseEntity.ok(userService.deleteAddress(addressId));
    }

    @PutMapping("/addresses/{addressId}/default")
    public ResponseEntity<ApiResponse> setDefaultAddress(@PathVariable Long addressId) {
        return ResponseEntity.ok(userService.setDefaultAddress(addressId));
    }

    @DeleteMapping("/account")
    public ResponseEntity<ApiResponse> deleteAccount() {
        return ResponseEntity.ok(userService.deleteAccount());
    }
}