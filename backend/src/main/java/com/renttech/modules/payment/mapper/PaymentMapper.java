package com.renttech.modules.payment.mapper;

import com.renttech.modules.payment.dto.InvoiceResponse;
import com.renttech.modules.payment.dto.PaymentResponse;
import com.renttech.modules.payment.entity.Payment;
import org.springframework.stereotype.Component;

@Component
public class PaymentMapper {

    public PaymentResponse mapToResponse(Payment payment) {
        if (payment == null) return null;

        PaymentResponse response = new PaymentResponse();
        response.setId(payment.getId());
        response.setBookingId(payment.getBooking().getId());
        response.setPayerEmail(payment.getPayer().getEmail());
        response.setRentalAmount(payment.getAmount());
        response.setSecurityDeposit(payment.getSecurityDeposit());
        response.setGrandTotal(payment.getAmount().add(payment.getSecurityDeposit()));
        response.setPaymentStatus(payment.getPaymentStatus());
        response.setPaymentMethod(payment.getPaymentMethod());
        response.setTransactionReference(payment.getTransactionReference());
        response.setInvoiceNumber(payment.getInvoiceNumber());
        response.setBookingStatus(payment.getBooking().getBookingStatus());
        response.setCreatedAt(payment.getCreatedAt());
        response.setCompletedAt(payment.getCompletedAt());

        return response;
    }

    public InvoiceResponse mapToInvoice(Payment payment) {
        if (payment == null) return null;

        InvoiceResponse invoice = new InvoiceResponse();
        invoice.setInvoiceNumber(payment.getInvoiceNumber());
        invoice.setBookingId(payment.getBooking().getId());
        invoice.setEquipmentTitle(payment.getBooking().getEquipment().getTitle());
        invoice.setOwnerName(payment.getBooking().getOwner().getFullName());
        invoice.setOwnerEmail(payment.getBooking().getOwner().getEmail());
        invoice.setRenterName(payment.getBooking().getRenter().getFullName());
        invoice.setRenterEmail(payment.getBooking().getRenter().getEmail());
        invoice.setRentalAmount(payment.getAmount());
        invoice.setSecurityDeposit(payment.getSecurityDeposit());
        invoice.setTotalAmount(payment.getAmount().add(payment.getSecurityDeposit()));
        invoice.setPaymentStatus(payment.getPaymentStatus().name());
        invoice.setPaymentDate(payment.getCompletedAt() != null ? payment.getCompletedAt() : payment.getCreatedAt());

        return invoice;
    }
}
