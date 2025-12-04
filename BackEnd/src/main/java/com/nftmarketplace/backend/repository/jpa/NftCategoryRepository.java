package com.nftmarketplace.backend.repository.jpa;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.nftmarketplace.backend.domain.NftCategory;
import com.nftmarketplace.backend.domain.mapper.NftCategoryId;

@Repository
public interface NftCategoryRepository extends JpaRepository<NftCategory, NftCategoryId> {
    void deleteByNftId(Long nftId);
}