package com.nftmarketplace.backend.repository;

import com.nftmarketplace.backend.domain.Nft;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface UserProfileQueryRepository extends Repository<Nft, Long> {
    // NFT user là creator
    @Query("""
        SELECT n 
        FROM Nft n
        WHERE n.creator.id = :userId
        """)
    List<Nft> findCreatedNfts(@Param("userId") Long userId);

    // NFT user đang sở hữu
    @Query("""
        SELECT n 
        FROM Nft n
        WHERE n.owner.id = :userId
        """)
    List<Nft> findOwnedNfts(@Param("userId") Long userId);

    // NFT user đang đem bán (Listing ACTIVE)
    @Query("""
        SELECT DISTINCT n
        FROM Nft n
        JOIN n.listings l
        WHERE l.seller.id = :userId
          AND l.status = com.nftmarketplace.backend.domain.Listing.Status.active
        """)
    List<Nft> findListedNfts(@Param("userId") Long userId);
}
