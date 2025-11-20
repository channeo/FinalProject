package com.nftmarketplace.backend.domain.dto.order;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class OrderUpdateDTO {
    @NotBlank(message = "Trạng thái không được để trống")
    private String status;   // pending → completed / failed / cancelled
}

