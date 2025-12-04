package com.nftmarketplace.backend.domain.dto.nft;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor  
public class NftSummaryDTO {
    private Long id;
    private String name;
    private Long tokenId;                    
    private String imageUrl;
    private Double price;
    private String ownerWallet;
    private List<String> category;
    private Boolean forSale = false;
    private Long listingId;
    public Boolean getForSale() { return forSale != null && forSale; }
    public void setForSale(Boolean forSale) { this.forSale = forSale; }

    public Long getListingId() { return listingId; }
    public void setListingId(Long listingId) { this.listingId = listingId; }
}