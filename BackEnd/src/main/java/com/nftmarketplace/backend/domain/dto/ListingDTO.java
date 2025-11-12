package com.nftmarketplace.backend.domain.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class ListingDTO {
    private Long id;
    private Long nftId;
    private String nftName;
    private String imageUrl;
    private Double price;
    private String currency;      // MATIC / BNB
    private String sellerWallet;  // từ User
    private String status;        // active / sold / cancelled
    private LocalDateTime listedAt;
    private LocalDateTime soldAt;
}

