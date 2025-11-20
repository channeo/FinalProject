package com.nftmarketplace.backend.repository.jpa;

import com.nftmarketplace.backend.domain.TransactionLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TransactionLogRepository extends JpaRepository<TransactionLog, Long> {
    // lịch sử 1 user, mới nhất trước
    List<TransactionLog> findByUser_IdOrderByCreatedAtDesc(Long userId);

    // filter theo type
    List<TransactionLog> findByUser_IdAndTypeOrderByCreatedAtDesc(Long userId, TransactionLog.TxType type);

    // filter theo status
    List<TransactionLog> findByUser_IdAndStatusOrderByCreatedAtDesc(Long userId, TransactionLog.TxStatus status);

    Optional<TransactionLog> findByTxHash(String txHash);
}
