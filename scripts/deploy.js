const { ethers } = require("hardhat");

/**
 * Deploy AIImpactVault and all protocol adapters
 * 
 * HACKATHON TODO:
 * - Configure proper underlying asset (USDC/DAI testnet address)
 * - Deploy to actual testnet (Sepolia, Goerli, etc.)
 * - Verify contracts on Etherscan
 * - Save deployment addresses to config file
 * - Initialize vault with initial adapters
 * - Set AI agent address for automated strategies
 */
async function main() {
  const [deployer] = await ethers.getSigners();
  
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await ethers.provider.getBalance(deployer.address)).toString());
  
  // Use real USDC on Sepolia testnet
  const assetAddress = "0x94a9D9AC8a22534E3FaCa9F4e7F2E2cf85d5E4C8"; // USDC on Sepolia
  console.log("Using USDC on Sepolia:", assetAddress);
  
  // Deploy AIImpactVault
  console.log("\n2. Deploying AIImpactVault...");
  const AIImpactVault = await ethers.getContractFactory("AIImpactVault");
  const vault = await AIImpactVault.deploy(
    assetAddress,
    "AI Impact Vault Shares",
    "aiUSDC"
  );
  await vault.waitForDeployment();
  const vaultAddress = await vault.getAddress();
  console.log("AIImpactVault deployed to:", vaultAddress);
  
  // Deploy adapters
  console.log("\n3. Deploying protocol adapters...");

  const AaveAdapter = await ethers.getContractFactory("AaveAdapter");
  const aaveAdapter = await AaveAdapter.deploy(vaultAddress, assetAddress);
  await aaveAdapter.waitForDeployment();
  const aaveAdapterAddress = await aaveAdapter.getAddress();
  console.log("AaveAdapter deployed to:", aaveAdapterAddress);
  
  const MorphoAdapter = await ethers.getContractFactory("MorphoAdapter");
  const morphoAdapter = await MorphoAdapter.deploy(vaultAddress, assetAddress);
  await morphoAdapter.waitForDeployment();
  const morphoAdapterAddress = await morphoAdapter.getAddress();
  console.log("MorphoAdapter deployed to:", morphoAdapterAddress);
  
  const KalaniAdapter = await ethers.getContractFactory("KalaniAdapter");
  const kalaniAdapter = await KalaniAdapter.deploy(vaultAddress, assetAddress);
  await kalaniAdapter.waitForDeployment();
  const kalaniAdapterAddress = await kalaniAdapter.getAddress();
  console.log("KalaniAdapter deployed to:", kalaniAdapterAddress);
  
  const UniV4Adapter = await ethers.getContractFactory("UniV4Adapter");
  const uniAdapter = await UniV4Adapter.deploy(vaultAddress, assetAddress);
  await uniAdapter.waitForDeployment();
  const uniAdapterAddress = await uniAdapter.getAddress();
  console.log("UniV4Adapter deployed to:", uniAdapterAddress);
  
  // Deploy PublicGoodHook
  console.log("\n4. Deploying PublicGoodHook...");
  const PublicGoodHook = await ethers.getContractFactory("PublicGoodHook");
  const impactTreasury = deployer.address; // TODO: Set actual treasury address
  const donationBps = 10; // 0.1% of fees to public goods
  const hook = await PublicGoodHook.deploy(impactTreasury, donationBps);
  await hook.waitForDeployment();
  const hookAddress = await hook.getAddress();
  console.log("PublicGoodHook deployed to:", hookAddress);
  
  // Register adapters with vault
  console.log("\n5. Registering adapters with vault...");
  await vault.addAdapter(aaveAdapterAddress);
  console.log("Aave adapter registered");

  await vault.addAdapter(morphoAdapterAddress);
  console.log("Morpho adapter registered");

  await vault.addAdapter(kalaniAdapterAddress);
  console.log("Kalani adapter registered");

  await vault.addAdapter(uniAdapterAddress);
  console.log("UniswapV4 adapter registered");

  // Set Aave pool address for Sepolia testnet after all adapters are registered
  const AAVE_POOL_SEPOLIA = "0x6Ae43d3271ff6888e7Fc43Fd7321a503ff738951";
  try {
    await vault.setAavePool(aaveAdapterAddress, AAVE_POOL_SEPOLIA);
    console.log("AaveAdapter configured with Sepolia pool:", AAVE_POOL_SEPOLIA);
  } catch (error) {
    console.log("Warning: Could not set Aave pool (may not be available on Sepolia):", error.message);
  }
  
  // Set AI agent (for now, use deployer)
  console.log("\n6. Setting AI agent address...");
  await vault.setAIAgent(deployer.address);
  console.log("AI agent set to:", deployer.address);
  
  // Summary
  console.log("\n========================================");
  console.log("DEPLOYMENT SUMMARY");
  console.log("========================================");
  console.log("Underlying Asset:  ", assetAddress);
  console.log("AIImpactVault:     ", vaultAddress);
  console.log("AaveAdapter:       ", aaveAdapterAddress);
  console.log("MorphoAdapter:     ", morphoAdapterAddress);
  console.log("KalaniAdapter:     ", kalaniAdapterAddress);
  console.log("UniV4Adapter:      ", uniAdapterAddress);
  console.log("PublicGoodHook:    ", hookAddress);
  console.log("========================================");
  
  // TODO: Save addresses to deployments.json for frontend integration
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
