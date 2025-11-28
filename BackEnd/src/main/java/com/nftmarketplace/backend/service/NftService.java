package com.nftmarketplace.backend.service;

import com.nftmarketplace.backend.domain.Category;
import com.nftmarketplace.backend.domain.Nft;
import com.nftmarketplace.backend.domain.User;
import com.nftmarketplace.backend.domain.dto.nft.NftDTO;
import com.nftmarketplace.backend.domain.dto.nft.NftSummaryDTO;
import com.nftmarketplace.backend.domain.mapper.NftMapper;
import com.nftmarketplace.backend.repository.jpa.CategoryRepository;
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
        if (walletAddress == null || walletAddress.isBlank()) {
            throw new IllegalArgumentException("Owner wallet address is required");
        }
       

        // 2. Tìm user theo wallet TRƯỚC – ưu tiên user đã đăng ký tay (id=2, id=3,...)
        User user = userRepository.findByWalletAddress(walletAddress)
            .orElseGet(() -> {
                // Nếu không tìm thấy → mới tạo user tự động (chỉ xảy ra lần đầu)
                User newUser = new User();
                newUser.setWalletAddress(walletAddress);
                newUser.setUsername(walletAddress.substring(0, 6) + "..." + walletAddress.substring(walletAddress.length() - 4));
                newUser.setCreatedAt(LocalDateTime.now());
                // Có thể set avatar mặc định nếu muốn
                // newUser.setAvatarUrl("https://api.dicebear.com/7.x/identicon/svg?seed=" + walletAddress);
                log.info("Tạo user mới từ blockchain sync: {}", walletAddress);
                return userRepository.save(newUser);
            });

        // 3. Kiểm tra NFT đã tồn tại chưa (dựa vào tokenId + contract)
        if (nftRepository.existsByTokenIdAndContractAddress(
                Long.parseLong(dto.getTokenId().toString()),
                dto.getContractAddress() != null ? dto.getContractAddress() : "0xYOUR_CONTRACT_HERE")) {
            log.info("NFT #{} đã tồn tại trong DB, bỏ qua sync", dto.getTokenId());
            return;
        }

        // 4. Tạo NFT mới
        Nft nft = new Nft();
        nft.setTokenId(Long.parseLong(dto.getTokenId().toString()));
        
        // Contract address: ưu tiên từ DTO, nếu không có thì dùng mặc định
        String contractAddr = (dto.getContractAddress() != null && !dto.getContractAddress().isBlank())
                ? dto.getContractAddress()
                : "0x7Ac2FF9b8B4F8c0eF3dE6c8728B7BE880563bC2C"; // THAY BẰNG CONTRACT THẬT CỦA ANH
        nft.setContractAddress(contractAddr);

        // QUAN TRỌNG NHẤT: creator và owner
        nft.setCreator(user);   // Người mint = creator → không đổi mãi mãi
        nft.setOwner(user);     // Lúc mới mint thì owner = creator, sau này mua bán mới đổi owner

        nft.setImageUrl(dto.getImageUrl());
        nft.setMetadataUrl(dto.getMetadataUrl());
        nft.setMintedAt(LocalDateTime.now());
        nft.setIsForSale(false);
        nft.setPrice(null);

        // Tên NFT
        nft.setName(extractNameFromMetadata(dto.getMetadataUrl(), dto));
        nft.setDescription(dto.getDescription() != null ? dto.getDescription() : "Minted from blockchain");

        // Category
        if (dto.getCategoryIds() != null && !dto.getCategoryIds().isEmpty()) {
            Set<Category> categories = new HashSet<>(
                categoryRepository.findAllById(dto.getCategoryIds())
            );
            nft.setCategories(categories);
        }

        // Lưu vào DB
        nftRepository.save(nft);
        log.info("Đã sync thành công NFT #{} thuộc về user id={} (wallet: {})", 
                dto.getTokenId(), user.getId(), walletAddress);
    }
        private String extractNameFromMetadata(String metadataUrl,NftDTO dto) {
        if (metadataUrl == null || !metadataUrl.startsWith("data:application/json;base64,")) {
            return "NFT #" + dto.getTokenId();
        }
        try {
            String base64 = metadataUrl.split(",")[1];
            String json = new String(java.util.Base64.getDecoder().decode(base64));
            var matcher = java.util.regex.Pattern.compile("\"name\"\\s*:\\s*\"([^\"]+)\"").matcher(json);
            return matcher.find() ? matcher.group(1) : "Unnamed NFT #" + dto.getTokenId();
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
