package com.nftmarketplace.backend.web.rest;

import com.nftmarketplace.backend.domain.dto.user.ChangePasswordDTO;
import com.nftmarketplace.backend.domain.dto.user.UpdateProfileRequest;
import com.nftmarketplace.backend.domain.dto.user.UploadAvatarResponse;
import com.nftmarketplace.backend.domain.dto.user.UserProfileDTO;
import com.nftmarketplace.backend.service.UserProfileService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import java.util.Map;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.bind.annotation.RequestParam;

import org.springframework.http.ResponseEntity; // Đã có, nhưng đảm bảo import

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserProfileResource {

    private final UserProfileService profileService;

    @GetMapping("/{id}/profile")
    public ResponseEntity<UserProfileDTO> getProfile(@PathVariable Long id) {
        return ResponseEntity.ok(profileService.getProfile(id));
    }

    @PutMapping("/{id}/walletAddress")
    public ResponseEntity<Boolean> updateWalletAddress(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        String walletAddress = body.get("walletAddress");
        boolean success = profileService.updateOwnerAddress(id, walletAddress);
        return ResponseEntity.ok(success);
    }

    @PutMapping("/{id}/profile")
    public ResponseEntity<UserProfileDTO> updateProfile(
            @PathVariable Long id,
            @Valid @RequestBody UpdateProfileRequest request) {

        UserProfileDTO updated = profileService.updateProfile(id, request);
        return ResponseEntity.ok(updated);
    }

    // SỬA: Endpoint mới cho update avatar URL từ Pinata (nhận JSON)
    @PostMapping("/{id}/avatar/url")
    public ResponseEntity<UploadAvatarResponse> updateAvatarUrl(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {

        String avatarUrl = body.get("avatarUrl");
        UploadAvatarResponse response = profileService.updateAvatarUrl(id, avatarUrl);
        return ResponseEntity.ok(response);
    }

    // Giữ endpoint cũ cho upload file local (tương thích)
    @PostMapping(value = "/{id}/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<UploadAvatarResponse> uploadAvatar(
            @PathVariable Long id,
            @RequestParam("avatar") MultipartFile avatarFile) {

        UploadAvatarResponse response = profileService.uploadAvatar(id, avatarFile);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/change-password")
    public ResponseEntity<String> changePassword(
            @PathVariable Long id,
            @Valid @RequestBody ChangePasswordDTO request) {

        String message = profileService.changePassword(id, request);
        return ResponseEntity.ok(message);
    }

}