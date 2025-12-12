package com.nftmarketplace.backend.repository.jpa;

import com.nftmarketplace.backend.domain.TransactionLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TransactionLogRepository extends JpaRepository<TransactionLog, Long> {
    List<TransactionLog> findByUserId(Long userId);
}
