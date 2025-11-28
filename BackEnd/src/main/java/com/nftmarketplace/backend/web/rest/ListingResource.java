// src/main/java/com/nftmarketplace/backend/web/rest/ListingResource.java

package com.nftmarketplace.backend.web.rest;

import com.nftmarketplace.backend.domain.dto.ListingDTO;
import com.nftmarketplace.backend.service.ListingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/listings")
@RequiredArgsConstructor
public class ListingResource {

    private final ListingService listingService;

    // ====================== CÁC API CŨ (giữ lại cho frontend dùng) ======================
    @PostMapping
    public ResponseEntity<ListingDTO> create(@Valid @RequestBody ListingDTO dto) {
        return ResponseEntity.ok(listingService.create(dto));
    }

    @GetMapping
    public ResponseEntity<List<ListingDTO>> getAll() {
        return ResponseEntity.ok(listingService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ListingDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(listingService.getById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ListingDTO> update(@PathVariable Long id, @Valid @RequestBody ListingDTO dto) {
        return ResponseEntity.ok(listingService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        listingService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/filter")
    public ResponseEntity<List<ListingDTO>> filter(
            @RequestParam(required = false) String nftName,
            @RequestParam(required = false) String sellerWallet,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice
    ) {
        return ResponseEntity.ok(listingService.filter(nftName, sellerWallet, status, minPrice, maxPrice));
    }

    // ====================== MỚI: CÁC API DÀNH RIÊNG CHO NODE.JS ======================

    // 1. LẤY TẤT CẢ NFT ĐANG BÁN (Node.js gọi liên tục)
    @GetMapping("/active")
    public ResponseEntity<List<ListingDTO>> getActiveListings() {
        return ResponseEntity.ok(listingService.getActiveListings());
    }

    // 2. TẠO LISTING TỪ BLOCKCHAIN (Node.js gọi sau khi listForSale thành công)
    @PostMapping("/from-blockchain")
    public ResponseEntity<ListingDTO> createFromBlockchain(@RequestBody Map<String, Object> payload) {
        Long tokenId = Long.valueOf(payload.get("tokenId").toString());
        String seller = (String) payload.get("seller");
        Double price = new Double(payload.get("price").toString());
        Long expireTime = Long.valueOf(payload.get("expireTime").toString());
        String txHash = (String) payload.get("txHash");
        ListingDTO result = listingService.createListingFromBlockchain(tokenId, seller, price, expireTime, txHash);
        return ResponseEntity.ok(result);
    }

    @PutMapping("/cancel")
    public ResponseEntity<Map<String, Boolean>> cancelListing(@RequestBody Map<String, Long> request) {
        Long tokenId = request.get("tokenId");
        listingService.cancelListingByTokenId(tokenId);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @PostMapping("/{tokenId}/buy")
    public ResponseEntity<Map<String, Boolean>> completePurchase(
            @PathVariable Long tokenId,
            @RequestBody Map<String, String> request) {
        String buyerWallet = request.get("buyer");
        String txHash = request.get("txHash");

        listingService.completePurchase(tokenId, buyerWallet, txHash);
        return ResponseEntity.ok(Map.of("success", true));
    }

    // 5. KIỂM TRA LISTING CÓ ACTIVE KHÔNG (Node.js gọi trước khi cho mua)
    @GetMapping("/check-active")
    public ResponseEntity<Map<String, Boolean>> checkActive(@RequestParam Long tokenId) {
        boolean active = listingService.isListingActive(tokenId);
        return ResponseEntity.ok(Map.of("active", active));
    }
}