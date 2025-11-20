package com.nftmarketplace.backend.domain.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
public class TokenLogDTO {
    private Long id;
    private Long poolId;
    private Long tokenId;
    private Double priceUsd;
    private LocalDate day;
    private LocalDateTime createdAt;
}

