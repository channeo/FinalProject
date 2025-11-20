package com.nftmarketplace.backend.domain.mapper;

import com.nftmarketplace.backend.domain.TransactionLog;
import com.nftmarketplace.backend.domain.User;
import com.nftmarketplace.backend.domain.dto.TransactionLogDTO;
import org.springframework.stereotype.Component;

@Component
public class TransactionLogMapper {

    public TransactionLogDTO toDto(TransactionLog entity) {
        TransactionLogDTO dto = new TransactionLogDTO();
        dto.setId(entity.getId());
        dto.setUserId(entity.getUser() != null ? entity.getUser().getId() : null);
        dto.setTxHash(entity.getTxHash());
        dto.setType(entity.getType() != null ? entity.getType().name() : null);
        dto.setAmount(entity.getAmount());
        dto.setTokenAddress(entity.getTokenAddress());
        dto.setRelatedId(entity.getRelatedId());
        dto.setBlockNumber(entity.getBlockNumber());
        dto.setStatus(entity.getStatus() != null ? entity.getStatus().name() : null);
        dto.setCreatedAt(entity.getCreatedAt());
        return dto;
    }

    // Dùng khi BE nhận DTO (test/dev), không để FE điều khiển type/status...
    public TransactionLog toEntity(TransactionLogDTO dto, User user) {
        TransactionLog entity = new TransactionLog();

        entity.setUser(user);
        entity.setTxHash(dto.getTxHash());
        entity.setAmount(dto.getAmount());
        entity.setTokenAddress(dto.getTokenAddress());
        entity.setRelatedId(dto.getRelatedId());

        // BE sẽ set type/status/blockNumber/createdAt
        entity.setType(null);
        entity.setStatus(null);
        entity.setBlockNumber(null);
        entity.setCreatedAt(null);

        return entity;
    }
}
