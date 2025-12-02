package com.nftmarketplace.backend.service;

import com.nftmarketplace.backend.domain.LiquidityPool;
import com.nftmarketplace.backend.domain.dto.LiquidityPoolDTO;
import com.nftmarketplace.backend.domain.mapper.LiquidityPoolMapper;
import com.nftmarketplace.backend.repository.LiquidityPoolRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class LiquidityPoolService {

    private final LiquidityPoolRepository liquidityPoolRepository;
    private final LiquidityPoolMapper liquidityPoolMapper;

    // PairCreated event → create pool
    public LiquidityPoolDTO createFromEvent(String poolAddress,
                                            String token0Address,
                                            String token1Address,
                                            String token0Name,
                                            String token1Name,
                                            Integer feeTier) {
        if(liquidityPoolRepository.existsByPoolAddress(poolAddress)){
            throw new RuntimeException("Pool already exists for this address");
        }
        LiquidityPool pool = new LiquidityPool();
        pool.setPoolAddress(poolAddress);
        pool.setToken0Address(token0Address);
        pool.setToken1Address(token1Address);
        pool.setToken0Name(token0Name);
        pool.setToken1Name(token1Name);
        pool.setReserve0(0.0);
        pool.setReserve1(0.0);
        pool.setLpTokenSupply(0.0);
        pool.setFeeTier(feeTier != null ? feeTier : 3000);
        pool.setCreatedAt(LocalDateTime.now());

        return liquidityPoolMapper.toDto(liquidityPoolRepository.save(pool));
    }

    // Cron sync reserves theo tài liệu
    public LiquidityPoolDTO updateReserves(String poolAddress,
                                           Double reserve0,
                                           Double reserve1,
                                           Double lpTokenSupply) {
        LiquidityPool pool = liquidityPoolRepository.findByPoolAddress(poolAddress)
                .orElseThrow(() -> new RuntimeException("Pool not found"));

        if (reserve0 < 0 || reserve1 < 0 || lpTokenSupply < 0) {
            throw new RuntimeException("Reserves and LP token supply cannot be negative");
        }
        pool.setReserve0(reserve0);
        pool.setReserve1(reserve1);
        pool.setLpTokenSupply(lpTokenSupply);

        return liquidityPoolMapper.toDto(liquidityPoolRepository.save(pool));
    }

    public List<LiquidityPoolDTO> getAll() {
        return liquidityPoolRepository.findAll().stream()
                .map(liquidityPoolMapper::toDto)
                .toList();
    }

    public LiquidityPoolDTO getById(Long id) {
        return liquidityPoolRepository.findById(id)
                .map(liquidityPoolMapper::toDto)
                .orElseThrow(() -> new RuntimeException("Pool not found"));
    }
}

