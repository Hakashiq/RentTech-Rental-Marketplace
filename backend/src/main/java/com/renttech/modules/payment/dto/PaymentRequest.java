package com.renttech.modules.payment.dto;

import com.renttech.modules.payment.entity.PaymentMethod;

public class PaymentRequest {
    private Long bookingId;
    private PaymentMethod paymentMethod;
    private String simulateStatus; // "SUCCESS" or "FAILED"

    // Getters and Setters
    public Long getBookingId() {
        return bookingId;
    }

    public void setBookingId(Long bookingId) {
        this.bookingId = bookingId;
    }

    public PaymentMethod getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(PaymentMethod paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public String getSimulateStatus() {
        return simulateStatus;
    }

    public void setSimulateStatus(String simulateStatus) {
        this.simulateStatus = simulateStatus;
    }
}
