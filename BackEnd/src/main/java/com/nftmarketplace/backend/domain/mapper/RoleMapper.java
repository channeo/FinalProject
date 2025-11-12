package com.nftmarketplace.backend.domain.mapper;

import com.nftmarketplace.backend.domain.Role;
import com.nftmarketplace.backend.domain.dto.RoleDTO;
import org.springframework.stereotype.Component;

@Component
public class RoleMapper {
    public RoleDTO toDto(Role role) {
        RoleDTO dto = new RoleDTO();
        dto.setId(role.getId());
        dto.setName(role.getName());
        dto.setDescription(role.getDescription());
        dto.setCreatedAt(role.getCreatedAt());
        return dto;
    }

    public Role toEntity(RoleDTO dto) {
        Role role = new Role();
        role.setId(dto.getId());
        role.setName(dto.getName());
        role.setDescription(dto.getDescription());
        role.setCreatedAt(dto.getCreatedAt());
        return role;
    }
}
