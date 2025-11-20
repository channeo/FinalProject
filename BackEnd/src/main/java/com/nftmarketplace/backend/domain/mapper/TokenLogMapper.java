package com.nftmarketplace.backend.domain.mapper;

import com.nftmarketplace.backend.domain.TokenLog;
import com.nftmarketplace.backend.domain.dto.TokenLogDTO;
import org.springframework.stereotype.Component;

@Component
public class TokenLogMapper {

    public TokenLogDTO toDto(TokenLog entity) {
        if (entity == null) return null;

        TokenLogDTO dto = new TokenLogDTO();
        dto.setId(entity.getId());
        dto.setPoolId(entity.getLiquidityPool().getId());
        dto.setTokenId(entity.getTokenId());
        dto.setPriceUsd(entity.getPriceUsd());
        dto.setDay(entity.getDay());
        dto.setCreatedAt(entity.getCreatedAt());
        return dto;
    }
}

