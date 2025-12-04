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
    @PostMapping("/canceltoken")
    public ResponseEntity<?> cancelByTokenId(@RequestBody Map<String, Long> body) {
        Long tokenId = body.get("tokenId");
        listingService.cancelListingByTokenId(tokenId);
        return ResponseEntity.ok(Map.of("success", true));
    }
    @GetMapping("/active")
    public ResponseEntity<List<ListingDTO>> getActiveListings() {
        return ResponseEntity.ok(listingService.getActiveListings());
    }
    
    @GetMapping("/active-details")
    public ResponseEntity<List<ListingDTO>> getActiveListingsWithDetails() {
        return ResponseEntity.ok(listingService.getActiveListingsWithDetails());
    }
    // 2. TẠO LISTING TỪ BLOCKCHAIN (Node.js gọi sau khi listForSale thành công)
    @PostMapping("/from-blockchain")
    public ResponseEntity<?> createFromBlockchain(@RequestBody Map<String, Object> payload) {
        try {
            if (!payload.containsKey("tokenId") || !payload.containsKey("seller") || 
                !payload.containsKey("price") || !payload.containsKey("expireTime")) {
                return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "error", "Missing required fields"));
            }

            Long tokenId = Long.valueOf(payload.get("tokenId").toString());
            String sellerWallet = ((String) payload.get("seller")).toLowerCase();
            Double price = Double.valueOf(payload.get("price").toString());
            Long expireTimeSeconds = Long.valueOf(payload.get("expireTime").toString());
            String txHash = payload.containsKey("txHash") ? (String) payload.get("txHash") : null;

            ListingDTO result = listingService.createListingFromBlockchain(
                tokenId, sellerWallet, price, expireTimeSeconds, txHash
            );

            return ResponseEntity.ok(Map.of(
                "success", true,
                "listingId", result.getId(),
                "txHash", txHash
            ));

        } catch (Exception e) {
            return ResponseEntity.status(400)
                .body(Map.of("success", false, "error", e.getMessage()));
        }
    }
    @PostMapping("/{id}/complete-purchase")
    public ResponseEntity<?> completePurchase(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {

        String buyerWallet = body.get("buyerWallet");
        String txHash = body.get("txHash");

        if (buyerWallet == null || buyerWallet.isBlank() || txHash == null || txHash.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Missing buyerWallet or txHash"));
        }

        try {
            listingService.completePurchases(id, buyerWallet.trim(), txHash.trim());
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Mua NFT thành công và đã cập nhật database"
            ));
        } catch (Exception e) {
            
            return ResponseEntity.status(400)
                    .body(Map.of("error", e.getMessage()));
        }
    }
}