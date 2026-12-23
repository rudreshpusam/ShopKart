package com.flipkart.service;

import com.flipkart.dto.request.AddressRequest;
import com.flipkart.dto.request.ChangePasswordRequest;
import com.flipkart.dto.request.UpdateProfileRequest;
import com.flipkart.dto.response.ApiResponse;
import com.flipkart.dto.response.UserResponse;
import com.flipkart.exception.BadRequestException;
import com.flipkart.exception.ResourceNotFoundException;
import com.flipkart.exception.UnauthorizedException;
import com.flipkart.model.Address;
import com.flipkart.model.User;
import com.flipkart.repository.AddressRepository;
import com.flipkart.repository.UserRepository;
import com.flipkart.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserService {

    private final UserRepository userRepository;
    private final AddressRepository addressRepository;
    private final com.flipkart.repository.OrderRepository orderRepository;
    private final PasswordEncoder passwordEncoder;

    private User getCurrentUser() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();
        return userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public UserResponse getProfile() {
        User user = getCurrentUser();
        return convertToUserResponse(user);
    }

    @Transactional
    public UserResponse updateProfile(UpdateProfileRequest request) {
        User user = getCurrentUser();

        if (request.getFirstName() != null) user.setFirstName(request.getFirstName());
        if (request.getLastName() != null) user.setLastName(request.getLastName());
        if (request.getPhone() != null && !request.getPhone().equals(user.getPhone())) {
            if (Boolean.TRUE.equals(userRepository.existsByPhone(request.getPhone()))) {
                throw new BadRequestException("Phone number is already used by another account");
            }
            user.setPhone(request.getPhone());
        }
        if (request.getProfileImageUrl() != null) user.setProfileImageUrl(request.getProfileImageUrl());
        if (request.getBio() != null) user.setBio(request.getBio());
        if (request.getGender() != null) user.setGender(request.getGender());
        if (request.getDateOfBirth() != null) user.setDateOfBirth(request.getDateOfBirth());

        userRepository.save(user);
        return convertToUserResponse(user);
    }

    @Transactional
    public ApiResponse changePassword(ChangePasswordRequest request) {
        User user = getCurrentUser();

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }

        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new BadRequestException("New password and confirm password do not match");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        return new ApiResponse(true, "Password changed successfully");
    }

    public List<Address> getAddresses() {
        User user = getCurrentUser();
        return addressRepository.findByUserId(user.getId());
    }

    @Transactional
    public Address addAddress(AddressRequest request) {
        User user = getCurrentUser();

        if (Boolean.TRUE.equals(request.getIsDefault()) || addressRepository.findByUserId(user.getId()).isEmpty()) {
            addressRepository.removeDefaultStatus(user.getId());
            request.setIsDefault(true);
        }

        Address address = new Address();
        address.setUser(user);
        address.setFullName(request.getFullName());
        address.setPhone(request.getPhone());
        address.setAlternatePhone(request.getAlternatePhone());
        address.setStreetAddress(request.getStreetAddress());
        address.setCity(request.getCity());
        address.setState(request.getState());
        address.setPincode(request.getPincode());
        address.setLandmark(request.getLandmark());
        address.setAddressType(request.getAddressType());
        address.setIsDefault(Boolean.TRUE.equals(request.getIsDefault()));
        address.setCountry(request.getCountry() != null ? request.getCountry() : "India");

        return addressRepository.save(address);
    }

    @Transactional
    public Address updateAddress(Long addressId, AddressRequest request) {
        User user = getCurrentUser();
        Address address = addressRepository.findByIdAndUserId(addressId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Address not found"));

        if (Boolean.TRUE.equals(request.getIsDefault())) {
            addressRepository.removeDefaultStatus(user.getId());
        }

        address.setFullName(request.getFullName());
        address.setPhone(request.getPhone());
        address.setAlternatePhone(request.getAlternatePhone());
        address.setStreetAddress(request.getStreetAddress());
        address.setCity(request.getCity());
        address.setState(request.getState());
        address.setPincode(request.getPincode());
        address.setLandmark(request.getLandmark());
        address.setAddressType(request.getAddressType());
        address.setIsDefault(Boolean.TRUE.equals(request.getIsDefault()));
        address.setCountry(request.getCountry() != null ? request.getCountry() : "India");

        return addressRepository.save(address);
    }

    @Transactional
    public ApiResponse deleteAddress(Long addressId) {
        User user = getCurrentUser();
        Address address = addressRepository.findByIdAndUserId(addressId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Address not found"));
        if (orderRepository.isAddressUsed(addressId)) {
            // Keep the row for existing orders, just detach it from the user's address book
            address.setUser(null);
            address.setIsDefault(false);
            addressRepository.save(address);
        } else {
            addressRepository.delete(address);
        }
        return new ApiResponse(true, "Address deleted successfully");
    }

    @Transactional
    public ApiResponse setDefaultAddress(Long addressId) {
        User user = getCurrentUser();
        addressRepository.removeDefaultStatus(user.getId());
        
        Address address = addressRepository.findByIdAndUserId(addressId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Address not found"));
        address.setIsDefault(true);
        addressRepository.save(address);
        
        return new ApiResponse(true, "Default address updated successfully");
    }

    @Transactional
    public ApiResponse deleteAccount() {
        User user = getCurrentUser();
        user.setEnabled(false);
        userRepository.save(user);
        return new ApiResponse(true, "Account deleted successfully");
    }

    private UserResponse convertToUserResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .profileImageUrl(user.getProfileImageUrl())
                .bio(user.getBio())
                .gender(user.getGender())
                .dateOfBirth(user.getDateOfBirth())
                .roles(user.getRoles().stream()
                        .map(role -> role.getName().name())
                        .collect(Collectors.toSet()))
                .enabled(user.isEnabled())
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .build();
    }
}