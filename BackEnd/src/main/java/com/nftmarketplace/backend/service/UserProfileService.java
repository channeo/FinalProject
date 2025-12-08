package com.nftmarketplace.backend.service;

import com.nftmarketplace.backend.domain.Listing;
import com.nftmarketplace.backend.domain.User;
import com.nftmarketplace.backend.domain.dto.user.ChangePasswordDTO;
import com.nftmarketplace.backend.domain.dto.user.UpdateProfileRequest;
import com.nftmarketplace.backend.domain.dto.user.UploadAvatarResponse;
import com.nftmarketplace.backend.domain.dto.user.UserProfileDTO;
import com.nftmarketplace.backend.domain.dto.nft.NftSummaryDTO;
import com.nftmarketplace.backend.domain.mapper.NftMapper;
import com.nftmarketplace.backend.repository.jpa.ListingRepository;
import com.nftmarketplace.backend.repository.jpa.UserRepository;
import com.nftmarketplace.backend.repository.query.UserProfileQueryRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import jakarta.validation.Valid;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserProfileService {

        private final UserRepository userRepository;
        private final UserProfileQueryRepository profileQueryRepo;
        private final NftMapper nftMapper;
        private final PasswordEncoder passwordEncoder;
        private final FileStorageService fileStorageService;
        private final ListingRepository listingRepository;

        public UserProfileDTO getProfile(Long userId) {
                User user = userRepository.findById(userId)
                                .orElseThrow(() -> new RuntimeException("User not found"));

                // Lấy tất cả NFT đang sở hữu
                List<NftSummaryDTO> ownedNfts = profileQueryRepo.findOwnedNfts(userId)
                                .stream()
                                .map(nftMapper::toSummary)
                                .toList();

                List<Listing> activeListings = listingRepository.findBySellerIdAndStatus(userId, Listing.Status.active);

                // Map: tokenId → Listing
                Map<Long, Listing> listingMap = activeListings.stream()
                                .collect(Collectors.toMap(
                                                listing -> listing.getNft().getTokenId(),
                                                listing -> listing));

                // Gán trạng thái bán cho từng NFT
                for (NftSummaryDTO nft : ownedNfts) {
                        Listing listing = listingMap.get(nft.getTokenId());
                        if (listing != null) {
                                nft.setForSale(true);
                                nft.setPrice(listing.getPrice().doubleValue());
                                nft.setListingId(listing.getId());
                        }
                        // nếu không có trong map → tự động để forSale = false (đã set mặc định ở
                        // mapper)
                }

                UserProfileDTO dto = new UserProfileDTO();
                dto.setUserId(user.getId());
                dto.setWalletAddress(user.getWalletAddress());
                dto.setUsername(user.getUsername());
                dto.setBio(user.getBio());
                dto.setAvatarUrl(user.getAvatarUrl());
                dto.setEmail(user.getEmail());
                dto.setOwnedNfts(ownedNfts);
                return dto;
        }

        @Transactional
        public boolean updateOwnerAddress(Long userId, String newWalletAddress) {
                return userRepository.findById(userId)
                                .map(user -> {
                                        // Kiểm tra xem ví mới đã được dùng bởi user khác không
                                        if (newWalletAddress != null && !newWalletAddress.isBlank()) {
                                                boolean walletExists = userRepository
                                                                .findByWalletAddress(newWalletAddress)
                                                                .isPresent();

                                                if (walletExists) {
                                                        // Nếu ví đã tồn tại, kiểm tra xem có phải của user này không
                                                        String currentWallet = user.getWalletAddress();
                                                        if (!newWalletAddress.equalsIgnoreCase(currentWallet)) {
                                                                throw new RuntimeException(
                                                                                "Địa chỉ ví này đã được đăng ký bởi người dùng khác!");
                                                        }
                                                }
                                        }

                                        user.setWalletAddress(newWalletAddress);
                                        userRepository.save(user);
                                        return true;
                                })
                                .orElse(false);
        }

        public UserProfileDTO updateProfile(Long userId, @Valid UpdateProfileRequest request) {
                User user = userRepository.findById(userId)
                                .orElseThrow(() -> new RuntimeException("User not found"));

                // Cập nhật username (nếu có gửi lên và khác rỗng)
                if (request.getUsername() != null && !request.getUsername().trim().isEmpty()) {
                        String newUsername = request.getUsername().trim();

                        // Chỉ kiểm tra trùng nếu username mới KHÁC với username hiện tại
                        if (!newUsername.equals(user.getUsername())) {
                                boolean usernameExists = userRepository.existsByUsernameAndIdNot(newUsername, userId);
                                if (usernameExists) {
                                        throw new RuntimeException("Username đã được sử dụng");
                                }
                        }
                        user.setUsername(newUsername);
                }

                // Cập nhật bio (cho phép để trống = xóa bio)
                if (request.getBio() != null) { // cho phép bio = "" để xóa
                        user.setBio(request.getBio());
                }

                user = userRepository.save(user);

                // Trả về profile mới nhất
                return getProfile(user.getId());
        }

        // === Upload avatar === (SỬA: Nhận URL từ Pinata thay vì file)
        @Transactional
        public UploadAvatarResponse updateAvatarUrl(Long userId, String avatarUrl) {
                User user = userRepository.findById(userId)
                                .orElseThrow(() -> new RuntimeException("User not found"));

                // Validate URL cơ bản (tùy chọn: kiểm tra nếu là IPFS hoặc HTTPS)
                if (avatarUrl == null || avatarUrl.trim().isEmpty()) {
                        throw new RuntimeException("Avatar URL không được rỗng");
                }
                if (!avatarUrl.startsWith("http") && !avatarUrl.startsWith("ipfs://")) {
                        throw new RuntimeException("Avatar URL phải là liên kết hợp lệ (HTTPS hoặc IPFS)");
                }

                // Cập nhật database
                user.setAvatarUrl(avatarUrl.trim());
                userRepository.save(user);

                // Trả về response
                UploadAvatarResponse response = new UploadAvatarResponse();
                response.setMessage("Cập nhật avatar thành công");
                response.setAvatarUrl(avatarUrl.trim());
                return response;
        }

        // Giữ method cũ cho tương thích (nếu cần upload file local)
        @Transactional
        public UploadAvatarResponse uploadAvatar(Long userId, MultipartFile avatarFile) {
                User user = userRepository.findById(userId)
                                .orElseThrow(() -> new RuntimeException("User not found"));

                // Lưu file và lấy URL
                String avatarUrl = fileStorageService.saveAvatar(avatarFile, userId);

                // Cập nhật database
                user.setAvatarUrl(avatarUrl);
                userRepository.save(user);

                // Trả về response
                UploadAvatarResponse response = new UploadAvatarResponse();
                response.setMessage("Upload avatar thành công");
                response.setAvatarUrl(avatarUrl);
                return response;
        }

        // === Đổi mật khẩu ===
        @Transactional
        public String changePassword(Long userId, @Valid ChangePasswordDTO request) {
                User user = userRepository.findById(userId)
                                .orElseThrow(() -> new RuntimeException("User not found"));

                // Kiểm tra mật khẩu cũ
                if (!passwordEncoder.matches(request.getOldPassword(), user.getPasswordHash())) {
                        throw new RuntimeException("Mật khẩu cũ không đúng");
                }

                // Kiểm tra xác nhận mật khẩu mới
                if (!request.getNewPassword().equals(request.getConfirmNewPassword())) {
                        throw new RuntimeException("Xác nhận mật khẩu mới không khớp");
                }

                // Kiểm tra độ dài mật khẩu (tùy bạn muốn)
                if (request.getNewPassword().length() < 6) {
                        throw new RuntimeException("Mật khẩu mới phải có ít nhất 6 ký tự");
                }

                user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
                userRepository.save(user);

                return "Đã đổi mật khẩu thành công";
        }

}