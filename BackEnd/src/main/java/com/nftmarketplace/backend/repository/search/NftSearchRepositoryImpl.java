package com.nftmarketplace.backend.repository.search;

import com.nftmarketplace.backend.domain.Nft;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import lombok.RequiredArgsConstructor;
import org.hibernate.search.mapper.orm.Search;
import org.hibernate.search.mapper.orm.session.SearchSession;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
@RequiredArgsConstructor
public class NftSearchRepositoryImpl implements NftSearchRepository {

    @PersistenceContext
    private final EntityManager em;

    @Override
    public List<Nft> searchByKeyword(String keyword) {
        SearchSession searchSession = Search.session(em);

        return searchSession.search(Nft.class)
                .where(f -> f.simpleQueryString()
                        .fields("name", "description", "attributes")
                        .matching(keyword)
                        .defaultOperator(org.hibernate.search.engine.search.common.BooleanOperator.AND))
                .fetchHits(20); // trả tối đa 20 NFT
    }
}
