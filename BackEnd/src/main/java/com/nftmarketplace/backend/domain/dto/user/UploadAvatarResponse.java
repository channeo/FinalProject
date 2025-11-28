package com.nftmarketplace.backend.domain.dto.user;

import lombok.Data;

@Data
public class UploadAvatarResponse {
    private String message;
    private String avatarUrl;
}