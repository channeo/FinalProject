package com.nftmarketplace.backend.service;

import com.nftmarketplace.backend.domain.Listing;
import com.nftmarketplace.backend.domain.Order;
import com.nftmarketplace.backend.domain.User;
import com.nftmarketplace.backend.domain.dto.order.OrderDTO;
import com.nftmarketplace.backend.domain.dto.order.OrderUpdateDTO;
import com.nftmarketplace.backend.domain.mapper.OrderMapper;
import com.nftmarketplace.backend.repository.jpa.ListingRepository;
import com.nftmarketplace.backend.repository.jpa.OrderRepository;
import com.nftmarketplace.backend.repository.jpa.UserRepository;
import com.nftmarketplace.backend.repository.query.OrderQueryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final ListingRepository listingRepository;
    private final UserRepository userRepository;
    private final OrderMapper orderMapper;
    private final OrderQueryRepository orderQueryRepository;

    // CREATE

    public OrderDTO create(OrderDTO dto) {
        // 1. Tìm listing
        Listing listing = listingRepository.findById(dto.getListingId())
                .orElseThrow(() -> new RuntimeException("Listing not found"));

        // 2. Listing phải active
        if (!listing.getStatus().equals(Listing.Status.active)) {
            throw new RuntimeException("Listing is not active");
        }

        // 3. Tìm buyer
        User buyer = userRepository.findByWalletAddress(dto.getBuyerWallet())
                .orElseThrow(() -> new RuntimeException("Buyer not found"));

        // 4. Không được mua chính NFT của bản thân
        if (listing.getSeller().getId().equals(buyer.getId())) {
            throw new RuntimeException("Seller cannot buy their own NFT");
        }

        // 5. Giá phải khớp với listing
        dto.setPrice(listing.getPrice());

        // 6. Map DTO → Entity
        Order order = orderMapper.toEntity(dto, listing, buyer);
        order.setCreatedAt(LocalDateTime.now());
        order.setStatus(Order.Status.pending);

        // 7. Lưu
        Order saved = orderRepository.save(order);

        return orderMapper.toDto(saved);
    }


    // GET ALL
    public List<OrderDTO> getAll() {
        return orderRepository.findAll()
                .stream()
                .map(orderMapper::toDto)
                .collect(Collectors.toList());
    }

    // GET BY ID
    public OrderDTO getById(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        return orderMapper.toDto(order);
    }

    // UPDATE
    public OrderDTO update(Long id, OrderUpdateDTO dto) {

        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        // Order completed không cho sửa
        if (order.getStatus() == Order.Status.completed) {
            throw new RuntimeException("Completed order cannot be modified");
        }

        // Đổi status
        Order.Status newStatus = Order.Status.valueOf(dto.getStatus());
        order.setStatus(newStatus);

        // Completed → set completedAt
        if (newStatus == Order.Status.completed) {
            order.setCompletedAt(LocalDateTime.now());
        } else {
            order.setCompletedAt(null);
        }

        return orderMapper.toDto(orderRepository.save(order));
    }



    // DELETE
    public void delete(Long id) {
        if (!orderRepository.existsById(id))
            throw new RuntimeException("Order not found");
        orderRepository.deleteById(id);
    }
    public List<OrderDTO> filter(String buyerWallet,
                                        String status,
                                        LocalDateTime from,
                                        LocalDateTime to,
                                        Double minPrice,
                                        Double maxPrice) {
        return orderQueryRepository.filter(buyerWallet, status, from, to, minPrice, maxPrice)
                .stream()
                .map(orderMapper::toDto)
                .toList();
    }
}

