package com.nftmarketplace.backend.repository.jpa;

import com.nftmarketplace.backend.domain.TokenLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TokenLogRepository extends JpaRepository<TokenLog, Long> {

    Optional<TokenLog> findByLiquidityPoolIdAndTokenIdAndDay(
            Long poolId,
            Long tokenId,
            LocalDate day
    );

    List<TokenLog> findByTokenIdAndDayBetweenOrderByDayAsc(
            Long tokenId,
            LocalDate from,
            LocalDate to
    );

    List<TokenLog> findTop2ByTokenIdOrderByDayDesc(Long tokenId);

    Optional<TokenLog> findTop1ByTokenIdOrderByDayDesc(Long tokenId);
}

