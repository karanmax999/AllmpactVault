const { ethers } = require("hardhat");

/**
 * Enhanced AI-driven rebalancing strategy with live APY fetching
 * Simulates integration with external APIs for protocol risk and APY data
 */

/**
 * Simulate fetching live APY data from protocols
 * In production, this would call actual DeFi APIs (DefiLlama, Aave subgraph, etc.)
 */
async function fetchLiveAPYs(adapters) {
  console.log("\n🔍 Fetching live protocol APYs...");
  
  const apyData = [];
  
  for (const adapter of adapters) {
    const adapterContract = await ethers.getContractAt("IAIAdapter", adapter);
    const protocol = await adapterContract.getProtocolName();
    const apy = await adapterContract.getAPY();
    
    // Simulate adding risk score from external API
    const riskScore = calculateRiskScore(protocol);
    const impactScore = calculateImpactScore(protocol);
    
    apyData.push({
      address: adapter,
      protocol,
      apy: Number(apy),
      riskScore,
      impactScore
    });
    
    console.log(`  ${protocol.padEnd(12)} APY: ${(Number(apy) / 100).toFixed(2)}% | Risk: ${riskScore} | Impact: ${impactScore}`);
  }
  
  return apyData;
}

/**
 * Calculate protocol risk score (0-100)
 * Lower is safer
 */
function calculateRiskScore(protocol) {
  const riskScores = {
    'Aave': 20,        // Low risk, audited, battle-tested
    'Morpho': 30,      // Medium-low risk, newer but audited
    'Kalani': 60,      // Higher risk, less proven
    'UniswapV4': 40    // Medium risk, impermanent loss exposure
  };
  return riskScores[protocol] || 50;
}

/**
 * Calculate impact score (0-100)
 * Higher = more public goods support
 */
function calculateImpactScore(protocol) {
  const impactScores = {
    'Aave': 10,        // Minimal impact focus
    'Morpho': 20,      // Some community focus
    'Kalani': 30,      // Moderate impact
    'UniswapV4': 80    // High impact via PublicGoodHook
  };
  return impactScores[protocol] || 0;
}

/**
 * AI-optimized allocation algorithm
 * Considers: APY, risk, impact, and user preferences
 */
function calculateOptimalAllocation(apyData, userRiskTolerance = 50, userImpactPriority = 50) {
  console.log("\n🤖 AI Strategy: Multi-Factor Optimization");
  console.log(`User Preferences: Risk Tolerance=${userRiskTolerance}, Impact Priority=${userImpactPriority}`);
  
  // Calculate scores for each protocol
  const scores = apyData.map(data => {
    // APY component (40% weight)
    const apyScore = data.apy;
    
    // Risk-adjusted component (30% weight)
    // Lower risk = better for conservative users
    const riskPenalty = Math.abs(userRiskTolerance - data.riskScore);
    const riskAdjustedScore = 100 - riskPenalty;
    
    // Impact component (30% weight)
    // Higher impact = better for impact-focused users
    const impactBonus = (data.impactScore * userImpactPriority) / 100;
    
    // Weighted total score
    const totalScore = (
      (apyScore * 0.4) + 
      (riskAdjustedScore * 0.3) + 
      (impactBonus * 0.3)
    );
    
    return {
      ...data,
      score: totalScore
    };
  });
  
  // Normalize scores to allocations (sum to 10000)
  const totalScore = scores.reduce((sum, s) => sum + s.score, 0);
  
  if (totalScore === 0) {
    // Equal allocation if no scores
    const equalAlloc = Math.floor(10000 / scores.length);
    return scores.map(() => equalAlloc);
  }
  
  let allocations = scores.map(s => Math.floor((s.score / totalScore) * 10000));
  
  // Ensure sum is exactly 10000 (handle rounding)
  const sum = allocations.reduce((a, b) => a + b, 0);
  allocations[0] += 10000 - sum;
  
  // Apply minimum/maximum constraints
  allocations = allocations.map(alloc => {
    if (alloc < 500) return 0; // Min 5% or skip
    if (alloc > 5000) return 5000; // Max 50% to any protocol
    return alloc;
  });
  
  // Re-normalize after constraints
  const constrainedSum = allocations.reduce((a, b) => a + b, 0);
  if (constrainedSum > 0) {
    allocations = allocations.map(alloc => 
      Math.floor((alloc / constrainedSum) * 10000)
    );
    const finalSum = allocations.reduce((a, b) => a + b, 0);
    allocations[0] += 10000 - finalSum;
  }
  
  console.log("\n📊 Allocation Breakdown:");
  scores.forEach((s, i) => {
    console.log(`  ${s.protocol.padEnd(12)} ${(allocations[i] / 100).toFixed(1)}% (Score: ${s.score.toFixed(2)})`);
  });
  
  return allocations;
}

