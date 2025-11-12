package com.nftmarketplace.backend.domain;


import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.search.mapper.pojo.mapping.definition.annotation.FullTextField;
import org.hibernate.search.mapper.pojo.mapping.definition.annotation.Indexed;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Entity
@Indexed
@Table(name = "nfts")
@Getter
@Setter
@NoArgsConstructor
public class Nft {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "token_id")
    private Long tokenId;

    @Column(name = "contract_address")
    private String contractAddress;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id")

    private User owner;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "creator_id")
    private User creator;

    @FullTextField
    private String name;
    @FullTextField
    private String description;

    @Column(name = "image_url")
    private String imageUrl;

    @FullTextField
    private String attributes;

    @Column(name = "metadata_url")
    private String metadataUrl;

    private Double price;

    @Column(name = "is_for_sale")
    private Boolean isForSale;

    @Column(name = "minted_at")
    private LocalDateTime mintedAt;

    @OneToMany(mappedBy = "nft")
    private List<Listing> listings;

    @ManyToMany
    @JoinTable(
            name = "nft_categories",
            joinColumns = @JoinColumn(name = "nft_id"),
            inverseJoinColumns = @JoinColumn(name = "category_id")
    )
    private Set<Category> categories;
}
