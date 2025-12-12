package com.nftmarketplace.backend.web.rest;

import com.nftmarketplace.backend.domain.dto.TransactionLogDTO;
import com.nftmarketplace.backend.domain.dto.TransactionDetailDTO;
import com.nftmarketplace.backend.service.TransactionLogService;
import lombok.RequiredArgsConstructor;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/transaction-logs")
@RequiredArgsConstructor
public class TransactionLogResource {

    private final TransactionLogService transactionLogService;

    @PostMapping
    public ResponseEntity<TransactionLogDTO> create(@RequestBody TransactionLogDTO dto) {
        return ResponseEntity.ok(transactionLogService.create(dto));
    }

    @GetMapping
    public List<TransactionLogDTO> getAll() {
        return transactionLogService.getAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<TransactionLogDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(transactionLogService.getById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TransactionLogDTO> update(@PathVariable Long id, @RequestBody TransactionLogDTO dto) {
        return ResponseEntity.ok(transactionLogService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        transactionLogService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<TransactionLogDTO>> getUserTransactions(@PathVariable Long userId) {
        return ResponseEntity.ok(transactionLogService.getByUserId(userId));
    }

    @GetMapping("/user/{userId}/details")
    public ResponseEntity<List<TransactionDetailDTO>> getUserTransactionDetails(@PathVariable Long userId) {
        return ResponseEntity.ok(transactionLogService.getTransactionDetails(userId));
    }

    @GetMapping("/filter")
    public ResponseEntity<List<TransactionLogDTO>> filter(
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String tokenAddress,
            @RequestParam(required = false) Long relatedId, // Thêm để filter theo order/listing ID
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to) {
        return ResponseEntity.ok(
                transactionLogService.filter(userId, type, status, tokenAddress, relatedId, from, to));
    }
}