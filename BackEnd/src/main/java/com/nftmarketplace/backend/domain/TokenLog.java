package com.nftmarketplace.backend.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "token_logs")
@Getter
@Setter
@NoArgsConstructor
public class TokenLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "pool_id")
    private LiquidityPool liquidityPool;

    @Column(name = "token_id")
    private Long tokenId;

    @Column(name = "price_usd")
    private Double priceUsd;

    @Column(name = "day")
    private LocalDate day;

    @Column(name = "created_at")
    private LocalDateTime createdAt;
}

