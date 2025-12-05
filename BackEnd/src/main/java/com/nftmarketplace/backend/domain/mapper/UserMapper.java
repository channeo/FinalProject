package com.nftmarketplace.backend.domain.mapper;

import com.nftmarketplace.backend.domain.User;
import com.nftmarketplace.backend.domain.dto.RoleDTO;
import com.nftmarketplace.backend.domain.dto.user.UserDTO;

import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Component;

@Component
public class UserMapper {
    public User toEntity(UserDTO dto) {
        User user = new User();
        user.setId(dto.getId());
        user.setWalletAddress(dto.getWalletAddress());
        user.setUsername(dto.getUsername());
        user.setEmail(dto.getEmail());
        user.setAvatarUrl(dto.getAvatarUrl());
        user.setBio(dto.getBio());
        user.setCreatedAt(dto.getCreatedAt());
        user.setUpdatedAt(dto.getUpdatedAt());
        return user;
    }

    public UserDTO toDto(User user) {
        UserDTO dto = new UserDTO();
        dto.setId(user.getId());
        dto.setWalletAddress(user.getWalletAddress());
        dto.setUsername(user.getUsername());
        dto.setEmail(user.getEmail());
        dto.setAvatarUrl(user.getAvatarUrl());
        dto.setBio(user.getBio());
        dto.setCreatedAt(user.getCreatedAt());
        dto.setUpdatedAt(user.getUpdatedAt());
        if (user.getRoles() != null) {
            Set<RoleDTO> roleDTOs = user.getRoles().stream()
                    .map(role -> {
                        RoleDTO roleDTO = new RoleDTO();
                        roleDTO.setId(role.getId());
                        roleDTO.setName(role.getName().toString()); // ERole → String: "ROLE_USER"
                        roleDTO.setDescription(role.getDescription());
                        roleDTO.setCreatedAt(role.getCreatedAt());
                        return roleDTO;
                    })
                    .collect(Collectors.toSet());
            dto.setRoles(roleDTOs);
        }

        return dto;
    }
}
