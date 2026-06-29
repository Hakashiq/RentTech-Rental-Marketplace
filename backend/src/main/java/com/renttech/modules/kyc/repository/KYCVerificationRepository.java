package com.renttech.modules.kyc.repository;

import com.renttech.modules.kyc.entity.KYCStatus;
import com.renttech.modules.kyc.entity.KYCVerification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface KYCVerificationRepository extends JpaRepository<KYCVerification, Long> {

    List<KYCVerification> findByUserId(Long userId);

    List<KYCVerification> findByStatus(KYCStatus status);

    Optional<KYCVerification> findFirstByUserIdOrderBySubmittedAtDesc(Long userId);
}
