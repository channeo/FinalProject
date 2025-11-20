package com.nftmarketplace.backend.web.rest;

import com.nftmarketplace.backend.domain.TransactionLog;
import com.nftmarketplace.backend.domain.dto.TransactionLogDTO;
import com.nftmarketplace.backend.service.TransactionLogService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transaction-logs")
@RequiredArgsConstructor
public class TransactionLogResource {

    private final TransactionLogService transactionLogService;

    // ======= API FE: xem lịch sử giao dịch =======

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<TransactionLogDTO>> getUserLogs(
            @PathVariable Long userId,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status
    ) {
        List<TransactionLogDTO> list = transactionLogService.getUserLogsFiltered(userId, type, status);
        return ResponseEntity.ok(list);
    }

    // ======= API DEV/WEB3 TEST: tạo pending log =======

    @PostMapping("/test/mint")
    public ResponseEntity<TransactionLogDTO> testMint(
            @RequestParam Long userId,
            @RequestParam String txHash,
            @RequestParam Double amount,
            @RequestParam(required = false) Long nftId,
            @RequestParam(required = false) String tokenAddress
    ) {
        return ResponseEntity.ok(
                transactionLogService.logMintPending(userId, txHash, amount, nftId, tokenAddress)
        );
    }

    @PostMapping("/test/sell")
    public ResponseEntity<TransactionLogDTO> testSell(
            @RequestParam Long userId,
            @RequestParam String txHash,
            @RequestParam Double amount,
            @RequestParam Long listingId,
            @RequestParam(required = false) String tokenAddress
    ) {
        return ResponseEntity.ok(
                transactionLogService.logSellPending(userId, txHash, amount, listingId, tokenAddress)
        );
    }

    @PostMapping("/test/buy")
    public ResponseEntity<TransactionLogDTO> testBuy(
            @RequestParam Long userId,
            @RequestParam String txHash,
            @RequestParam Double amount,
            @RequestParam Long orderId,
            @RequestParam(required = false) String tokenAddress
    ) {
        return ResponseEntity.ok(
                transactionLogService.logBuyPending(userId, txHash, amount, orderId, tokenAddress)
        );
    }

    @PostMapping("/test/add-liquidity")
    public ResponseEntity<TransactionLogDTO> testAddLiquidity(
            @RequestParam Long userId,
            @RequestParam String txHash,
            @RequestParam Double amount,
            @RequestParam Long poolId,
            @RequestParam(required = false) String tokenAddress
    ) {
        return ResponseEntity.ok(
                transactionLogService.logAddLiquidityPending(userId, txHash, amount, poolId, tokenAddress)
        );
    }

    @PostMapping("/test/remove-liquidity")
    public ResponseEntity<TransactionLogDTO> testRemoveLiquidity(
            @RequestParam Long userId,
            @RequestParam String txHash,
            @RequestParam Double amount,
            @RequestParam Long poolId,
            @RequestParam(required = false) String tokenAddress
    ) {
        return ResponseEntity.ok(
                transactionLogService.logRemoveLiquidityPending(userId, txHash, amount, poolId, tokenAddress)
        );
    }

    @PostMapping("/test/create-pool")
    public ResponseEntity<TransactionLogDTO> testCreatePool(
            @RequestParam Long userId,
            @RequestParam String txHash,
            @RequestParam Double amount,
            @RequestParam Long poolId,
            @RequestParam(required = false) String tokenAddress
    ) {
        return ResponseEntity.ok(
                transactionLogService.logCreatePoolPending(userId, txHash, amount, poolId, tokenAddress)
        );
    }

    // ======= API DEV/WEB3 TEST: update status theo txHash =======

    @PutMapping("/tx/{txHash}/success")
    public ResponseEntity<TransactionLogDTO> markSuccess(
            @PathVariable String txHash,
            @RequestParam Long blockNumber
    ) {
        return ResponseEntity.ok(transactionLogService.markSuccess(txHash, blockNumber));
    }

    @PutMapping("/tx/{txHash}/failed")
    public ResponseEntity<TransactionLogDTO> markFailed(
            @PathVariable String txHash,
            @RequestParam Long blockNumber
    ) {
        return ResponseEntity.ok(transactionLogService.markFailed(txHash, blockNumber));
    }
}