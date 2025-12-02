package com.nftmarketplace.backend.domain.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDateTime;

@Getter
@Setter
public class LpPositionDTO {
    private Long id;
    private Long userId;
    private String username;
    private Long poolId;
    private String poolAddress;
    @DecimalMin(value = "0.0", inclusive = false, message = "lpTokens must be > 0")
    private Double lpTokens;
    @DecimalMin(value = "0.0", inclusive = false, message = "amount0 must be > 0")
    private Double amount0Deposited;
    @DecimalMin(value = "0.0", inclusive = false, message = "amount0 must be > 0")
    private Double amount1Deposited;
    private Double sharePercent;
    private LocalDateTime depositedAt;
    private Boolean withdrawn;
}

