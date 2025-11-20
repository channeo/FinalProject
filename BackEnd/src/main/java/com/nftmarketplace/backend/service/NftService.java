package com.nftmarketplace.backend.service;

import com.nftmarketplace.backend.domain.Category;
import com.nftmarketplace.backend.domain.Nft;
import com.nftmarketplace.backend.domain.User;
import com.nftmarketplace.backend.domain.dto.nft.NftDTO;
import com.nftmarketplace.backend.domain.dto.nft.NftSummaryDTO;
import com.nftmarketplace.backend.domain.dto.nft.NftUpdateDTO;
import com.nftmarketplace.backend.domain.mapper.NftMapper;
import com.nftmarketplace.backend.repository.jpa.CategoryRepository;
import com.nftmarketplace.backend.repository.jpa.NftRepository;
import com.nftmarketplace.backend.repository.jpa.UserRepository;
import com.nftmarketplace.backend.repository.query.NftQueryRepository;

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

    private final CategoryRepository categoryRepository;
    public NftDTO create(NftDTO dto) {
        //category là obtionnal tránh findAllById sẽ bị null khi không truyền id của category =>> null
        Set<Category> categories = new HashSet<>();
        if (dto.getCategoryIds() != null && !dto.getCategoryIds().isEmpty()) {
            categories.addAll(categoryRepository.findAllById(dto.getCategoryIds()));
        }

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

    public NftDTO update(Long id, NftUpdateDTO dto) {

        Nft nft = nftRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("NFT not found"));

        Set<Category> categories = null;
        if (dto.getCategoryIds() != null) {
            categories = new HashSet<>(categoryRepository.findAllById(dto.getCategoryIds()));
        }

        nftMapper.updateEntity(dto, nft, categories);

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

}
