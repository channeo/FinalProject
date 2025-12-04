package com.nftmarketplace.backend.domain.mapper;

import java.io.Serializable;

import jakarta.persistence.*;
import lombok.*;
import java.util.Objects;
@Embeddable
public class NftCategoryId implements Serializable {

    private Long nftId;
    private Long categoryId;

    // =============== Constructor rỗng (bắt buộc) ===============
    public NftCategoryId() {
    }

    // =============== Constructor có tham số (tùy chọn nhưng tiện) ===============
    public NftCategoryId(Long nftId, Long categoryId) {
        this.nftId = nftId;
        this.categoryId = categoryId;
    }

    // =============== Getter & Setter (bắt buộc) ===============
    public Long getNftId() {
        return nftId;
    }

    public void setNftId(Long nftId) {
        this.nftId = nftId;
    }

    public Long getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(Long categoryId) {
        this.categoryId = categoryId;
    }
    // getter, setter, equals, hashCode (Lombok hoặc viết tay)
    @Override public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        NftCategoryId that = (NftCategoryId) o;
        return Objects.equals(nftId, that.nftId) && 
               Objects.equals(categoryId, that.categoryId);}
    @Override
    public int hashCode() {
        return Objects.hash(nftId, categoryId);
    }
}