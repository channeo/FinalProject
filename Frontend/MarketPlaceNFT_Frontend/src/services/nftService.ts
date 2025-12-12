import { getNftContract,getCurrentWalletAddress } from "../exContract/nftcontract";
import { syncToJava } from "../api/axiosClient.ts";
import { uploadToIPFS,uploadMetadataToPinata,uploadToPinata } from "../utils/uploadToIPFS.ts";
import { ethers } from "ethers";
import axios from "axios";
export const mintNft = async (
  name: string,
  description: string,
  imageFile?: File,           // Ưu tiên upload file
  imageUrl?: string | null,          // Nếu dùng URL có sẵn (Arweave, đã có trên IPFS)
  authHeader?: string,
  categoryIds: number[] = [],
  price: number = 0
) => {
  const {contract,address} = await getNftContract();

  // 1. Upload ảnh lên Pinata
  let finalImageUrl = imageUrl || "";
  if (imageFile) {
    console.log("Đang upload ảnh lên Pinata...");
    finalImageUrl = await uploadToPinata(imageFile);
  }
  if (!finalImageUrl) throw new Error("Không có ảnh để mint!");

  // 2. Tạo metadata chuẩn OpenSea
  const metadata = {
    name,
    description: description || "No description",
    image: finalImageUrl,
    attributes: [], // bạn có thể thêm sau
  };

  console.log("Đang upload metadata lên Pinata...");
  const metadataUrl = await uploadMetadataToPinata(metadata);

  // 3. GỌI MINT → MetaMask sẽ hiện popup ở đây!
  console.log("Đang mint NFT... (MetaMask sẽ hiện popup)");
  const tx = await contract.mint(metadataUrl);
  const receipt = await tx.wait();

  // 4. Lấy tokenId (cách an toàn nhất)
 let finalTokenId: string = "unknown";
try {
  const transferEvent = receipt.logs.find((log: any) =>
    log.topics[0] === ethers.id("Transfer(address,address,uint256)")
  );
  if (transferEvent && transferEvent.topics[3]) {
    finalTokenId = ethers.toBigInt(transferEvent.topics[3]).toString();
  } else {
    throw new Error("No Transfer event");
  }
} catch {
  // Fallback: nếu không lấy được event thì dùng counter
  const counter = await contract._tokenIdCounter();
  finalTokenId = (counter - 1n).toString();
}
  // 5. Sync về backend Java (nếu cần)
  if (authHeader) {
    await syncToJava(
      "/sync/nft-mint",
      {
        tokenId: finalTokenId.toString(),
        ownerAddress: address,
        txHash: tx.hash,
        blockNumber: receipt.blockNumber,
        imageUrl: finalImageUrl,
        metadataUrl,
        contractAddress: import.meta.env.VITE_NFT_CONTRACT_ADDRESS,
        name,
        description,
        categoryIds: categoryIds.length > 0 ? categoryIds : [1],
        price
      },
      authHeader
    );
  }

  return {
    success: true,
    tokenId: finalTokenId.toString(),
    txHash: tx.hash,
    metadataUrl,
    explorer: `https://sepolia.etherscan.io/tx/${tx.hash}`,
  };
};