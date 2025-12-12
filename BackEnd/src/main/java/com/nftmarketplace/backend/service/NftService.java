package com.nftmarketplace.backend.service;

import com.nftmarketplace.backend.domain.Category;
import com.nftmarketplace.backend.domain.Nft;
import com.nftmarketplace.backend.domain.NftCategory;
import com.nftmarketplace.backend.domain.User;
import com.nftmarketplace.backend.domain.dto.nft.NftDTO;
import com.nftmarketplace.backend.domain.dto.nft.NftSummaryDTO;
import com.nftmarketplace.backend.domain.mapper.NftMapper;
import com.nftmarketplace.backend.repository.jpa.CategoryRepository;
import com.nftmarketplace.backend.repository.jpa.NftCategoryRepository;
import com.nftmarketplace.backend.repository.jpa.NftRepository;
import com.nftmarketplace.backend.repository.jpa.UserRepository;
import com.nftmarketplace.backend.repository.query.NftQueryRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class NftService {
    private final NftRepository nftRepository;
    private final UserRepository userRepository;
    private final NftMapper nftMapper;
    private final NftQueryRepository nftQueryRepository;
    private final NftCategoryRepository nftCategoryRepository;
    private static final Logger log = LoggerFactory.getLogger(NftService.class);

    private final CategoryRepository categoryRepository;
    public NftDTO create(NftDTO dto) {
        Set<Category> categories = new HashSet<>(categoryRepository.findAllById(dto.getCategoryIds()));

        User owner = userRepository.findById(dto.getOwnerId())
                .orElseThrow(() -> new RuntimeException("Owner not found"));
        User creator = userRepository.findById(dto.getCreatorId())
                .orElseThrow(() -> new RuntimeException("Creator not found"));

        Nft nft = nftMapper.toEntity(dto, owner, creator,categories);
        nft.setMintedAt(LocalDateTime.now());
        return nftMapper.toDto(nftRepository.save(nft)) ;
    }

    public List<NftDTO> getAll() {
        return nftRepository.findAll()
                .stream()
                .map(nftMapper::toDto)
                .toList();
    }

    public NftDTO getById(Long id) {
        return nftRepository.findById(id)
                .map(nftMapper::toDto)
                .orElseThrow(() -> new RuntimeException("NFT not found"));
    }

    public NftDTO update(Long id, NftDTO dto) {
        Nft nft = nftRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("NFT not found"));

        nft.setName(dto.getName());
        nft.setDescription(dto.getDescription());
        nft.setImageUrl(dto.getImageUrl());
        nft.setPrice(dto.getPrice());
        nft.setIsForSale(dto.getIsForSale());
        nft.setAttributes(dto.getAttributes());
        nft.setMetadataUrl(dto.getMetadataUrl());
        nft.setContractAddress(dto.getContractAddress());
        nft.setTokenId(dto.getTokenId());

        return nftMapper.toDto(nftRepository.save(nft));
    }

    public void delete(Long id) {
        nftRepository.deleteById(id);
    }

    public List<NftSummaryDTO> filter(String name, String category,
                                      String ownerWallet, Double minPrice, Double maxPrice) {
        return nftQueryRepository.filter(name, category, ownerWallet, minPrice, maxPrice)
                .stream()
                .map(nftMapper::toSummary)
                .toList();
    }
    @Transactional
