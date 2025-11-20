package com.nftmarketplace.backend.web.rest;

import com.nftmarketplace.backend.domain.Notification;
import com.nftmarketplace.backend.domain.User;
import com.nftmarketplace.backend.domain.dto.NotificationDTO;
import com.nftmarketplace.backend.repository.jpa.UserRepository;
import com.nftmarketplace.backend.service.NotificationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationResource {

    private final NotificationService notificationService;
    private final UserRepository userRepository;

    // ---------------- LẤY DANH SÁCH NOTI CỦA USER ----------------

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<NotificationDTO>> getUserNotifications(@PathVariable Long userId) {
        List<NotificationDTO> list = notificationService.getUserNotifications(userId);
        return ResponseEntity.ok(list);
    }

    // ---------------- ĐÁNH DẤU ĐÃ ĐỌC ----------------

    @PutMapping("/{id}/read")
    public ResponseEntity<Void> markRead(@PathVariable Long id) {
        notificationService.markRead(id);
        return ResponseEntity.ok().build();
    }

    // ============================================================
    // =========== CÁC API DEV TEST (KHÔNG dùng cho FE) ===========
    // ============================================================

    // Test Mint Notification
    @PostMapping("/test/mint")
    public ResponseEntity<NotificationDTO> testMint(
            @RequestParam Long userId,
            @RequestParam String nftName
    ) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(notificationService.notifyMint(user, nftName));
    }

    // Test Sale Notification
    @PostMapping("/test/sale")
    public ResponseEntity<NotificationDTO> testSale(
            @RequestParam Long sellerId,
            @RequestParam String nftName,
            @RequestParam double price
    ) {
        User seller = userRepository.findById(sellerId)
                .orElseThrow(() -> new RuntimeException("Seller not found"));
        return ResponseEntity.ok(notificationService.notifySale(seller, nftName, price));
    }

    // Test Offer Notification
    @PostMapping("/test/offer")
    public ResponseEntity<NotificationDTO> testOffer(
            @RequestParam Long ownerId,
            @RequestParam String nftName,
            @RequestParam double offerPrice
    ) {
        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new RuntimeException("Owner not found"));
        return ResponseEntity.ok(notificationService.notifyOffer(owner, nftName, offerPrice));
    }

    // Test Liquidity Notification
    @PostMapping("/test/liquidity")
    public ResponseEntity<NotificationDTO> testLiquidity(
            @RequestParam Long userId,
            @RequestParam String poolName
    ) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(notificationService.notifyLiquidity(user, poolName));
    }

    // Test System Notification
    @PostMapping("/test/system")
    public ResponseEntity<NotificationDTO> testSystem(
            @RequestParam Long userId,
            @RequestParam String message
    ) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(notificationService.notifySystem(user, message));
    }
}