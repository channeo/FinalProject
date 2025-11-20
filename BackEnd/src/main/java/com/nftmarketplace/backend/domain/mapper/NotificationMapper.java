package com.nftmarketplace.backend.domain.mapper;

import com.nftmarketplace.backend.domain.Notification;
import com.nftmarketplace.backend.domain.User;
import com.nftmarketplace.backend.domain.dto.NotificationDTO;
import org.springframework.stereotype.Component;

@Component
public class NotificationMapper {
    // -------- ENTITY → DTO (trả dữ liệu cho FE) --------
    public NotificationDTO toDTO(Notification entity) {
        NotificationDTO dto = new NotificationDTO();
        dto.setId(entity.getId());
        dto.setTitle(entity.getTitle());
        dto.setMessage(entity.getMessage());
        dto.setType(entity.getType() != null ? entity.getType().name() : null);
        dto.setRead(entity.getRead());
        dto.setCreatedAt(entity.getCreatedAt());
        dto.setUserId(entity.getUser() != null ? entity.getUser().getId() : null);
        return dto;
    }

    // -------- DTO → ENTITY (user gửi message để trigger) --------
    public Notification toEntity(NotificationDTO dto, User user) {
        Notification entity = new Notification();

        entity.setUser(user);

        // FE only sends message
        entity.setMessage(dto.getMessage());

        // Noti mới luôn là chưa đọc
        entity.setRead(false);

        // title, type, createdAt will be set in NotificationService
        entity.setTitle(null);
        entity.setType(null);
        entity.setCreatedAt(null);

        return entity;
    }
}
