package com.nftmarketplace.backend.domain.dto.nft;

import lombok.Getter;
import lombok.Setter;
import java.time.LocalDateTime;
import java.util.Set;

@Getter
@Setter
public class NftDTO {
    private Long id;
    private Long tokenId;
    private String contractAddress;
    private String name;
    private String description;
    private String imageUrl;
    private String attributes;
    private String metadataUrl;
    private Double price;
    private Boolean isForSale;
    private LocalDateTime mintedAt;

    // chỉ giữ ID quan hệ – không thêm thông tin từ bảng khác
    private Long ownerId;
    private Long creatorId;

    private Set<Long> categoryIds;
}

