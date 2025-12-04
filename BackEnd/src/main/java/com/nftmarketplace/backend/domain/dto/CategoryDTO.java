package com.nftmarketplace.backend.domain.dto;

import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter @Setter
public class CategoryDTO {
    private Long id;
    private String name;          // Art, Music, Game, ...
         // số NFT trong category (computed)
}

