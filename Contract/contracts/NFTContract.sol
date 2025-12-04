// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/common/ERC2981.sol";

contract NFTContract is ERC721, ERC721URIStorage, Ownable, ReentrancyGuard, ERC2981 {
    uint256 private _tokenIdCounter;

    // ==================== Fixed-price listing ====================
    struct Listing {
        uint256 price;
        uint256 expireTime;
        bool isListed;
    }
    mapping(uint256 => Listing) public listings;

    // ==================== Auction ====================
    struct Auction {
        uint256 startPrice;
        uint256 endTime;
        uint256 highestBid;
        address highestBidder;
    }
    mapping(uint256 => Auction) public auctions;

    constructor() ERC721("My Cool NFT", "MCN") Ownable(msg.sender) {
        _setDefaultRoyalty(msg.sender, 500); // 5% royalty
    }

    // ======================== USER MINT (MetaMask sẽ hiện popup) ========================
    function mint(string calldata tokenURI) public payable returns (uint256) {
        uint256 tokenId = _tokenIdCounter++;
        _safeMint(msg.sender, tokenId);
        _setTokenURI(tokenId, tokenURI); // ← ĐÃ SỬA tokenIdURI → tokenURI
        return tokenId;
    }

    // ======================== ADMIN MINT ========================
    function adminMint(address to, string calldata tokenURI) public onlyOwner returns (uint256) {
        uint256 tokenId = _tokenIdCounter++;
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, tokenURI);
        return tokenId;
    }

    // ======================== LIST FOR SALE ========================
    function listForSale(uint256 tokenId, uint256 price, uint256 duration) public {
        require(ownerOf(tokenId) == msg.sender, "Not owner");
        require(price > 0 && duration > 0, "Invalid params");

        listings[tokenId] = Listing({
            price: price,
            expireTime: block.timestamp + duration,
            isListed: true
        });
        _approve(address(this), tokenId, msg.sender);
    }

    function cancelListing(uint256 tokenId) public {
        require(ownerOf(tokenId) == msg.sender, "Not owner");
        require(listings[tokenId].isListed, "Not listed");

        delete listings[tokenId];
        _approve(address(0), tokenId, msg.sender);
    }

    function buyFromListing(uint256 tokenId) public payable nonReentrant {
        Listing memory listing = listings[tokenId];
        require(listing.isListed, "Not for sale");
        require(block.timestamp < listing.expireTime, "Expired");
        require(msg.value >= listing.price, "Not enough ETH");

        address seller = ownerOf(tokenId);
        delete listings[tokenId];

        _safeTransfer(seller, msg.sender, tokenId, "");
        payable(seller).transfer(listing.price);

        if (msg.value > listing.price) {
            payable(msg.sender).transfer(msg.value - listing.price);
        }
    }

    // ======================== AUCTION ========================
    function startAuction(uint256 tokenId, uint256 startPrice, uint256 duration) public {
        require(ownerOf(tokenId) == msg.sender, "Not owner");
        require(startPrice > 0, "Start price > 0");

        auctions[tokenId] = Auction({
            startPrice: startPrice,
            endTime: block.timestamp + duration,
            highestBid: 0,
            highestBidder: address(0)
        });

        _approve(address(this), tokenId, msg.sender);
    }

    function bid(uint256 tokenId) public payable nonReentrant {
        Auction storage auction = auctions[tokenId];
        require(block.timestamp < auction.endTime, "Auction ended");
        require(msg.value > auction.highestBid, "Bid too low");

        if (auction.highestBidder != address(0)) {
            payable(auction.highestBidder).transfer(auction.highestBid);
        }

        auction.highestBid = msg.value;
        auction.highestBidder = msg.sender;
    }

    function endAuction(uint256 tokenId) public nonReentrant {
        Auction memory auction = auctions[tokenId];
        require(block.timestamp >= auction.endTime, "Not ended");
        require(auction.highestBidder != address(0), "No bids");

        address seller = ownerOf(tokenId);
        delete auctions[tokenId];

        _safeTransfer(seller, auction.highestBidder, tokenId, "");
        payable(seller).transfer(auction.highestBid);
    }

    // ======================== ADMIN ========================
    function withdraw() public onlyOwner {
        payable(owner()).transfer(address(this).balance);
    }

    function setRoyaltyInfo(address recipient, uint96 feeNumerator) public onlyOwner {
        _setDefaultRoyalty(recipient, feeNumerator);
    }

    // ======================== REQUIRED OVERRIDES ========================
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage, ERC2981)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}