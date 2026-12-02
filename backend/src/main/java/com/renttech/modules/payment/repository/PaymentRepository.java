package com.renttech.modules.payment.repository;

import com.renttech.modules.payment.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    List<Payment> findByPayerIdOrderByCreatedAtDesc(Long payerId);

    List<Payment> findByBookingOwnerIdOrderByCreatedAtDesc(Long ownerId);

    Optional<Payment> findByBookingId(Long bookingId);

    Optional<Payment> findFirstByBookingIdOrderByCreatedAtDesc(Long bookingId);

    Optional<Payment> findByTransactionReference(String transactionReference);

    long countByPayerIdAndPaymentStatus(Long payerId, com.renttech.modules.payment.entity.PaymentStatus paymentStatus);
}
