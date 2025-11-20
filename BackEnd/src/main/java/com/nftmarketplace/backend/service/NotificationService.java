package com.nftmarketplace.backend.service;

import com.nftmarketplace.backend.domain.Notification;
import com.nftmarketplace.backend.domain.User;
import com.nftmarketplace.backend.domain.dto.NotificationDTO;
import com.nftmarketplace.backend.domain.mapper.NotificationMapper;
import com.nftmarketplace.backend.repository.jpa.NotificationRepository;
import com.nftmarketplace.backend.repository.jpa.UserRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final NotificationMapper notificationMapper;

    // --- INTERNAL: hàm tạo noti chung ---
    private Notification createBase(User user, String title, String message, Notification.Type type) {
        Notification noti = new Notification();
        noti.setUser(user);
        noti.setTitle(title);
        noti.setMessage(message);
        noti.setType(type);
        noti.setRead(false);
        noti.setCreatedAt(LocalDateTime.now());
        return notificationRepository.save(noti);
    }

    // ---------- CÁC HÀM TRIGGER (Web3 sau này gọi vào) ----------

    public NotificationDTO notifyMint(User user, String nftName) {
        Notification noti = createBase(
                user,
                "NFT Minted!",
                "Your NFT " + nftName + " has been minted successfully.",
                Notification.Type.mint
        );
        return notificationMapper.toDTO(noti);
    }

    public NotificationDTO notifySale(User seller, String nftName, double price) {
        Notification noti = createBase(
                seller,
                "NFT Sold!",
                "Your NFT " + nftName + " has been sold for " + price + " ETH.",
                Notification.Type.sale
        );
        return notificationMapper.toDTO(noti);
    }

    public NotificationDTO notifyOffer(User owner, String nftName, double offerPrice) {
        Notification noti = createBase(
                owner,
                "New Offer!",
                "You received an offer of " + offerPrice + " ETH for " + nftName,
                Notification.Type.offer
        );
        return notificationMapper.toDTO(noti);
    }

    public NotificationDTO notifyLiquidity(User user, String poolName) {
        Notification noti = createBase(
                user,
                "Liquidity Added",
                "You added liquidity to pool " + poolName,
                Notification.Type.liquidity
        );
        return notificationMapper.toDTO(noti);
    }

    public NotificationDTO notifySystem(User user, String message) {
        Notification noti = createBase(
                user,
                "System Message",
                message,
                Notification.Type.system
        );
        return notificationMapper.toDTO(noti);
    }

    // ---------- API phần FE cần ----------
    public List<NotificationDTO> getUserNotifications(Long userId) {
        return notificationRepository
                .findByUserId(userId)
                .stream()
                .map(notificationMapper::toDTO)
                .toList();
    }

    public void markRead(Long id) {
        Notification n = notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
        n.setRead(true);
        notificationRepository.save(n);
    }
}