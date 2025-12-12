package com.nftmarketplace.backend.service;

import com.nftmarketplace.backend.domain.TransactionLog;
import com.nftmarketplace.backend.domain.User;
import com.nftmarketplace.backend.domain.dto.TransactionLogDTO;
import com.nftmarketplace.backend.domain.dto.TransactionDetailDTO;
import com.nftmarketplace.backend.domain.mapper.TransactionLogMapper;
import com.nftmarketplace.backend.repository.jpa.TransactionLogRepository;
import com.nftmarketplace.backend.repository.jpa.UserRepository;
import com.nftmarketplace.backend.repository.jpa.ListingRepository;
import com.nftmarketplace.backend.domain.Listing;
import com.nftmarketplace.backend.domain.Nft;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TransactionLogService {

    private final TransactionLogRepository transactionLogRepository;
    private final UserRepository userRepository;
    private final ListingRepository listingRepository;
    private final TransactionLogMapper transactionLogMapper;
    private static final Logger log = LoggerFactory.getLogger(TransactionLogService.class);

    public TransactionLogDTO create(TransactionLogDTO dto) {
        User user = userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        TransactionLog entity = transactionLogMapper.toEntity(dto, user);
        entity.setCreatedAt(LocalDateTime.now());
        return transactionLogMapper.toDto(transactionLogRepository.save(entity));
    }

    public List<TransactionLogDTO> getAll() {
        return transactionLogRepository.findAll()
                .stream()
                .map(transactionLogMapper::toDto)
                .toList();
    }

    public TransactionLogDTO getById(Long id) {
        return transactionLogRepository.findById(id)
                .map(transactionLogMapper::toDto)
                .orElseThrow(() -> new RuntimeException("Transaction not found"));
    }

    public TransactionLogDTO update(Long id, TransactionLogDTO dto) {
        TransactionLog entity = transactionLogRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Transaction not found"));

        entity.setTxHash(dto.getTxHash());
        entity.setType(dto.getType() != null ? TransactionLog.TxType.valueOf(dto.getType()) : null);
        entity.setAmount(dto.getAmount());
        entity.setTokenAddress(dto.getTokenAddress());
        entity.setRelatedId(dto.getRelatedId());
        entity.setBlockNumber(dto.getBlockNumber());
        entity.setStatus(dto.getStatus() != null ? TransactionLog.TxStatus.valueOf(dto.getStatus()) : null);

        if (dto.getUserId() != null) {
            User user = userRepository.findById(dto.getUserId())
                    .orElseThrow(() -> new RuntimeException("User not found"));
            entity.setUser(user);
        }

        return transactionLogMapper.toDto(transactionLogRepository.save(entity));
    }

    public void delete(Long id) {
        transactionLogRepository.deleteById(id);
    }

    public List<TransactionLogDTO> getByUserId(Long userId) {
        return transactionLogRepository.findByUserId(userId)
                .stream()
                .map(transactionLogMapper::toDto)
                .toList();
    }

    public List<TransactionDetailDTO> getTransactionDetails(Long userId) {
        return transactionLogRepository.findByUserIdWithDetails(userId)
                .stream()
                .map(this::convertToDetailDTO)
                .collect(Collectors.toList());
    }

    private TransactionDetailDTO convertToDetailDTO(TransactionLog tx) {
        TransactionDetailDTO dto = new TransactionDetailDTO();
        
        dto.setId(tx.getId());
        dto.setTransactionType(tx.getType() != null ? tx.getType().name() : "UNKNOWN");
        dto.setTxHash(tx.getTxHash());
        dto.setCreatedAt(tx.getCreatedAt());
        dto.setCurrency("ETH");  // Hoặc lấy từ transaction nếu có lưu
        
        // Lấy Listing thông qua relatedId
        if (tx.getRelatedId() != null) {
            try {
                Listing listing = listingRepository.findById(tx.getRelatedId())
                        .orElse(null);
                
                if (listing != null) {
                    // Lấy NFT từ Listing
                    Nft nft = listing.getNft();
                    if (nft != null) {
                        dto.setNftId(nft.getId());
                        dto.setNftName(nft.getName());
                        dto.setNftImageUrl(nft.getImageUrl());
                        dto.setTokenId(nft.getTokenId());
                    }
                    
                    // Lấy giá từ Listing
                    dto.setPrice(listing.getPrice());
                    
                    // Lấy wallet addresses từ Listing
                    if (listing.getSeller() != null) {
                        dto.setFromAddress(listing.getSeller().getWalletAddress());
                    }
                }
            } catch (Exception e) {
                log.error("Lỗi lấy listing details cho transaction {}: {}", tx.getId(), e.getMessage());
            }
        }
        
        return dto;
    }

    public List<TransactionLogDTO> filter(Long userId, String type, String status, String tokenAddress, Long relatedId,
            LocalDateTime from, LocalDateTime to) {
        List<TransactionLog> logs = transactionLogRepository.findAll();
        if (userId != null)
            logs = logs.stream().filter(l -> l.getUser().getId().equals(userId)).toList();
        if (type != null)
            logs = logs.stream().filter(l -> l.getType().name().equals(type)).toList();
        if (status != null)
            logs = logs.stream().filter(l -> l.getStatus().name().equals(status)).toList();
        if (tokenAddress != null)
            logs = logs.stream().filter(l -> l.getTokenAddress().equals(tokenAddress)).toList();
        if (relatedId != null)
            logs = logs.stream().filter(l -> l.getRelatedId().equals(relatedId)).toList();
        if (from != null)
            logs = logs.stream().filter(l -> l.getCreatedAt().isAfter(from)).toList();
        if (to != null)
            logs = logs.stream().filter(l -> l.getCreatedAt().isBefore(to)).toList();

        return logs.stream().map(transactionLogMapper::toDto).toList();
    }
}