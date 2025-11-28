
import { nftContract } from "../ExContract/nftcontract.ts";
import { syncToJava, putToJava, getFromJava } from "../utils/axiosClient.ts"; // DÙNG CỦA ANH
import { ethers } from "ethers";

export const listForSale = async (
  tokenId: number,
  priceEth: number,
  durationHours: number = 72,
  walletAddress: string,
  authHeader?: string
) => {
  const owner = await nftContract.ownerOf(tokenId);
  if (owner.toLowerCase() !== walletAddress.toLowerCase())
    throw new Error("Bạn không sở hữu NFT này");

  const priceWei = ethers.parseEther(priceEth.toString());
  const durationSeconds = durationHours * 3600;

  const tx = await nftContract.listForSale(tokenId, priceWei, durationSeconds);
  await tx.wait();

  await syncToJava("/api/listings/from-blockchain", {
    tokenId,
    seller: walletAddress.toLowerCase(),
    price: priceEth,
    expireTime: Math.floor(Date.now() / 1000) + durationSeconds,
    txHash: tx.hash,
  }, authHeader);

  return { success: true, txHash: tx.hash, message: `Đã đăng bán #${tokenId}` };
};

export const cancelListing = async (tokenId: number, walletAddress: string, authHeader?: string) => {
  const owner = await nftContract.ownerOf(tokenId);
  if (owner.toLowerCase() !== walletAddress.toLowerCase())
    throw new Error("Không phải chủ sở hữu");

  const tx = await nftContract.cancelListing(tokenId);
  await tx.wait();

  await putToJava("/api/listings/cancel", { tokenId }, authHeader);

  return { success: true, message: "Đã hủy bán thành công" };
};

export const buyNFT = async (tokenId: number, priceEth: number, buyerAddress: string, authHeader?: string) => {
  const priceWei = ethers.parseEther(priceEth.toString());
  const tx = await nftContract.buyFromListing(tokenId, { value: priceWei });
  await tx.wait();

  await syncToJava(`/api/listings/${tokenId}/buy`, {
    buyer: buyerAddress.toLowerCase(),
    txHash: tx.hash,
  }, authHeader);

  return { success: true, txHash: tx.hash, message: "Mua thành công!" };
};

export const getActiveListings = async (authHeader?: string) => {
  return await getFromJava("/api/listings/active", {}, authHeader);
};

export const getMyNFTs = async (ownerAddress: string, authHeader?: string) => {
  const nfts = await getFromJava(`/api/nft/owner/${ownerAddress.toLowerCase()}`, {}, authHeader);

  const enriched = await Promise.all(
    nfts.map(async (nft: any) => {
      try {
        const listing = await nftContract.listings(nft.tokenId);
        return {
          ...nft,
          isListed: listing.isListed,
          price: listing.isListed ? ethers.formatEther(listing.price) : null,
        };
      } catch {
        return { ...nft, isListed: false, price: null };
      }
    })
  );
  return enriched;
};