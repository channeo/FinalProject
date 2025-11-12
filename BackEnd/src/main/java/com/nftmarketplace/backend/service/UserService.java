package com.nftmarketplace.backend.service;

import com.nftmarketplace.backend.service.dto.*;
import com.nftmarketplace.backend.repository.UserRepository;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.Optional;


@Service
public class UserService {
    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, BCryptPasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Đăng ký user mới
    public UserDTO register(UserDTO user) {
        user.setPasswordHash(passwordEncoder.encode(user.getPasswordHash()));
        return userRepository.save(user);
    }

    // Đăng nhập: trả về Optional<User> nếu email tồn tại và password khớp
    public Optional<UserDTO> login(String email, String rawPassword) {
        Optional<UserDTO> userOpt = userRepository.findByEmail(email);
        if (userOpt.isPresent()) {
            UserDTO user = userOpt.get();
            if (passwordEncoder.matches(rawPassword, user.getPasswordHash())) {
                return Optional.of(user);
            }
        }
        return Optional.empty();
    }

    public Optional<UserDTO> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }
}

