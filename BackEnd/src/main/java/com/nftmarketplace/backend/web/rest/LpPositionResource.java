package com.nftmarketplace.backend.web.rest;

import com.nftmarketplace.backend.domain.dto.LpPositionDTO;
import com.nftmarketplace.backend.service.LpPositionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/lp-positions")
@RequiredArgsConstructor
public class LpPositionResource {

    private final LpPositionService lpPositionService;

    // FE: My Positions
    @GetMapping("/user/{userId}")
    public List<LpPositionDTO> getUserPositions(@PathVariable Long userId) {
        return lpPositionService.getUserActivePositions(userId);
    }

    // FE: Positions trong 1 pool
    @GetMapping("/pool/{poolId}")
    public List<LpPositionDTO> getPoolPositions(@PathVariable Long poolId) {
        return lpPositionService.getPoolActivePositions(poolId);
    }

    // DEV: giả lập Add Liquidity từ Web3
    @PostMapping("/test/add")
    public LpPositionDTO testAddLiquidity(
            @RequestParam Long userId,
            @RequestParam Long poolId,
            @RequestParam Double lpTokens,
            @RequestParam Double amount0,
            @RequestParam Double amount1
    ) {
        return lpPositionService.addLiquidity(userId, poolId, lpTokens, amount0, amount1);
    }

    // DEV: giả lập Remove Liquidity
    @PutMapping("/test/{positionId}/withdraw")
    public LpPositionDTO testWithdraw(@PathVariable Long positionId) {
        return lpPositionService.markWithdrawn(positionId);
    }
}

