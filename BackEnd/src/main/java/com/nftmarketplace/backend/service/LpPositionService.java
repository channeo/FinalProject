package com.nftmarketplace.backend.service;

import com.nftmarketplace.backend.domain.LiquidityPool;
import com.nftmarketplace.backend.domain.LpPosition;
import com.nftmarketplace.backend.domain.User;
import com.nftmarketplace.backend.domain.dto.LpPositionDTO;
import com.nftmarketplace.backend.domain.mapper.LpPositionMapper;
import com.nftmarketplace.backend.repository.jpa.LiquidityPoolRepository;
import com.nftmarketplace.backend.repository.jpa.LpPositionRepository;
import com.nftmarketplace.backend.repository.jpa.UserRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LpPositionService {

    private final LpPositionRepository lpPositionRepository;
    private final LiquidityPoolRepository liquidityPoolRepository;
    private final UserRepository userRepository;
    private final LpPositionMapper lpPositionMapper;

    // Add Liquidity: sau contract.mint(lpTokens)
    public LpPositionDTO addLiquidity(Long userId,
                                      Long poolId,
                                      Double lpTokens,
                                      Double amount0,
                                      Double amount1) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        LiquidityPool pool = liquidityPoolRepository.findById(poolId)
                .orElseThrow(() -> new RuntimeException("Pool not found"));

        // cập nhật pool: lp_token_supply tăng
        pool.setLpTokenSupply(pool.getLpTokenSupply() + lpTokens);
        liquidityPoolRepository.save(pool);

        // share_percent = lpTokens / pool.lp_token_supply * 100 theo tài liệu
        double sharePercent = (lpTokens / pool.getLpTokenSupply()) * 100.0;

        LpPosition pos = new LpPosition();
        pos.setUser(user);
        pos.setPool(pool);
        pos.setLpTokens(lpTokens);
        pos.setAmount0Deposited(amount0);
        pos.setAmount1Deposited(amount1);
        pos.setSharePercent(sharePercent);
        pos.setDepositedAt(LocalDateTime.now());
        pos.setWithdrawn(false);

        return lpPositionMapper.toDto(lpPositionRepository.save(pos));
    }

    // Remove: withdrawn=true, (tính returned phía ngoài hoặc bổ sung field nếu muốn)
    public LpPositionDTO markWithdrawn(Long positionId) {
        LpPosition pos = lpPositionRepository.findById(positionId)
                .orElseThrow(() -> new RuntimeException("Position not found"));

        pos.setWithdrawn(true);
        return lpPositionMapper.toDto(lpPositionRepository.save(pos));
    }

    // "My Positions" table
    public List<LpPositionDTO> getUserActivePositions(Long userId) {
        return lpPositionRepository.findByUser_IdAndWithdrawnFalse(userId).stream()
                .map(lpPositionMapper::toDto)
                .toList();
    }

    public List<LpPositionDTO> getPoolActivePositions(Long poolId) {
        return lpPositionRepository.findByPool_IdAndWithdrawnFalse(poolId).stream()
                .map(lpPositionMapper::toDto)
                .toList();
    }
}