/**
 * Calculate expected vault APY with new allocations
 */
function calculateExpectedAPY(apyData, allocations) {
  return apyData.reduce((total, data, i) => {
    return total + (data.apy * allocations[i] / 10000);
  }, 0);
}

async function main() {
  const [signer] = await ethers.getSigners();
  
  console.log("========================================");
  console.log("AI-DRIVEN REBALANCING SIMULATION");
  console.log("========================================");
  console.log("AI Agent Address:", signer.address);
  
  // Load vault address from env or use placeholder
  const vaultAddress = process.env.VAULT_ADDRESS;
  
  if (!vaultAddress || vaultAddress === "0x...") {
    console.log("\n⚠️  VAULT_ADDRESS not set. Running demo simulation...\n");
    
    // Demo mode with mock data
    const mockAPYs = [
      { protocol: "Aave", apy: 450, riskScore: 20, impactScore: 10 },
      { protocol: "Morpho", apy: 520, riskScore: 30, impactScore: 20 },
      { protocol: "Kalani", apy: 380, riskScore: 60, impactScore: 30 },
      { protocol: "UniswapV4", apy: 950, riskScore: 40, impactScore: 80 }
    ];
    
    console.log("📈 Protocol Data:");
    mockAPYs.forEach(p => {
      console.log(`  ${p.protocol.padEnd(12)} APY: ${(p.apy/100).toFixed(2)}% | Risk: ${p.riskScore} | Impact: ${p.impactScore}`);
    });
    
    // Test different user preference scenarios
    const scenarios = [
      { name: "Conservative Investor", risk: 20, impact: 20 },
      { name: "Balanced Investor", risk: 50, impact: 50 },
      { name: "Impact-Focused", risk: 40, impact: 90 },
      { name: "Aggressive Yield", risk: 90, impact: 10 }
    ];
    
    scenarios.forEach(scenario => {
      console.log(`\n\n📋 Scenario: ${scenario.name}`);
      console.log(`   Risk Tolerance: ${scenario.risk}, Impact Priority: ${scenario.impact}`);
      
      const allocations = calculateOptimalAllocation(mockAPYs, scenario.risk, scenario.impact);
      const expectedAPY = calculateExpectedAPY(mockAPYs, allocations);
      
      console.log(`   Expected Vault APY: ${(expectedAPY / 100).toFixed(2)}%`);
    });
    
    console.log("\n\n💡 To run with actual deployment:");
    console.log("   export VAULT_ADDRESS=<deployed_vault_address>");
    console.log("   npm run rebalance");
    
    return;
  }
  
  // Production mode: Execute actual rebalancing
  console.log("\n🔗 Connecting to vault at:", vaultAddress);
  const vault = await ethers.getContractAt("AIImpactVault", vaultAddress);
  
  // Get adapters
  const adapters = await vault.getAdapters();
  console.log(`Found ${adapters.length} protocol adapters`);
  
  // Fetch live APY and risk data
  const apyData = await fetchLiveAPYs(adapters);
  
  // Get user preferences (using default 50/50 for system rebalance)
  // In production, you might aggregate preferences from all users
  const riskTolerance = parseInt(process.env.RISK_TOLERANCE) || 50;
  const impactPriority = parseInt(process.env.IMPACT_PRIORITY) || 50;
  
  // Calculate optimal allocation
  const newAllocations = calculateOptimalAllocation(apyData, riskTolerance, impactPriority);
  
  // Calculate expected improvement
  const currentAPY = await vault.getCurrentAPY();
  const expectedAPY = calculateExpectedAPY(apyData, newAllocations);
  
  console.log(`\n📊 Performance:`);
  console.log(`   Current APY:  ${(Number(currentAPY) / 100).toFixed(2)}%`);
  console.log(`   Expected APY: ${(expectedAPY / 100).toFixed(2)}%`);
  console.log(`   Improvement:  ${((expectedAPY - Number(currentAPY)) / 100).toFixed(2)}%`);
  
  // Execute rebalancing
  console.log("\n🔄 Executing rebalancing transaction...");
  const tx = await vault.rebalance(newAllocations);
  console.log("   Transaction hash:", tx.hash);
  
  const receipt = await tx.wait();
  console.log("✅ Rebalancing completed!");
  console.log(`   Gas used: ${receipt.gasUsed.toString()}`);
  console.log(`   Block: ${receipt.blockNumber}`);
  
  // Verify new state
  const totalAssets = await vault.totalAssets();
  console.log(`\n💰 Total Assets: ${ethers.formatUnits(totalAssets, 6)} USDC`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
