package com.nftmarketplace.backend.repository.search;

import com.nftmarketplace.backend.domain.Nft;

import java.util.List;

public interface NftSearchRepository {
    List<Nft> searchByKeyword(String keyword);
}
