package com.nftmarketplace.backend.web.rest;

import com.nftmarketplace.backend.domain.dto.nft.NftDTO;
import com.nftmarketplace.backend.domain.dto.nft.NftSummaryDTO;
import com.nftmarketplace.backend.service.NftService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/nfts")
@RequiredArgsConstructor
public class NftResource {
    private final NftService nftService;

    @PostMapping
    public ResponseEntity<NftDTO> create(@RequestBody NftDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(nftService.create(dto));
    }

    @GetMapping
    public ResponseEntity<List<NftDTO>> getAll() {
        return ResponseEntity.ok(nftService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<NftDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(nftService.getById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<NftDTO> update(@PathVariable Long id, @RequestBody NftDTO dto) {
        return ResponseEntity.ok(nftService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        nftService.delete(id);
        return ResponseEntity.noContent().build();
    }
    @GetMapping("/filter")
    public ResponseEntity<List<NftSummaryDTO>> filter(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String ownerWallet,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice) {

        return ResponseEntity.ok(
                nftService.filter(name, category, ownerWallet, minPrice, maxPrice)
        );
    }
    @GetMapping("/search")
    public ResponseEntity<List<NftSummaryDTO>> search(@RequestParam String keyword) {
        return ResponseEntity.ok(nftService.search(keyword));
    }
}
