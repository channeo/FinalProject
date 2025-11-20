package com.nftmarketplace.backend.web.rest;

import com.nftmarketplace.backend.domain.dto.LiquidityPoolDTO;
import com.nftmarketplace.backend.service.LiquidityPoolService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/liquidity-pools")
@RequiredArgsConstructor
public class LiquidityPoolResource {

    private final LiquidityPoolService liquidityPoolService;

    // FE: list tất cả pool
    @GetMapping
    public List<LiquidityPoolDTO> getAll() {
        return liquidityPoolService.getAll();
    }

    @GetMapping("/{id}")
    public LiquidityPoolDTO getById(@PathVariable Long id) {
        return liquidityPoolService.getById(id);
    }

    // DEV / Web3 listener test: create pool from event
    @PostMapping("/test/create")
    public LiquidityPoolDTO testCreatePool(
            @RequestParam String poolAddress,
            @RequestParam String token0Address,
            @RequestParam String token1Address,
            @RequestParam String token0Name,
            @RequestParam String token1Name,
            @RequestParam(required = false) Integer feeTier
    ) {
        return liquidityPoolService.createFromEvent(
                poolAddress, token0Address, token1Address, token0Name, token1Name, feeTier
        );
    }

    // DEV / cron test: update reserves
    @PutMapping("/test/{poolAddress}/sync-reserves")
    public LiquidityPoolDTO syncReserves(
            @PathVariable String poolAddress,
            @RequestParam Double reserve0,
            @RequestParam Double reserve1,
            @RequestParam Double lpTokenSupply
    ) {
        return liquidityPoolService.updateReserves(poolAddress, reserve0, reserve1, lpTokenSupply);
    }
}
