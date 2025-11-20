package com.nftmarketplace.backend.domain.dto.order;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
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
    private String status;
    @NotBlank(message = "Buyer wallet không được để trống")
    private String buyerWallet;
    private LocalDateTime createdAt;
    private LocalDateTime completedAt;
    @NotNull(message = "ListingId là bắt buộc")
    private Long listingId;
}
