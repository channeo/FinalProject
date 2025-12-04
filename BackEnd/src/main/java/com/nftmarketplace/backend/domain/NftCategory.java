package com.nftmarketplace.backend.domain;
import java.io.Serializable;

import com.nftmarketplace.backend.domain.mapper.NftCategoryId;

import jakarta.persistence.*;
import lombok.*;
@Entity
@Table(name = "nft_categories")
@IdClass(NftCategoryId.class)
@Getter @Setter @NoArgsConstructor
public class NftCategory {

    @Id
    @Column(name = "nft_id")
    private Long nftId;

    @Id
    @Column(name = "category_id")
    private Long categoryId;

    public NftCategory(Long nftId, Long categoryId) {
        this.nftId = nftId;
        this.categoryId = categoryId;
    }
}