package com.nftmarketplace.backend.repository.jpa;

import com.nftmarketplace.backend.domain.Listing;

import java.util.List;
import java.util.Optional;
import com.nftmarketplace.backend.domain.Listing.Status;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
public interface ListingRepository extends JpaRepository<Listing, Long> {
    List<Listing> findByStatus(Status status);

    Optional<Listing> findByNftTokenIdAndStatus(Long tokenId, Status status);

    Optional<Listing> findByNftTokenId(Long tokenId);

    boolean existsByNftTokenIdAndStatus(Long tokenId, Status status);

    List<Listing> findByStatusIn(List<Status> statuses);

    @Query("SELECT l FROM Listing l WHERE l.nft.tokenId = :tokenId")
    Optional<Listing> findByTokenId(@Param("tokenId") Long tokenId);
    List<Listing> findBySellerIdAndStatus(Long sellerId, Listing.Status status);
    
    @Modifying
    @Query("UPDATE Listing l SET l.status = 'cancelled' WHERE l.nft.tokenId = :tokenId")
    int cancelByNftTokenId(@Param("tokenId") Long tokenId);
}
