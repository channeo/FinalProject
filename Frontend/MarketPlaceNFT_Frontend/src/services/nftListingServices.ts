import { ethers } from "ethers";
import { getNftContract } from "../exContract/nftcontract";
import api from "../api/axiosInstance";
import toast from "react-hot-toast";
export const listNftForSale = async (
  tokenId: number,
  priceETH: number,
  durationHours: number = 72
) => {
  const { contract, address } = await getNftContract();
  const priceWei = ethers.parseEther(priceETH.toString());
  const durationSeconds = BigInt(durationHours * 3600);
  const tx = await contract.listForSale(tokenId, priceWei, durationSeconds);
  const receipt = await tx.wait();

  const expireTime = Math.floor(Date.now() / 1000) + Number(durationSeconds);

  try {
    await api.post("/api/listings/from-blockchain", {
      tokenId: tokenId,
      seller: address,           // backend cần "seller"
      price: priceETH,
      expireTime: expireTime,    // timestamp giây
      txHash: tx.hash
    });

    return {
      success: true,
      txHash: tx.hash,
      explorer: `https://sepolia.etherscan.io/tx/${tx.hash}`,
    };
  } catch (error: any) {
    console.error("Sync listing thất bại:", error.response?.data || error);
    throw new Error("Lưu listing vào DB thất bại: " + (error.response?.data?.error || error.message));
  }
};
export const cancelListingOnChain = async (tokenId: number) => {
  try {
    const { contract, address } = await getNftContract();
    const listing = await contract.listings(tokenId);
    if (!listing.isListed) {
      toast.error("NFT này hiện không đang được đăng bán trên blockchain!");
      
    }
  

    // Kiểm tra owner (vẫn giữ)
    const owner = await contract.ownerOf(tokenId);
    if (owner.toLowerCase() !== address.toLowerCase()) {
      throw new Error("Bạn không phải chủ sở hữu");
    }

    // Gọi cancel như bình thường
    const tx = await contract.cancelListing(tokenId);
    toast.loading("Đang hủy trên blockchain...", { id: "cancel" });
    await tx.wait();

    toast.success("Hủy đăng bán thành công!", { id: "cancel" });

    // Đồng bộ backend
    await api.post("/api/listings/canceltoken", { tokenId });

  } catch (error: any) {
    // Nếu lỗi là "Not listed" → vẫn xử lý đẹp
    if (error?.reason?.includes("Not listed") || error?.message?.includes("Not listed")) {
      toast.error("NFT này đã được hủy đăng bán trước đó rồi!");
      // Vẫn cố đồng bộ DB về cancelled
      try {
        await api.post("/api/listings/cancel-by-token", { tokenId });
      } catch {}
      return;
    }

    toast.error(error?.reason || error?.message || "Hủy thất bại", { id: "cancel" });
    throw error;
  }
};
export const buyNftFromListing = async (
  tokenId: number,
  listingId: number,
  priceETH: number
) => {
  const { contract, address } = await getNftContract();
  const priceWei = ethers.parseEther(priceETH.toString());

  try {
    const listing = await contract.listings(tokenId);
    if (!listing.isListed) {
      throw new Error("NFT không đang được bán");
    }
    const tx = await contract.buyFromListing(tokenId, { value: priceWei });
    toast.loading("Đang mua trên blockchain...", { id: "buy" });
    await tx.wait();

    toast.success("Mua thành công!", { id: "buy" });
    await api.post(`/api/listings/${listingId}/complete-purchase`, {
      buyerWallet: address,
      txHash: tx.hash
    });

    return {
      success: true,
      txHash: tx.hash,
      explorer: `https://sepolia.etherscan.io/tx/${tx.hash}`,
    };
  } catch (error: any) {
    console.error("Mua thất bại:", error);
    toast.error(error?.reason || error?.message || "Mua thất bại", { id: "buy" });
    throw error;
  }
};