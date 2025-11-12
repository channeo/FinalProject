package com.nftmarketplace.backend.domain.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter

public class OrderDTO {
    private Long id;
    private String nftName;
    private String imageUrl;
    private Double price;
    private String status;        // completed / cancelled
    private String buyerWallet;
    private LocalDateTime createdAt;
    private LocalDateTime completedAt;
    private Long listingId;
}
