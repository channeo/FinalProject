package com.nftmarketplace.backend.domain.dto.user;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateProfileRequest {

    @Size(max = 50, message = "Username tối đa 50 ký tự")
    private String username;

    @Size(max = 500, message = "Bio tối đa 500 ký tự")
    private String bio;
}