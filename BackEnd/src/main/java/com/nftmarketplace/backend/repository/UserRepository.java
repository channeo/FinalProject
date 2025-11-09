package com.nftmarketplace.backend.repository;
import com.nftmarketplace.backend.service.dto.UserDTO;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<UserDTO, Long> {
    Optional<UserDTO> findByEmail(String email);

    Boolean existsByUsername(String username);

    Boolean existsByEmail(String email);

    Boolean existsByWalletAddress(String walletAddress);

    Optional<UserDTO> findByWalletAddress(String walletAddress);
}
