const { expect } = require("chai");
const { ethers } = require("hardhat");

/**
 * Test suite for AIImpactVault and protocol adapters
 * 
 * HACKATHON TODO:
 * - Add tests for edge cases (zero deposits, max withdrawals)
 * - Test adapter failure scenarios
 * - Test rebalancing with actual fund movements
 * - Add gas optimization tests
 * - Test fee collection mechanisms
 * - Test access control (unauthorized rebalancing, etc.)
 * - Add integration tests with mock protocol contracts
 * - Test ERC4626 compliance fully
 */
describe("AIImpactVault", function () {
  let vault, mockToken;
  let aaveAdapter, morphoAdapter, kalaniAdapter, uniAdapter;
  let owner, aiAgent, user1, user2;
  
  const INITIAL_SUPPLY = ethers.parseUnits("1000000", 6); // 1M tokens
  const DEPOSIT_AMOUNT = ethers.parseUnits("1000", 6); // 1000 tokens
  
  beforeEach(async function () {
    [owner, aiAgent, user1, user2] = await ethers.getSigners();
    
    // Deploy mock underlying asset
    const MockERC20 = await ethers.getContractFactory("MockERC20");
    mockToken = await MockERC20.deploy("Mock USDC", "mUSDC", 6);
    await mockToken.waitForDeployment();
    
    // Deploy vault
    const AIImpactVault = await ethers.getContractFactory("AIImpactVault");
    vault = await AIImpactVault.deploy(
      await mockToken.getAddress(),
      "AI Impact Vault",
      "aiUSDC"
    );
    await vault.waitForDeployment();
    
    const vaultAddress = await vault.getAddress();
    const tokenAddress = await mockToken.getAddress();
    
    // Deploy adapters
    const AaveAdapter = await ethers.getContractFactory("AaveAdapter");
    aaveAdapter = await AaveAdapter.deploy(vaultAddress, tokenAddress);
    await aaveAdapter.waitForDeployment();
    
    const MorphoAdapter = await ethers.getContractFactory("MorphoAdapter");
    morphoAdapter = await MorphoAdapter.deploy(vaultAddress, tokenAddress);
    await morphoAdapter.waitForDeployment();
    
    const KalaniAdapter = await ethers.getContractFactory("KalaniAdapter");
    kalaniAdapter = await KalaniAdapter.deploy(vaultAddress, tokenAddress);
    await kalaniAdapter.waitForDeployment();
    
    const UniV4Adapter = await ethers.getContractFactory("UniV4Adapter");
    uniAdapter = await UniV4Adapter.deploy(vaultAddress, tokenAddress);
    await uniAdapter.waitForDeployment();
    
    // Transfer tokens to users for testing
    await mockToken.transfer(user1.address, DEPOSIT_AMOUNT * 10n);
    await mockToken.transfer(user2.address, DEPOSIT_AMOUNT * 10n);
  });
  
  describe("Deployment", function () {
    it("Should set the correct underlying asset", async function () {
      expect(await vault.asset()).to.equal(await mockToken.getAddress());
    });
    
    it("Should set the correct owner", async function () {
      expect(await vault.owner()).to.equal(owner.address);
    });
    
    it("Should have correct vault token name and symbol", async function () {
      expect(await vault.name()).to.equal("AI Impact Vault");
      expect(await vault.symbol()).to.equal("aiUSDC");
    });
  });
  
  describe("Adapter Management", function () {
    it("Should allow owner to add adapters", async function () {
      await expect(vault.addAdapter(await aaveAdapter.getAddress()))
        .to.emit(vault, "AdapterAdded")
        .withArgs(await aaveAdapter.getAddress(), "Aave");
      
      const adapters = await vault.getAdapters();
      expect(adapters.length).to.equal(1);
      expect(adapters[0]).to.equal(await aaveAdapter.getAddress());
    });
    
    it("Should prevent non-owner from adding adapters", async function () {
      await expect(
        vault.connect(user1).addAdapter(await aaveAdapter.getAddress())
      ).to.be.reverted;
    });
    
    it("Should allow owner to remove adapters", async function () {
      await vault.addAdapter(await aaveAdapter.getAddress());
      await vault.removeAdapter(await aaveAdapter.getAddress());
      
      const adapters = await vault.getAdapters();
      expect(adapters.length).to.equal(0);
    });
    
    it("Should track multiple adapters correctly", async function () {
      await vault.addAdapter(await aaveAdapter.getAddress());
      await vault.addAdapter(await morphoAdapter.getAddress());
      await vault.addAdapter(await uniAdapter.getAddress());
      
      const adapters = await vault.getAdapters();
      expect(adapters.length).to.equal(3);
    });
  });
  
  describe("AI Agent Management", function () {
    it("Should allow owner to set AI agent", async function () {
      await expect(vault.setAIAgent(aiAgent.address))
        .to.emit(vault, "AIAgentUpdated");
      
      expect(await vault.aiAgent()).to.equal(aiAgent.address);
    });
    
    it("Should prevent non-owner from setting AI agent", async function () {
      await expect(
        vault.connect(user1).setAIAgent(user1.address)
      ).to.be.reverted;
    });
  });
  
  describe("Deposits and Withdrawals", function () {
    beforeEach(async function () {
      // Approve vault to spend user tokens
      await mockToken.connect(user1).approve(await vault.getAddress(), DEPOSIT_AMOUNT);
    });
    
    it("Should allow users to deposit assets", async function () {
      const sharesBefore = await vault.balanceOf(user1.address);
      
      await vault.connect(user1).deposit(DEPOSIT_AMOUNT, user1.address);
      
      const sharesAfter = await vault.balanceOf(user1.address);
      expect(sharesAfter).to.be.gt(sharesBefore);
    });
    
    it("Should mint correct amount of shares on deposit", async function () {
      const shares = await vault.connect(user1).deposit.staticCall(
        DEPOSIT_AMOUNT,
        user1.address
      );
      
      // For first deposit, shares should equal assets (1:1 ratio)
      expect(shares).to.equal(DEPOSIT_AMOUNT);
    });
    
    it("Should allow users to withdraw assets", async function () {
      // First deposit
      await vault.connect(user1).deposit(DEPOSIT_AMOUNT, user1.address);
      
      const balanceBefore = await mockToken.balanceOf(user1.address);
      const withdrawAmount = DEPOSIT_AMOUNT / 2n;
      
      // Withdraw half
      await vault.connect(user1).withdraw(
        withdrawAmount,
        user1.address,
        user1.address
      );
      
      const balanceAfter = await mockToken.balanceOf(user1.address);
      expect(balanceAfter - balanceBefore).to.equal(withdrawAmount);
    });
    
    it("Should track totalAssets correctly", async function () {
      await vault.connect(user1).deposit(DEPOSIT_AMOUNT, user1.address);
      
      const totalAssets = await vault.totalAssets();
      expect(totalAssets).to.equal(DEPOSIT_AMOUNT);
    });
  });
  
  describe("Rebalancing", function () {
    beforeEach(async function () {
      // Set up adapters and AI agent
      await vault.addAdapter(await aaveAdapter.getAddress());
      await vault.addAdapter(await morphoAdapter.getAddress());
      await vault.addAdapter(await uniAdapter.getAddress());
      await vault.setAIAgent(aiAgent.address);
    });
    
    it("Should allow AI agent to rebalance", async function () {
      const allocations = [4000, 3000, 3000]; // 40%, 30%, 30%
      
      await expect(vault.connect(aiAgent).rebalance(allocations))
        .to.emit(vault, "Rebalanced");
    });
    
    it("Should allow owner to rebalance", async function () {
      const allocations = [4000, 3000, 3000];
      
      await expect(vault.connect(owner).rebalance(allocations))
        .to.emit(vault, "Rebalanced");
    });
    
    it("Should prevent unauthorized rebalancing", async function () {
      const allocations = [4000, 3000, 3000];
      
      await expect(
        vault.connect(user1).rebalance(allocations)
      ).to.be.revertedWith("Not authorized");
    });
    
    it("Should reject allocations that don't sum to 100%", async function () {
      const allocations = [4000, 3000, 2000]; // Only 90%
      
      await expect(
        vault.connect(aiAgent).rebalance(allocations)
      ).to.be.revertedWith("Allocations must sum to 100%");
    });
    
    it("Should update adapter allocations correctly", async function () {
      const allocations = [5000, 3000, 2000];
      
      await vault.connect(aiAgent).rebalance(allocations);
      
      const adapters = await vault.getAdapters();
      expect(await vault.adapterAllocations(adapters[0])).to.equal(5000);
      expect(await vault.adapterAllocations(adapters[1])).to.equal(3000);
      expect(await vault.adapterAllocations(adapters[2])).to.equal(2000);
    });
  });
  
  describe("APY Tracking", function () {
    beforeEach(async function () {
      await vault.addAdapter(await aaveAdapter.getAddress());
      await vault.addAdapter(await morphoAdapter.getAddress());
      await vault.setAIAgent(aiAgent.address);
    });
    
    it("Should calculate weighted APY correctly", async function () {
      // Set allocations: 50% Aave (4.5% APY), 50% Morpho (5.2% APY)
      await vault.connect(aiAgent).rebalance([5000, 5000]);
      
      const currentAPY = await vault.getCurrentAPY();
      
      // Expected: (450 * 0.5) + (520 * 0.5) = 485 (4.85%)
      expect(currentAPY).to.equal(485);
    });
    
    it("Should return 0 APY when no adapters", async function () {
      const emptyVault = await (await ethers.getContractFactory("AIImpactVault"))
        .deploy(await mockToken.getAddress(), "Test", "TEST");
      
      expect(await emptyVault.getCurrentAPY()).to.equal(0);
    });
  });
  
  describe("Adapter Interfaces", function () {
    it("Should return correct protocol names", async function () {
      expect(await aaveAdapter.getProtocolName()).to.equal("Aave");
      expect(await morphoAdapter.getProtocolName()).to.equal("Morpho");
      expect(await kalaniAdapter.getProtocolName()).to.equal("Kalani");
      expect(await uniAdapter.getProtocolName()).to.equal("UniswapV4");
    });
    
    it("Should return correct underlying asset", async function () {
      const tokenAddress = await mockToken.getAddress();
      expect(await aaveAdapter.getAsset()).to.equal(tokenAddress);
      expect(await morphoAdapter.getAsset()).to.equal(tokenAddress);
    });
    
    it("Should return stub APY values", async function () {
      expect(await aaveAdapter.getAPY()).to.equal(450); // 4.5%
      expect(await morphoAdapter.getAPY()).to.equal(520); // 5.2%
      expect(await uniAdapter.getAPY()).to.equal(950); // 9.5%
    });
  });
  
  describe("PublicGoodHook", function () {
    let hook;
    
    beforeEach(async function () {
      const PublicGoodHook = await ethers.getContractFactory("PublicGoodHook");
      hook = await PublicGoodHook.deploy(owner.address, 10); // 0.1% donation
      await hook.waitForDeployment();
    });
    
    it("Should deploy with correct parameters", async function () {
      expect(await hook.impactTreasury()).to.equal(owner.address);
      expect(await hook.donationBasisPoints()).to.equal(10);
    });
    
    it("Should allow treasury updates", async function () {
      await expect(hook.updateTreasury(user1.address))
        .to.emit(hook, "TreasuryUpdated");
      
      expect(await hook.impactTreasury()).to.equal(user1.address);
    });
    
    it("Should prevent invalid treasury address", async function () {
      await expect(
        hook.updateTreasury(ethers.ZeroAddress)
      ).to.be.revertedWith("Invalid treasury");
    });
  });
  
  describe("Fee Management", function () {
    it("Should allow owner to update fees within limits", async function () {
      await vault.setFees(200, 1000); // 2% management, 10% performance
      
      expect(await vault.managementFeeBps()).to.equal(200);
      expect(await vault.performanceFeeBps()).to.equal(1000);
    });
    
    it("Should reject excessive management fees", async function () {
      await expect(
        vault.setFees(600, 1000) // 6% > max 5%
      ).to.be.revertedWith("Max 5% management fee");
    });
    
    it("Should reject excessive performance fees", async function () {
      await expect(
        vault.setFees(200, 2100) // 21% > max 20%
      ).to.be.revertedWith("Max 20% performance fee");
    });
  });
});
