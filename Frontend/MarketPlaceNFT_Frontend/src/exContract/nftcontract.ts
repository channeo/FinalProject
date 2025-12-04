import { ethers } from "ethers";
import NFT_ABI from "../../artifacts/nftContract.json" with { type: "json" };
let cachedSigner: ethers.Signer | null = null;
let cachedAddress: string | null = null;
const provider = new ethers.JsonRpcProvider(import.meta.env.VITE_ALCHEMY_SEPOLIA as string);
const wallet = new ethers.Wallet(import.meta.env.VITE_PRIVATE_KEY as string, provider );

export const getNftContract = async () => {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("Vui lòng cài MetaMask!");
  }

  const provider = new ethers.BrowserProvider(window.ethereum);
  await provider.send("eth_requestAccounts", []); 
  const signer = await provider.getSigner();
  const address = await signer.getAddress();
  cachedSigner = signer;
  cachedAddress = address.toLowerCase();

  return {contract: new ethers.Contract(
      import.meta.env.VITE_NFT_CONTRACT_ADDRESS!,
      NFT_ABI.abi,
      signer
    ),
    signer,
    address: cachedAddress,
  };
};
export const getCurrentWalletAddress = async (): Promise<string> => {
  if (cachedAddress) return cachedAddress;

  const provider = new ethers.BrowserProvider(window.ethereum!);
  await provider.send("eth_requestAccounts", []);
  const signer = await provider.getSigner();
  cachedAddress = (await signer.getAddress()).toLowerCase();
  return cachedAddress;
};