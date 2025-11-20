package com.nftmarketplace.backend.domain.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
public class TransactionLogDTO {

    private Long id;
    @NotNull(message = "userId khong duoc bo trong")
    private Long userId;
    @NotBlank(message = "txHash khong duoc bo trong")
    private String txHash;
    private String type;
    @NotNull(message = "amount khong duoc bo trong")
    private Double amount;
    private String tokenAddress;
    private Long relatedId;
    private Long blockNumber;
    private String status;
    private LocalDateTime createdAt;
}
