// src/main/java/com/nftmarketplace/backend/service/RefreshTokenService.java
package com.nftmarketplace.backend.service;

import com.nftmarketplace.backend.domain.RefreshToken;
import com.nftmarketplace.backend.domain.User;
import com.nftmarketplace.backend.repository.jpa.RefreshTokenRepository;
import com.nftmarketplace.backend.repository.jpa.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class RefreshTokenService {

    @Value("${nftmarketplace.app.jwtRefreshExpirationMs:604800000}") // default 7 ngày
    private Long refreshTokenDurationMs;

    private final RefreshTokenRepository refreshTokenRepository;
    private final UserRepository userRepository;

    // Tạo mới refresh token (xóa token cũ của user này trước)
    public RefreshToken createRefreshToken(Long userId) {
        // Xóa token cũ nếu còn tồn tại (chỉ cho phép 1 thiết bị active)
        refreshTokenRepository.deleteByUserId(userId);

        User user = userRepository.getReferenceById(userId);

        RefreshToken refreshToken = RefreshToken.builder()
                .user(user)
                .token(UUID.randomUUID().toString())
                .expiryDate(Instant.now().plusMillis(refreshTokenDurationMs))
                .revoked(false)
                .build();

        return refreshTokenRepository.save(refreshToken);
    }

    // Tìm theo token
    public RefreshToken findByToken(String token) {
        return refreshTokenRepository.findByToken(token)
                .orElseThrow(() -> new RuntimeException("Refresh token không hợp lệ hoặc đã bị thu hồi"));
    }

    // Kiểm tra hết hạn + đã revoke chưa
    public RefreshToken verifyExpiration(RefreshToken token) {
        if (token.isRevoked()) {
            throw new RuntimeException("Refresh token đã bị thu hồi");
        }
        if (token.getExpiryDate().isBefore(Instant.now())) {
            refreshTokenRepository.delete(token);
            throw new RuntimeException("Refresh token đã hết hạn. Vui lòng đăng nhập lại");
        }
        return token;
    }

    // Đăng xuất toàn bộ thiết bị
    public void revokeAllUserTokens(Long userId) {
        refreshTokenRepository.deleteByUserId(userId);
    }
}