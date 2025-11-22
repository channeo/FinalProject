import { nftContract } from "../ExContract/nftcontract.ts";
import { syncToJava } from "../utils/axiosClient.ts";

export const mintNft = async (to: string, imageUrl: string, metadataUrl: string) => {
  const tx = await nftContract.mint(to);
  const receipt = await tx.wait();

  const tokenId = await nftContract.tokenCounter();

  // Gửi sang Java để lưu DB
  await syncToJava("sync/nft-mint", {
    tokenId: tokenId.toString(),
    ownerAddress: to,
    txHash: receipt.hash,
    blockNumber: receipt.blockNumber,
    imageUrl,
    metadataUrl,
  });

  return {
    success: true,
    tokenId: tokenId.toString(),
    txHash: receipt.hash,
    imageUrl,
    metadataUrl,
  };
};