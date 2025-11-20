package com.nftmarketplace.backend.domain.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class NotificationDTO {
    private Long id;
    private String title;
    @NotBlank(message = "message khong duoc bo trong")
    private String message;
    private String type;
    private Boolean read;
    private LocalDateTime createdAt;
    @NotNull(message = "userId khong duoc bo trong")
    private Long userId; // test CRUD
}
