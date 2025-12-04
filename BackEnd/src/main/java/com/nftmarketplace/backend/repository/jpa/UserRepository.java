package com.nftmarketplace.backend.repository.jpa;

import com.nftmarketplace.backend.domain.User;
import com.nftmarketplace.backend.domain.dto.nft.NftSummaryDTO;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);

    boolean existsByUsernameAndIdNot(String username, Long id);

    Boolean existsByUsername(String username);

    Boolean existsByEmail(String email);

    Boolean existsByWalletAddress(String walletAddress);

    Optional<User> findByWalletAddress(String walletAddress);

    Optional<User> findByPasswordResetToken(String token);
}
