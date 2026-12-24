package com.flipkart.dto.request;

/** The one-time password shown on the demo bank page. UPI payments don't need one. */
public record PaymentApprovalRequest(String otp) {
}
