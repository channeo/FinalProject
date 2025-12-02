package com.nftmarketplace.backend.service;

import com.nftmarketplace.backend.domain.Listing;
import com.nftmarketplace.backend.domain.Nft;
import com.nftmarketplace.backend.domain.User;
import com.nftmarketplace.backend.domain.dto.ListingDTO;
import com.nftmarketplace.backend.domain.mapper.ListingMapper;
import com.nftmarketplace.backend.repository.ListingRepository;
import com.nftmarketplace.backend.repository.NftRepository;
import com.nftmarketplace.backend.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import org.apache.coyote.BadRequestException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ListingService {

    private final ListingRepository listingRepository;
    private final NftRepository nftRepository;
    private final UserRepository userRepository;
    private final ListingMapper listingMapper;

    // CREATE
    public ListingDTO create(ListingDTO dto) {
        Nft nft = nftRepository.findById(dto.getNftId())
                .orElseThrow(() -> new RuntimeException("NFT not found"));
        User seller = userRepository.findByWalletAddress(dto.getSellerWallet())
                .orElseThrow(() -> new RuntimeException("Seller not found"));
        // 1. Chỉ owner hiện tại mới được rao bán
        if (nft.getOwner() == null || !nft.getOwner().getId().equals(seller.getId())) {
            throw new RuntimeException("Only current owner can list this NFT");
        }

        // 2. Một NFT chỉ có 1 listing active
        boolean existsActive = listingRepository.existsByNftIdAndStatus(
                nft.getId(),
                Listing.Status.active
        );
        if (existsActive) {
            throw new RuntimeException("This NFT already has an active listing");
        }
        Listing listing = listingMapper.toEntity(dto, nft, seller);
        listing.setListedAt(LocalDateTime.now());
        listing.setStatus(Listing.Status.active);
        Listing saved = listingRepository.save(listing);
        return listingMapper.toDto(saved);
    }

    // GET ALL
    public List<ListingDTO> getAll() {
        return listingRepository.findAll()
                .stream()
                .map(listingMapper::toDto)
                .collect(Collectors.toList());
    }

    // GET BY ID
    public ListingDTO getById(Long id) {
        Listing listing = listingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Listing not found"));
        return listingMapper.toDto(listing);
    }

    // UPDATE
    public ListingDTO update(Long id, ListingDTO dto) {
        Listing listing = listingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Listing not found"));


        // 1) KHÔNG cho đổi NFT
        if (!listing.getNft().getId().equals(dto.getNftId())) {
            throw new RuntimeException("NFT of this listing cannot be changed");
        }

        // 2) KHÔNG cho đổi seller
        if (!listing.getSeller().getWalletAddress().equals(dto.getSellerWallet())) {
            throw new RuntimeException("Seller of this listing cannot be changed");
        }
        listing.setPrice(dto.getPrice());
        listing.setCurrency(dto.getCurrency());

        if (dto.getStatus() != null) {
            Listing.Status newStatus = Listing.Status.valueOf(dto.getStatus());

            // nếu chuyển từ active → sold thì set thời gian bán
            if (newStatus == Listing.Status.sold && listing.getStatus() != Listing.Status.sold) {
                listing.setSoldAt(LocalDateTime.now());
            }

            // nếu chuyển lại active/cancelled thì bỏ soldAt
            if (newStatus != Listing.Status.sold) {
                listing.setSoldAt(null);
            }

            listing.setStatus(newStatus);
        }



        Listing saved = listingRepository.save(listing);
        return listingMapper.toDto(saved);
    }

    // DELETE
    public void delete(Long id) {
        if (!listingRepository.existsById(id))
            throw new RuntimeException("Listing not found");
        listingRepository.deleteById(id);
    }
    public Page<ListingDTO> filter(String nftName,
                                   String sellerWallet,
                                   String status,
                                   Double minPrice,
                                   Double maxPrice,
                                   Pageable pageable
                                   ) throws BadRequestException {
        Listing.Status statusEnum = null;
        if (status != null && !status.isBlank()) {

            statusEnum = Listing.Status.valueOf(status);
        }

        Page<Listing> page = listingRepository.filter(
                nftName,
                sellerWallet,
                statusEnum,
                minPrice,
                maxPrice,
                pageable
        );

        return page.map(listingMapper::toDto);
    }
}
