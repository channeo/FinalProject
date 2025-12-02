package com.nftmarketplace.backend.repository;

import com.nftmarketplace.backend.domain.Nft;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface NftRepository extends JpaRepository<Nft, Long> {
    @Query("""
        SELECT DISTINCT n
        FROM Nft n
        LEFT JOIN n.categories c
        WHERE n.isForSale = true
          AND (:name IS NULL OR LOWER(n.name) LIKE LOWER(CONCAT('%', :name, '%')))
          AND (:category IS NULL OR LOWER(c.name) LIKE LOWER(CONCAT('%', :category, '%')))
          AND (:ownerWallet IS NULL OR n.owner.walletAddress = :ownerWallet)
          AND (:minPrice IS NULL OR n.price >= :minPrice)
          AND (:maxPrice IS NULL OR n.price <= :maxPrice)
        """)
    Page<Nft> filter(
            @Param("name") String name,
            @Param("category") String category,
            @Param("ownerWallet") String ownerWallet,
            @Param("minPrice") Double minPrice,
            @Param("maxPrice") Double maxPrice,
            Pageable pageable
    );
}
