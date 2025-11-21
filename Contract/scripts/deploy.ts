import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();

  // Deploy MyNFT
  const MyNFT = await ethers.getContractFactory("MyNFT");
  const myNFT = await MyNFT.deploy();
  await myNFT.waitForDeployment();
  console.log("MyNFT:", await myNFT.getAddress());

  // Deploy MyToken (ERC-20)
  const MyToken = await ethers.getContractFactory("MyToken");
  const myToken = await MyToken.deploy("My Token", "MYT");
  await myToken.waitForDeployment();
  console.log("MyToken:", await myToken.getAddress());

  // Deploy Factory
  const Factory = await ethers.getContractFactory("UniswapV2Factory");
  const factory = await Factory.deploy(deployer.address);  // _feeToSetter = deployer
  await factory.waitForDeployment();
  console.log("Factory:", await factory.getAddress());

  // Deploy Router
  const Router = await ethers.getContractFactory("UniswapV2Router02");
  const router = await Router.deploy(await factory.getAddress(), "0x7b79995e5f793A07Bc00c21412e50Ecae098E7f9");  // WETH Sepolia
  await router.waitForDeployment();
  console.log("Router:", await router.getAddress());

  // Tạo pool MYTOKEN / USDC (giả sử USDC address)
  const usdc = "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238";  // USDC Sepolia
  await factory.createPair(await myToken.getAddress(), usdc);
  console.log("Pool created");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});