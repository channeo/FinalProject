package com.nftmarketplace.backend.repository.jpa;

import com.nftmarketplace.backend.domain.LpPosition;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LpPositionRepository extends JpaRepository<LpPosition, Long> {
    List<LpPosition> findByUser_IdAndWithdrawnFalse(Long userId);
    List<LpPosition> findByPool_IdAndWithdrawnFalse(Long poolId);
}
