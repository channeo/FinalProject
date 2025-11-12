package com.nftmarketplace.backend.service;

import com.nftmarketplace.backend.domain.User;
import com.nftmarketplace.backend.domain.dto.UserDTO;
import com.nftmarketplace.backend.domain.mapper.UserMapper;
import com.nftmarketplace.backend.repository.jpa.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;
    private final UserMapper userMapper;

    public List<UserDTO> getAll() {
        return userRepository.findAll()
                .stream().map(userMapper::toDto).toList();
    }

    public UserDTO getById(Long id) {
        return userRepository.findById(id).map(userMapper::toDto)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public UserDTO create(UserDTO dto) {
        User user = userMapper.toEntity(dto);
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());
        return userMapper.toDto(userRepository.save(user));
    }

    public UserDTO update(Long id, UserDTO dto) {
        User existing = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        existing.setUsername(dto.getUsername());
        existing.setEmail(dto.getEmail());
        existing.setAvatarUrl(dto.getAvatarUrl());
        existing.setBio(dto.getBio());
        existing.setUpdatedAt(LocalDateTime.now());
        return userMapper.toDto(userRepository.save(existing));
    }

    public void delete(Long id) {
        userRepository.deleteById(id);
    }
}

