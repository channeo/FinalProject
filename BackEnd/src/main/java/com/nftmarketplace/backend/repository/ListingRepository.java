package com.nftmarketplace.backend.repository;

import com.nftmarketplace.backend.domain.Listing;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ListingRepository extends JpaRepository<Listing, Long> {
    boolean existsByNftIdAndStatus(Long nftId, Listing.Status status);
    @Query("""
        SELECT l
        FROM Listing l
        JOIN l.nft n
        JOIN l.seller s
        WHERE (:nftName      IS NULL OR LOWER(n.name) LIKE LOWER(CONCAT('%', :nftName, '%')))
          AND (:sellerWallet IS NULL OR s.walletAddress = :sellerWallet)
          AND (:status       IS NULL OR l.status = :status)
          AND (:minPrice     IS NULL OR l.price >= :minPrice)
          AND (:maxPrice     IS NULL OR l.price <= :maxPrice)
        """)
    Page<Listing> filter(
            @Param("nftName") String nftName,
            @Param("sellerWallet") String sellerWallet,
            @Param("status") Listing.Status status,          // enum Listing.Status
            @Param("minPrice") Double minPrice,
            @Param("maxPrice") Double maxPrice,
            Pageable pageable
    );
}
