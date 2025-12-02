package com.nftmarketplace.backend.repository;

import com.nftmarketplace.backend.domain.LiquidityPool;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface LiquidityPoolRepository extends JpaRepository<LiquidityPool, Long> {
    Optional<LiquidityPool> findByPoolAddress(String poolAddress);
    boolean existsByPoolAddress(String poolAddress);
}
