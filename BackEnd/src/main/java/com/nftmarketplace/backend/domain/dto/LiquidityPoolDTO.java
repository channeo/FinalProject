package com.nftmarketplace.backend.domain.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class LiquidityPoolDTO {

    private Long id;
    @NotBlank(message = "Pool address must not be blank")
    private String poolAddress;
    @NotBlank(message = "Token0 address is required")
    private String token0Address;
    @NotBlank(message = "Token1 address is required")
    private String token1Address;
    private String token0Name;
    private String token1Name;
    private Double reserve0;
    private Double reserve1;
    private Double lpTokenSupply;
    private Integer feeTier;
    private LocalDateTime createdAt;
}