public void syncFromBlockchain(NftDTO dto) {
    String rawAddress = dto.getOwnerWalletAddress();
    if (rawAddress == null || rawAddress.isBlank()) {
        throw new IllegalArgumentException("Owner wallet address is required");
    }
    final String walletAddress = rawAddress.toLowerCase().trim();

    // 1. Tìm hoặc tạo user (giữ nguyên như cũ – chuẩn rồi)
    User user = userRepository.findByWalletAddress(walletAddress)
        .orElseGet(() -> {
            User newUser = new User();
            newUser.setWalletAddress(walletAddress);
            newUser.setUsername(walletAddress.substring(0, 6) + "..." + walletAddress.substring(walletAddress.length() - 4));
            newUser.setCreatedAt(LocalDateTime.now());
            log.info("Tạo user mới từ blockchain sync: {}", walletAddress);
            return userRepository.save(newUser);
        });

    // 2. Kiểm tra trùng (giữ nguyên)
    String contractAddr = (dto.getContractAddress() != null && !dto.getContractAddress().isBlank())
            ? dto.getContractAddress()
            : "0x7Ac2FF9b8B4F8c0eF3dE6c8728B7BE880563bC2C";

    if (nftRepository.existsByTokenIdAndContractAddress(
            Long.parseLong(dto.getTokenId().toString()), contractAddr)) {
        log.info("NFT #{} đã tồn tại trong DB, bỏ qua sync", dto.getTokenId());
        return;
    }

    // 3. Tạo NFT
    Nft nft = new Nft();
    nft.setTokenId(Long.parseLong(dto.getTokenId().toString()));
    nft.setContractAddress(contractAddr);
    nft.setCreator(user);
    nft.setOwner(user);
    nft.setImageUrl(dto.getImageUrl());
    nft.setMetadataUrl(dto.getMetadataUrl());
    nft.setMintedAt(LocalDateTime.now());
    nft.setIsForSale(false);
    nft.setPrice(dto.getPrice());

    // Prefer explicit name sent from frontend. If not present, fall back to metadata extraction.
    String resolvedName = null;
    if (dto.getName() != null && !dto.getName().isBlank()) {
        resolvedName = dto.getName();
    } else {
        resolvedName = extractNameFromMetadata(dto.getMetadataUrl(), dto);
    }
    nft.setName(resolvedName);
    nft.setDescription(dto.getDescription() != null ? dto.getDescription() : "Minted from blockchain");

   Set<Long> categoryIdsToAssign = new HashSet<>();

// Ưu tiên 1: Dùng categoryIds từ DTO (nếu có)
if (dto.getCategoryIds() != null && !dto.getCategoryIds().isEmpty()) {
    categoryIdsToAssign.addAll(dto.getCategoryIds());
    log.info("Sync dùng categoryIds: {}", dto.getCategoryIds());
}
// Ưu tiên 2: Dùng tên category (nếu có)
else if (dto.getCategory() != null && !dto.getCategory().trim().isEmpty()) {
    String catName = dto.getCategory().trim().toLowerCase();

    Category category = categoryRepository.findByNameIgnoreCase(catName)
        .orElseGet(() -> {
            Category newCat = new Category();  // KHÔNG DÙNG BUILDER!
            newCat.setName(catName);
            log.info("Tạo category mới: {}", catName);
            return categoryRepository.save(newCat);
        });

    categoryIdsToAssign.add(category.getId());
    log.info("Gán category từ tên: {}", catName);
}

// Lưu NFT trước để có ID
Nft savedNft = nftRepository.save(nft);

// Gán vào bảng trung gian – CHỈ INSERT ID THÔI!
for (Long catId : categoryIdsToAssign) {
    NftCategory link = new NftCategory(savedNft.getId(), catId);
    nftCategoryRepository.save(link);
}
    log.info("Đã sync thành công NFT #{} thuộc về wallet {}", dto.getTokenId(), walletAddress);
}
        private String extractNameFromMetadata(String metadataUrl, NftDTO dto) {
        if (metadataUrl == null) {
            return "NFT #" + dto.getTokenId();
        }

        try {
            // 1) Inline base64 JSON (data:application/json;base64,...)
            if (metadataUrl.startsWith("data:application/json;base64,")) {
                String base64 = metadataUrl.split(",")[1];
                String json = new String(java.util.Base64.getDecoder().decode(base64));
                var matcher = java.util.regex.Pattern.compile("\"name\"\\s*:\\s*\"([^\"]+)\"").matcher(json);
                return matcher.find() ? matcher.group(1) : "Unnamed NFT #" + dto.getTokenId();
            }

            if (metadataUrl.startsWith("http://") || metadataUrl.startsWith("https://")) {
                try (java.io.InputStream in = new java.net.URL(metadataUrl).openStream();
                     java.io.BufferedReader reader = new java.io.BufferedReader(new java.io.InputStreamReader(in))) {
                    StringBuilder sb = new StringBuilder();
                    String line;
                    while ((line = reader.readLine()) != null) {
                        sb.append(line);
                    }
                    String json = sb.toString();
                    var matcher = java.util.regex.Pattern.compile("\"name\"\\s*:\\s*\"([^\"]+)\"").matcher(json);
                    if (matcher.find()) return matcher.group(1);
                } catch (Exception ex) {
                    log.warn("Không thể fetch metadata từ URL: {}", metadataUrl);
                }
            }

            return "NFT #" + dto.getTokenId();
        } catch (Exception e) {
            return "NFT #" + dto.getTokenId();
        }
    }
    public List<NftSummaryDTO> getNftsByOwnerWallet(String walletAddress) {
        return nftRepository.findByOwnerWalletAddress(walletAddress.toLowerCase().trim())
                .stream()
                .map(nftMapper::toSummary)
                .toList();
    }
}
