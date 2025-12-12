package com.nftmarketplace.backend.web.rest;

import com.nftmarketplace.backend.domain.RefreshToken;
import com.nftmarketplace.backend.domain.Role;
import com.nftmarketplace.backend.domain.User;
import com.nftmarketplace.backend.domain.dto.user.ERole;
import com.nftmarketplace.backend.domain.dto.user.RegisterDTO;
import com.nftmarketplace.backend.domain.dto.user.UserDTO;
import com.nftmarketplace.backend.exception.TokenRefreshException;
import com.nftmarketplace.backend.repository.jpa.RoleRepository;
import com.nftmarketplace.backend.repository.jpa.UserRepository;
import com.nftmarketplace.backend.security.Impl.UserDetailsImpl;
import com.nftmarketplace.backend.security.jwt.JwtUtils;
import com.nftmarketplace.backend.service.PasswordResetService;
import com.nftmarketplace.backend.service.RefreshTokenService;
import com.nftmarketplace.backend.service.UserService;
import com.nftmarketplace.backend.service.request.ForgotPasswordRequest;
import com.nftmarketplace.backend.service.request.LoginRequest;
import com.nftmarketplace.backend.service.request.ResetPasswordRequest;
import com.nftmarketplace.backend.service.request.SignupRequest;
import com.nftmarketplace.backend.service.request.TokenRefreshRequest;
import com.nftmarketplace.backend.service.response.JwtResponse;
import com.nftmarketplace.backend.service.response.MessageResponse;
import com.nftmarketplace.backend.service.response.TokenRefreshResponse;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthResource {

    @Autowired
    AuthenticationManager authenticationManager;

    @Autowired
    UserRepository userRepository;

    @Autowired
    RoleRepository roleRepository;

    @Autowired
    PasswordEncoder encoder;

    @Autowired
    JwtUtils jwtUtils;

    private final RefreshTokenService refreshTokenService;

    private final PasswordResetService passwordResetService;

    // ------------------- LOGIN -------------------
    @PostMapping("/signin")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        List<String> roles = userDetails.getAuthorities().stream()
                .map(item -> item.getAuthority())
                .collect(Collectors.toList());
        RefreshToken refreshToken = refreshTokenService.createRefreshToken(userDetails.getId());

        return ResponseEntity.ok(new JwtResponse(jwt,
                refreshToken.getToken(),
                userDetails.getId(),
                userDetails.getUsername(),
                userDetails.getEmail(),
                roles));
    }

    @PostMapping("/refreshtoken")
    public ResponseEntity<?> refreshToken(@Valid @RequestBody TokenRefreshRequest request) {
        String requestRefreshToken = request.getRefreshToken();

        try {
            // BƯỚC 1: Tìm token (ném exception nếu không tồn tại)
            RefreshToken refreshToken = refreshTokenService.findByToken(requestRefreshToken);

            // BƯỚC 2: Kiểm tra hết hạn (ném exception nếu hết hạn)
            refreshToken = refreshTokenService.verifyExpiration(refreshToken);

            // BƯỚC 3: Lấy user và tạo token mới
            User user = refreshToken.getUser();
            String newAccessToken = jwtUtils.generateJwtTokenFromEmail(user.getEmail());

            // Rotate refresh token (xóa cũ, tạo mới)
            refreshTokenService.revokeAllUserTokens(user.getId());
            String newRefreshToken = refreshTokenService.createRefreshToken(user.getId()).getToken();

            return ResponseEntity.ok(new TokenRefreshResponse(newAccessToken, newRefreshToken));

        } catch (TokenRefreshException e) {
            // Bắt đúng exception để trả 403 thay vì 500
            return ResponseEntity.status(403)
                    .body(new MessageResponse("Refresh token không hợp lệ hoặc đã hết hạn: " + e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(403)
                    .body(new MessageResponse("Lỗi refresh token: " + e.getMessage()));
        }
    }

    // ------------------- REGISTER -------------------
    @PostMapping("/signup")
    public ResponseEntity<?> registerUser(@Valid @RequestBody SignupRequest signUpRequest) {
        if (userRepository.existsByUsername(signUpRequest.getUsername())) {
            return ResponseEntity
                    .badRequest()
                    .body(new MessageResponse("Lỗi: Tên người dùng đã được sử dụng!"));
        }

        if (userRepository.existsByEmail(signUpRequest.getEmail())) {
            return ResponseEntity
                    .badRequest()
                    .body(new MessageResponse("Lỗi: Email đã được sử dụng!"));
        }

        // Lấy ví từ request – có thể null hoặc rỗng
        String wallet = signUpRequest.getWalletAddress();
        if (wallet != null) {
            wallet = wallet.trim();
        }

        // CHỈ check trùng ví nếu user thực sự nhập ví
        if (wallet != null && !wallet.isEmpty()
                && userRepository.existsByWalletAddress(wallet)) {
            return ResponseEntity
                    .badRequest()
                    .body(new MessageResponse("Lỗi: Địa chỉ ví đã được đăng ký!"));
        }

        // Tạo mới user
        User user = new User();
        user.setUsername(signUpRequest.getUsername());
        user.setEmail(signUpRequest.getEmail());
        user.setPasswordHash(encoder.encode(signUpRequest.getPasswordHash()));

        // Ví tùy chọn: nếu có nhập thì set, còn không thì để mặc định null
        if (wallet != null && !wallet.isEmpty()) {
            user.setWalletAddress(wallet);
        }
        // không set gì → walletAddress trong entity sẽ là null

        Set<String> strRoles = signUpRequest.getRole();
        Set<Role> roles = new HashSet<>();

        if (strRoles == null) {
            Role userRole = roleRepository.findByName(ERole.ROLE_USER)
                    .orElseThrow(() -> new RuntimeException("Lỗi: Không tìm thấy vai trò ROLE"));
            roles.add(userRole);
        } else {
            strRoles.forEach(role -> {
                switch (role) {
                    case "admin":
                        Role adminRole = roleRepository.findByName(ERole.ROLE_ADMIN)
                                .orElseThrow(() -> new RuntimeException("Lỗi: Không tìm thấy vai trò ROLE_ADMIN"));
                        roles.add(adminRole);
                        break;
                    case "mod":
                        Role modRole = roleRepository.findByName(ERole.ROLE_MODERATOR)
                                .orElseThrow(() -> new RuntimeException("Lỗi: Không tìm thấy vai trò ROLE_MODERATOR."));
                        roles.add(modRole);
                        break;
                    case "creator":
                        Role creator = roleRepository.findByName(ERole.ROLE_CREATOR)
                                .orElseThrow(() -> new RuntimeException("Lỗi: Không tìm thấy vai trò CREATOR."));
                        roles.add(creator);
                        break;
                    default:
                        Role userRole = roleRepository.findByName(ERole.ROLE_USER)
                                .orElseThrow(() -> new RuntimeException("Lỗi: Không tìm thấy vai trò ROLE_USER."));
                        roles.add(userRole);
                }
            });
        }

        user.setRoles(roles);
        userRepository.save(user);

        return ResponseEntity.ok(new MessageResponse("Đăng ký thành công!"));
    }

    // ------------------- FORGOT & RESET PASSWORD -------------------
    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        try {
            passwordResetService.createPasswordResetToken(request.getEmail());
            return ResponseEntity.ok(new MessageResponse("Link đặt lại mật khẩu đã được gửi đến email của bạn"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new MessageResponse("Không tìm thấy email này trong hệ thống"));
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            return ResponseEntity.badRequest()
                    .body(new MessageResponse("Mật khẩu xác nhận không khớp"));
        }

        try {
            passwordResetService.resetPassword(request.getToken(), request.getPassword());
            return ResponseEntity.ok(new MessageResponse("Đặt lại mật khẩu thành công! Bạn có thể đăng nhập ngay"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new MessageResponse(e.getMessage()));
        }
    }

    // áp dụng cho login = google
    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        if (userDetails == null) {
            return ResponseEntity.status(401).body("Unauthorized");
        }

        Map<String, Object> response = new HashMap<>();
        response.put("id", userDetails.getId());
        response.put("username", userDetails.getUsername()); // TRƯƠNG ĐĂNG
        response.put("email", userDetails.getEmail());
        response.put("roles", userDetails.getAuthorities().stream()
                .map(auth -> auth.getAuthority())
                .collect(Collectors.toList()));

        return ResponseEntity.ok(response);
    }

}
