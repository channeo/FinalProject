package com.nftmarketplace.backend.repository;

import com.nftmarketplace.backend.domain.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;

public interface OrderRepository extends JpaRepository<Order, Long> {
    @Query("""
    SELECT o
    FROM Order o
    JOIN o.buyer   b
    JOIN o.listing l
    WHERE (:buyerWallet IS NULL OR b.walletAddress = :buyerWallet)
      AND (:status       IS NULL OR o.status = :status)
      AND (:from        IS NULL OR o.createdAt >= :from)
      AND (:to          IS NULL OR o.createdAt <= :to)
      AND (:minPrice    IS NULL OR o.price >= :minPrice)
      AND (:maxPrice    IS NULL OR o.price <= :maxPrice)
    """)
    Page<Order> filter(
            @Param("buyerWallet") String buyerWallet,
            @Param("status") Order.Status status,    // enum: pending/completed/failed
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to,
            @Param("minPrice") Double minPrice,
            @Param("maxPrice") Double maxPrice,
            Pageable pageable
    );

}
