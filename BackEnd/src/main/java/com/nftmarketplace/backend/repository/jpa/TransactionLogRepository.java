package com.nftmarketplace.backend.repository.jpa;

import com.nftmarketplace.backend.domain.TransactionLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TransactionLogRepository extends JpaRepository<TransactionLog, Long> {
    List<TransactionLog> findByUserId(Long userId);

    @Query("""
        SELECT tl FROM TransactionLog tl
        LEFT JOIN FETCH tl.user u
        WHERE u.id = :userId
        ORDER BY tl.createdAt DESC
    """)
    List<TransactionLog> findByUserIdWithDetails(@Param("userId") Long userId);
}
