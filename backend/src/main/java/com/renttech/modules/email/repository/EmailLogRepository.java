package com.renttech.modules.email.repository;

import com.renttech.modules.email.entity.EmailLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface EmailLogRepository extends JpaRepository<EmailLog, Long> {

    @Query("SELECT e FROM EmailLog e WHERE " +
            "(:search IS NULL OR :search = '' OR LOWER(e.recipient) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(e.subject) LIKE LOWER(CONCAT('%', :search, '%'))) AND " +
            "(:status IS NULL OR :status = '' OR e.deliveryStatus = :status)")
    Page<EmailLog> searchLogs(@Param("search") String search, 
                              @Param("status") String status, 
                              Pageable pageable);
}
