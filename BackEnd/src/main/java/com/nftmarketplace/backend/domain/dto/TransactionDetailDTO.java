package com.nftmarketplace.backend.domain.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TransactionDetailDTO {
    private Long id;
    
    // NFT Info
    private Long nftId;
    private String nftName;
    private String nftImageUrl;
    private Long tokenId;
    
    // Transaction Info
    private String transactionType;  // BUY, SELL
    private Double price;            // Giá giao dịch từ listing
    private String currency;         // ETH hoặc token khác
    private String txHash;
    private LocalDateTime createdAt;
    
    // Wallet Addresses
    private String fromAddress;      // Người bán
    private String toAddress;        // Người mua
}
