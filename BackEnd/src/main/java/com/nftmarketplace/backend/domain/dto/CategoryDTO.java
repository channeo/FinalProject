package com.nftmarketplace.backend.domain.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter @Setter
public class CategoryDTO {
    private Long id;
    @NotBlank(message = "category name khong duoc de trong")
    private String name;          // Art, Music, Game, ...
    private List<String> nftDescriptions;
    private Integer nftCount;     // số NFT trong category (computed)
}

