package com.renttech.modules.payment.controller;

import com.renttech.common.ApiResponse;
import com.renttech.modules.payment.dto.InvoiceResponse;
import com.renttech.modules.payment.dto.PaymentRequest;
import com.renttech.modules.payment.dto.PaymentResponse;
import com.renttech.modules.payment.service.PaymentService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping("/payments")
    public ResponseEntity<ApiResponse<PaymentResponse>> initiatePayment(
            @RequestBody PaymentRequest request,
            @AuthenticationPrincipal String email) {
        
        PaymentResponse response = paymentService.initiatePayment(request, email);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Payment processed successfully", response));
    }

    @PostMapping("/payments/{id}/retry")
    public ResponseEntity<ApiResponse<PaymentResponse>> retryPayment(
            @PathVariable Long id,
            @RequestParam("simulateStatus") String simulateStatus,
            @AuthenticationPrincipal String email) {
        
        PaymentResponse response = paymentService.retryPayment(id, simulateStatus, email);
        return ResponseEntity.ok(ApiResponse.success("Payment retry processed successfully", response));
    }

    @PostMapping("/payments/{id}/refund-deposit")
    public ResponseEntity<ApiResponse<PaymentResponse>> refundDeposit(
            @PathVariable Long id,
            @AuthenticationPrincipal String email) {
        
        PaymentResponse response = paymentService.refundDeposit(id, email);
        return ResponseEntity.ok(ApiResponse.success("Security deposit refunded successfully", response));
    }

    @GetMapping("/payments/invoice/{bookingId}")
    public ResponseEntity<ApiResponse<InvoiceResponse>> getInvoice(
            @PathVariable Long bookingId,
            @AuthenticationPrincipal String email) {
        
        InvoiceResponse response = paymentService.getInvoice(bookingId, email);
        return ResponseEntity.ok(ApiResponse.success("Invoice generated successfully", response));
    }

    @GetMapping("/payments/my")
    public ResponseEntity<ApiResponse<List<PaymentResponse>>> getMyPayments(
            @AuthenticationPrincipal String email) {
        
        List<PaymentResponse> response = paymentService.getMyPayments(email);
        return ResponseEntity.ok(ApiResponse.success("Payment history retrieved successfully", response));
    }

    @GetMapping("/payments/{id}")
    public ResponseEntity<ApiResponse<PaymentResponse>> getPaymentById(
            @PathVariable Long id,
            @AuthenticationPrincipal String email) {
        
        PaymentResponse response = paymentService.getPaymentById(id, email);
        return ResponseEntity.ok(ApiResponse.success("Payment transaction details retrieved successfully", response));
    }

    @GetMapping("/admin/payments")
    public ResponseEntity<ApiResponse<List<PaymentResponse>>> getAllPayments(
            @AuthenticationPrincipal String email) {
        
        List<PaymentResponse> response = paymentService.getAllPayments(email);
        return ResponseEntity.ok(ApiResponse.success("All platform payments compiled successfully", response));
    }
}
