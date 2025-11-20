package com.nftmarketplace.backend.domain.dto.nft;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

import java.util.Set;

@Getter
@Setter
public class NftUpdateDTO {

    @NotBlank(message = "Tên NFT không được để trống")
    private String name;

    private String description;
    private String imageUrl;
    private String attributes;
    private String metadataUrl;

    @Min(value = 0, message = "Price >= 0")
    private Double price;

    private Boolean isForSale;

    private Set<Long> categoryIds;
}
