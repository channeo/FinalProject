package com.nftmarketplace.backend.repository.jpa;

import com.nftmarketplace.backend.domain.Nft;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface NftRepository extends JpaRepository<Nft, Long> {
    java.util.Optional<Nft> findByTokenId(Long tokenId);
    boolean existsByTokenIdAndContractAddress(Long tokenId, String contractAddress);
    List<Nft> findByOwnerWalletAddress(String walletAddress);
}
