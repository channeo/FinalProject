package com.nftmarketplace.backend.repository.jpa;

import com.nftmarketplace.backend.domain.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByWalletAddress(String walletAddress);
    boolean existsByEmail(String email);          // để check trùng email

    Optional<User> findByEmail(String email);     // login dùng sau này

}
