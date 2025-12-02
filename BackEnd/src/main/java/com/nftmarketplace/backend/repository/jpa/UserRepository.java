package com.nftmarketplace.backend.repository.jpa;

import com.nftmarketplace.backend.domain.User;
import org.springframework.data.jpa.repository.JpaRepository;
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
