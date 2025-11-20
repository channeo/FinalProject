package com.nftmarketplace.backend.service;

import com.nftmarketplace.backend.domain.TransactionLog;
import com.nftmarketplace.backend.domain.User;
import com.nftmarketplace.backend.domain.dto.TransactionLogDTO;
import com.nftmarketplace.backend.domain.mapper.TransactionLogMapper;
import com.nftmarketplace.backend.repository.jpa.TransactionLogRepository;
import com.nftmarketplace.backend.repository.jpa.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TransactionLogService {

    private final TransactionLogRepository transactionLogRepository;
    private final UserRepository userRepository;
    private final TransactionLogMapper transactionLogMapper;

    // ================== INTERNAL ==================

    private TransactionLog createBasePending(
            User user,
            String txHash,
            TransactionLog.TxType type,
            Double amount,
            String tokenAddress,
            Long relatedId
    ) {
        TransactionLog log = new TransactionLog();
        log.setUser(user);
        log.setTxHash(txHash);
        log.setType(type);
        log.setAmount(amount);
        log.setTokenAddress(tokenAddress);
        log.setRelatedId(relatedId);
        log.setStatus(TransactionLog.TxStatus.pending);
        log.setCreatedAt(LocalDateTime.now());
        // blockNumber để null, sau này Web3 confirm mới set
        return transactionLogRepository.save(log);
    }

    // ================== TRIGGER (cho BE/Web3 gọi) ==================

    public TransactionLogDTO logMintPending(Long userId, String txHash, Double amount, Long nftId, String tokenAddress) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        TransactionLog log = createBasePending(
                user,
                txHash,
                TransactionLog.TxType.mint,
                amount,
                tokenAddress,
                nftId
        );
        return transactionLogMapper.toDto(log);
    }

    public TransactionLogDTO logSellPending(Long userId, String txHash, Double amount, Long listingId, String tokenAddress) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        TransactionLog log = createBasePending(
                user,
                txHash,
                TransactionLog.TxType.sell,
                amount,
                tokenAddress,
                listingId
        );
        return transactionLogMapper.toDto(log);
    }

    public TransactionLogDTO logBuyPending(Long userId, String txHash, Double amount, Long orderId, String tokenAddress) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        TransactionLog log = createBasePending(
                user,
                txHash,
                TransactionLog.TxType.buy,
                amount,
                tokenAddress,
                orderId
        );
        return transactionLogMapper.toDto(log);
    }

    public TransactionLogDTO logAddLiquidityPending(Long userId, String txHash, Double amount, Long poolId, String tokenAddress) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        TransactionLog log = createBasePending(
                user,
                txHash,
                TransactionLog.TxType.add_liquidity,
                amount,
                tokenAddress,
                poolId
        );
        return transactionLogMapper.toDto(log);
    }

    public TransactionLogDTO logRemoveLiquidityPending(Long userId, String txHash, Double amount, Long poolId, String tokenAddress) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        TransactionLog log = createBasePending(
                user,
                txHash,
                TransactionLog.TxType.remove_liquidity,
                amount,
                tokenAddress,
                poolId
        );
        return transactionLogMapper.toDto(log);
    }

    public TransactionLogDTO logCreatePoolPending(Long userId, String txHash, Double amount, Long poolId, String tokenAddress) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        TransactionLog log = createBasePending(
                user,
                txHash,
                TransactionLog.TxType.create_pool,
                amount,
                tokenAddress,
                poolId
        );
        return transactionLogMapper.toDto(log);
    }

    // ================== UPDATE STATUS (Web3 / Cron) ==================

    public TransactionLogDTO markSuccess(String txHash, Long blockNumber) {
        TransactionLog log = transactionLogRepository.findByTxHash(txHash)
                .orElseThrow(() -> new RuntimeException("Transaction log not found"));
        log.setStatus(TransactionLog.TxStatus.success);
        log.setBlockNumber(blockNumber);
        return transactionLogMapper.toDto(transactionLogRepository.save(log));
    }

    public TransactionLogDTO markFailed(String txHash, Long blockNumber) {
        TransactionLog log = transactionLogRepository.findByTxHash(txHash)
                .orElseThrow(() -> new RuntimeException("Transaction log not found"));
        log.setStatus(TransactionLog.TxStatus.failed);
        log.setBlockNumber(blockNumber);
        return transactionLogMapper.toDto(transactionLogRepository.save(log));
    }

    // ================== API CHO FE XEM LỊCH SỬ ==================

    public List<TransactionLogDTO> getUserLogs(Long userId) {
        return transactionLogRepository.findByUser_IdOrderByCreatedAtDesc(userId)
                .stream()
                .map(transactionLogMapper::toDto)
                .toList();
    }

    public List<TransactionLogDTO> getUserLogsFiltered(Long userId, String type, String status) {
        // đơn giản: nếu truyền type thì ưu tiên type, nếu không thì dùng status, nếu cả 2 null thì lấy all

        if (type != null && !type.isBlank()) {
            TransactionLog.TxType txType = TransactionLog.TxType.valueOf(type);
            return transactionLogRepository.findByUser_IdAndTypeOrderByCreatedAtDesc(userId, txType)
                    .stream()
                    .map(transactionLogMapper::toDto)
                    .toList();
        }

        if (status != null && !status.isBlank()) {
            TransactionLog.TxStatus txStatus = TransactionLog.TxStatus.valueOf(status);
            return transactionLogRepository.findByUser_IdAndStatusOrderByCreatedAtDesc(userId, txStatus)
                    .stream()
                    .map(transactionLogMapper::toDto)
                    .toList();
        }

        return getUserLogs(userId);
    }
}