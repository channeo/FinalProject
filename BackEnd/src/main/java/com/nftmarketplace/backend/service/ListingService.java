package com.nftmarketplace.backend.service;

import com.nftmarketplace.backend.domain.Listing;
import com.nftmarketplace.backend.domain.Nft;
import com.nftmarketplace.backend.domain.Order;
import com.nftmarketplace.backend.domain.TransactionLog;
import com.nftmarketplace.backend.domain.User;
import com.nftmarketplace.backend.domain.dto.ListingDTO;
import com.nftmarketplace.backend.domain.mapper.ListingMapper;
import com.nftmarketplace.backend.repository.jpa.ListingRepository;
import com.nftmarketplace.backend.repository.jpa.NftRepository;
import com.nftmarketplace.backend.repository.jpa.OrderRepository;
import com.nftmarketplace.backend.repository.jpa.TransactionLogRepository;
import com.nftmarketplace.backend.repository.jpa.UserRepository;
import com.nftmarketplace.backend.repository.query.ListingQueryRepositoryImpl;
import lombok.RequiredArgsConstructor;

import org.hibernate.resource.transaction.spi.TransactionStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ListingService {

    private final ListingRepository listingRepository;
    private final NftRepository nftRepository;
    private final UserRepository userRepository;
    private final ListingMapper listingMapper;
    private final OrderRepository orderRepository;
    private final ListingQueryRepositoryImpl listingQueryRepository;
    private final TransactionLogRepository transactionLogRepository;

    // CREATE
    @Transactional
    public ListingDTO create(ListingDTO dto) {
        Nft nft = nftRepository.findById(dto.getNftId())
                .orElseThrow(() -> new RuntimeException("NFT not found"));
        User seller = userRepository.findByWalletAddress(dto.getSellerWallet())
                .orElseThrow(() -> new RuntimeException("Seller not found"));

        Listing listing = listingMapper.toEntity(dto, nft, seller);
        listing.setListedAt(LocalDateTime.now());
        Listing saved = listingRepository.save(listing);
        return listingMapper.toDto(saved);
    }

    // GET ALL
    public List<ListingDTO> getAll() {
        return listingRepository.findAll()
                .stream()
                .map(listingMapper::toDto)
                .toList();
    }

    // GET BY ID
    public ListingDTO getById(Long id) {
        Listing listing = listingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Listing not found"));
        return listingMapper.toDto(listing);
    }

    // UPDATE
    @Transactional
    public ListingDTO update(Long id, ListingDTO dto) {
        Listing listing = listingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Listing not found"));

        Nft nft = nftRepository.findById(dto.getNftId())
                .orElseThrow(() -> new RuntimeException("NFT not found"));
        User seller = userRepository.findByWalletAddress(dto.getSellerWallet())
                .orElseThrow(() -> new RuntimeException("Seller not found"));

        listing.setNft(nft);
        listing.setSeller(seller);
        listing.setPrice(dto.getPrice());
        listing.setCurrency(dto.getCurrency());

        if (dto.getStatus() != null) {
            Listing.Status newStatus = Listing.Status.valueOf(dto.getStatus());

            // nếu chuyển từ active → sold thì set thời gian bán
            if (newStatus == Listing.Status.sold && listing.getStatus() != Listing.Status.sold) {
                listing.setSoldAt(LocalDateTime.now());
            }

            // nếu chuyển lại active/cancelled thì bỏ soldAt
            if (newStatus != Listing.Status.sold) {
                listing.setSoldAt(null);
            }

            listing.setStatus(newStatus);
        }

        Listing saved = listingRepository.save(listing);
        return listingMapper.toDto(saved);
    }

    // DELETE
    public void delete(Long id) {
        if (!listingRepository.existsById(id))
            throw new RuntimeException("Listing not found");
        listingRepository.deleteById(id);
    }

    public List<ListingDTO> filter(String nftName,
            String sellerWallet,
            String status,
            Double minPrice,
            Double maxPrice) {
        return listingQueryRepository.filter(nftName, sellerWallet, status, minPrice, maxPrice)
                .stream()
                .map(listingMapper::toDto)
                .toList();
    }

    // THÊM: Lấy tất cả listing đang bán (active)
    public List<ListingDTO> getActiveListings() {
        return listingRepository.findByStatus(Listing.Status.active)
                .stream()
                .map(listingMapper::toDto)
                .collect(Collectors.toList());
    }

    // THÊM: Hủy bán NFT
    @Transactional
    public void cancelListing(Long id) {
        Listing listing = listingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Listing not found"));

        if (listing.getStatus() != Listing.Status.active) {
            throw new RuntimeException("Chỉ có thể hủy listing đang active");
        }

        listing.setStatus(Listing.Status.cancelled);
        listing.setSoldAt(null); // reset nếu có
        listingRepository.save(listing);
    }

    // THÊM: Hoàn tất mua NFT
    @Transactional
    public void completePurchase(Long listingId, String buyerWallet, String txHash) {
        Listing listing = listingRepository.findById(listingId)
                .orElseThrow(() -> new RuntimeException("Listing not found"));

        if (listing.getStatus() != Listing.Status.active) {
            throw new RuntimeException("Listing không còn active");
        }

        User buyer = userRepository.findByWalletAddress(buyerWallet.toLowerCase())
                .orElseGet(() -> {
                    User newBuyer = new User();
                    newBuyer.setWalletAddress(buyerWallet.toLowerCase());
                    newBuyer.setCreatedAt(LocalDateTime.now());
                    return userRepository.save(newBuyer);
                });

        listing.setStatus(Listing.Status.sold);
        listing.setSoldAt(LocalDateTime.now());
        // listing.setTxHash(txHash);

        Nft nft = listing.getNft();
        nft.setOwner(buyer);
        nft.setIsForSale(false);
        nftRepository.save(nft);

        listingRepository.save(listing);
    }

    // THÊM: Kiểm tra listing có tồn tại và active không
    public boolean isListingActive(Long tokenId) {
        return listingRepository.findByNftTokenIdAndStatus(tokenId, Listing.Status.active).isPresent();
    }

    // THÊM: Lấy listing theo tokenId (nếu cần)
    public Optional<ListingDTO> getByTokenId(Long tokenId) {
        return listingRepository.findByNftTokenId(tokenId)
                .map(listingMapper::toDto);
    }

    @Transactional
    public void cancelListingByTokenId(Long tokenId) {
        int updated = listingRepository.cancelByNftTokenId(tokenId);
        if (updated == 0) {
            System.out.println(
                    "No active listing found for tokenId " + tokenId + " → already cancelled or never existed");
        }
    }

    public ListingDTO createListingFromBlockchain(Long tokenId, String sellerWallet,
            Double price, Long expireTimeSeconds, String txHash) {
        // Kiểm tra đã có listing active chưa
        if (isListingActive(tokenId)) {
            throw new RuntimeException("NFT #" + tokenId + " đã được đăng bán rồi!");
        }

        Nft nft = nftRepository.findByTokenId(tokenId)
                .orElseThrow(() -> new RuntimeException("NFT không tồn tại: tokenId=" + tokenId));

        User seller = userRepository.findByWalletAddress(sellerWallet)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy user với wallet: " + sellerWallet));

        Listing listing = new Listing();
        listing.setNft(nft);
        listing.setSeller(seller);
        listing.setPrice(price);
        listing.setCurrency("ETH"); // hoặc lấy từ config
        listing.setStatus(Listing.Status.active);
        listing.setListedAt(LocalDateTime.now());

        // expireTime là timestamp giây → chuyển sang LocalDateTime
        listing.setExpireTime(LocalDateTime.ofInstant(
                java.time.Instant.ofEpochSecond(expireTimeSeconds),
                java.time.ZoneOffset.UTC));

        if (txHash != null && !txHash.isBlank()) {
            listing.setTxHash(txHash);
        }

        Listing saved = listingRepository.save(listing);
        return listingMapper.toDto(saved);
    }

    public List<ListingDTO> getActiveListingsWithDetails() {
        return listingRepository.findByStatus(Listing.Status.active)
                .stream()
                .map(listingMapper::toDto)
                .collect(Collectors.toList());
    }

    // THÊM VÀO ListingService.java (cuối class)
    @Transactional
    public void completePurchases(Long listingId, String buyerWallet, String txHash) {
        Listing listing = listingRepository.findById(listingId)
                .orElseThrow(() -> new RuntimeException("Listing not found"));

        if (listing.getStatus() != Listing.Status.active) {
            throw new RuntimeException("Listing không còn active");
        }

        User buyer = userRepository.findByWalletAddress(buyerWallet.toLowerCase())
                .orElseGet(() -> {
                    User newBuyer = new User();
                    newBuyer.setWalletAddress(buyerWallet.toLowerCase());
                    newBuyer.setUsername(
                            buyerWallet.substring(0, 6) + "..." + buyerWallet.substring(buyerWallet.length() - 4));
                    newBuyer.setCreatedAt(LocalDateTime.now());
                    return userRepository.save(newBuyer);
                });
        listing.setStatus(Listing.Status.sold);
        listing.setSoldAt(LocalDateTime.now());
        listingRepository.save(listing);
        Nft nft = listing.getNft();
        nft.setOwner(buyer);
        nft.setIsForSale(false);
        nftRepository.save(nft);
        Order order = new Order();
        order.setListing(listing);
        order.setBuyer(buyer);
        order.setPrice(listing.getPrice());
        order.setTxHash(txHash);
        order.setStatus(Order.Status.completed);
        order.setCreatedAt(LocalDateTime.now());
        order.setCompletedAt(LocalDateTime.now());
        orderRepository.save(order);
        TransactionLog txLog = new TransactionLog();
        txLog.setUser(buyer);
        txLog.setTxHash(txHash);
        txLog.setType(TransactionLog.TxType.buy);
        txLog.setAmount(listing.getPrice());
        txLog.setTokenAddress(listing.getNft().getContractAddress());
        txLog.setRelatedId(listingId);
        txLog.setStatus(TransactionLog.TxStatus.success);
        txLog.setCreatedAt(LocalDateTime.now());
        transactionLogRepository.save(txLog);
        TransactionLog txLog2 = new TransactionLog();
        txLog2.setUser(listing.getSeller());
        txLog2.setTxHash(txHash);
        txLog2.setType(TransactionLog.TxType.sell);
        txLog2.setAmount(listing.getPrice());
        txLog2.setTokenAddress(listing.getNft().getContractAddress());
        txLog2.setRelatedId(listingId);
        txLog2.setStatus(TransactionLog.TxStatus.success);
        txLog.setCreatedAt(LocalDateTime.now());
        transactionLogRepository.save(txLog2);
    }
}