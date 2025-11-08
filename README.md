# AIImpactVault: Cross-Protocol AI-Driven ERC-4626 Vault for Optimized Yield + Public Goods

An intelligent DeFi vault that automatically optimizes yield across multiple lending protocols (Aave, Morpho, Kalani, Uniswap v4) while contributing to public goods through innovative hook mechanisms.

## 🎯 Project Overview

AIImpactVault is a hackathon project demonstrating the future of DeFi: AI-driven yield optimization combined with social impact. The vault aggregates liquidity and dynamically rebalances across various protocols to maximize returns while maintaining user-defined risk and impact preferences.

### Key Features

- **ERC-4626 Compliant**: Standard vault interface for seamless integrations
- **Multi-Protocol Support**: Adapters for Aave, Morpho, Kalani, and Uniswap v4
- **AI-Driven Rebalancing**: Automated yield optimization strategies
- **Public Goods Integration**: Uniswap v4 hook allocates trading fees to impact initiatives
- **Risk/Impact Slider**: (Coming soon) User-customizable strategy preferences
- **Transparent Governance**: On-chain tracking of all allocation decisions

## 🏗️ Architecture

```
AIImpactVault (ERC-4626)
├── Adapters
│   ├── AaveAdapter (lending)
│   ├── MorphoAdapter (optimized lending)
│   ├── KalaniAdapter (placeholder)
│   └── UniV4Adapter (concentrated liquidity)
├── Hooks
│   └── PublicGoodHook (fee donation mechanism)
└── AI Agent (automated rebalancing)
```

### How It Works

1. **Deposit**: Users deposit underlying assets (e.g., USDC) and receive vault shares
2. **Allocation**: Funds are distributed across protocol adapters based on AI strategy
3. **Rebalancing**: AI agent monitors APYs and rebalances to optimize returns
4. **Yield Generation**: Each adapter generates yield through its respective protocol
5. **Impact**: Trading fees from Uniswap v4 positions donate to public goods
6. **Withdrawal**: Users can withdraw their share of assets + accrued yield anytime

## 🚀 Quick Start (Replit)

This project is optimized for Replit and comes pre-configured with all dependencies.

### 1. Installation

Dependencies are already installed. If you need to reinstall:

```bash
npm install
```

### 2. Compile Contracts

```bash
npm run compile
```

### 3. Run Tests

```bash
npm test
```

### 4. Deploy (Local Hardhat Network)

```bash
npm run deploy
```

### 5. Simulate AI Rebalancing

```bash
npm run rebalance
```

## 📁 Project Structure

```
├── contracts/
│   ├── AIImpactVault.sol          # Main ERC-4626 vault contract
│   ├── adapters/
│   │   ├── IAIAdapter.sol         # Standard adapter interface
│   │   ├── AaveAdapter.sol        # Aave lending integration
│   │   ├── MorphoAdapter.sol      # Morpho protocol integration
│   │   ├── KalaniAdapter.sol      # Kalani protocol (placeholder)
│   │   └── UniV4Adapter.sol       # Uniswap v4 LP integration
│   ├── hooks/
│   │   └── PublicGoodHook.sol     # Uniswap v4 hook for donations
│   ├── interfaces/
│   │   └── IERC20.sol             # ERC20 interface
│   └── mocks/
│       └── MockERC20.sol          # Testing token
├── scripts/
│   ├── deploy.js                  # Deployment script
│   └── rebalance.js               # AI rebalancing simulation
├── test/
│   └── AIImpactVault.test.js      # Comprehensive test suite
├── hardhat.config.js              # Hardhat configuration
└── package.json                   # Project dependencies
```

## 🔧 Configuration

### Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
PRIVATE_KEY=your_private_key_here
SEPOLIA_RPC_URL=your_rpc_url
ETHERSCAN_API_KEY=your_api_key
```

### Network Configuration

Edit `hardhat.config.js` to add testnets/mainnet:

```javascript
networks: {
  sepolia: {
    url: process.env.SEPOLIA_RPC_URL,
    accounts: [process.env.PRIVATE_KEY]
  }
}
```

## 🧪 Testing

The test suite covers:

- ✅ Vault deposits and withdrawals
- ✅ Adapter management (add/remove)
- ✅ AI agent authorization
- ✅ Rebalancing logic and validation
- ✅ APY calculation and tracking
- ✅ Fee management
- ✅ Access control
- ✅ ERC-4626 compliance

Run tests with:

```bash
npx hardhat test
```

For gas reporting:

```bash
REPORT_GAS=true npx hardhat test
```

## 🤖 AI Strategy

The current implementation uses a simple APY-weighted allocation strategy. For production, integrate:

- Historical APY analysis and predictions
- Protocol risk scoring (smart contract audits, TVL, track record)
- Market condition analysis (volatility, trends)
- User preference integration (risk slider, impact goals)
- Gas optimization for rebalancing transactions
- Impermanent loss predictions for LP strategies

## 🎨 Customization Guide

### Adding a New Adapter

1. Create new adapter contract implementing `IAIAdapter`
2. Implement protocol-specific deposit/withdraw logic
3. Add APY fetching from protocol
4. Deploy adapter with vault address
5. Register adapter: `vault.addAdapter(adapterAddress)`

### Modifying AI Strategy

Edit `scripts/rebalance.js` → `calculateOptimalAllocation()`:

```javascript
function calculateOptimalAllocation(adapterAPYs) {
  // Your custom AI logic here
  // Consider: risk, impact, gas costs, etc.
  return allocations; // Array summing to 10000 (100%)
}
```

## 🚧 Hackathon TODOs

Current contracts include comprehensive `TODO` comments marking areas for expansion:

### High Priority
- [ ] Integrate real Aave v3 contracts (mainnet/testnet)
- [ ] Implement actual Morpho protocol integration
- [ ] Add Uniswap v4 concentrated liquidity logic
- [ ] Implement real fund movement in rebalance()
- [ ] Add emergency pause mechanisms
- [ ] Implement fee collection logic

### Medium Priority
- [ ] Add risk/impact slider UI integration
- [ ] Implement historical APY tracking
- [ ] Add adapter health monitoring
- [ ] Create comprehensive event logging
- [ ] Implement high water mark for performance fees
- [ ] Add governance mechanisms

### Low Priority
- [ ] Frontend dashboard
- [ ] Analytics and reporting
- [ ] Multi-asset vault support
- [ ] Integrate with AI/ML services (OpenAI, etc.)
- [ ] Add more protocol adapters

## 📊 Contract Addresses

After deployment, addresses will be logged. Example:

```
Underlying Asset:   0x...
AIImpactVault:      0x...
AaveAdapter:        0x...
MorphoAdapter:      0x...
KalaniAdapter:      0x...
UniV4Adapter:       0x...
PublicGoodHook:     0x...
```

## 🔐 Security Considerations

⚠️ **This is a hackathon prototype. NOT production ready.**

Before mainnet deployment:
- [ ] Complete professional security audit
- [ ] Implement comprehensive access controls
- [ ] Add circuit breakers and pause mechanisms
- [ ] Test extensively on testnets
- [ ] Verify all adapter integrations
- [ ] Implement upgrade mechanisms safely
- [ ] Add monitoring and alerting

## 📚 Resources

- [ERC-4626 Specification](https://eips.ethereum.org/EIPS/eip-4626)
- [Aave v3 Documentation](https://docs.aave.com/developers/)
- [Morpho Protocol Docs](https://docs.morpho.org/)
- [Uniswap v4 Hooks](https://docs.uniswap.org/contracts/v4/overview)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts/)

## 🤝 Contributing

This is a hackathon project! Feel free to:

1. Fork the repository
2. Create feature branches
3. Implement TODOs
4. Submit pull requests
5. Share improvements

## 📄 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

Built for [Hackathon Name] using:
- Hardhat development environment
- OpenZeppelin secure contracts
- Ethers.js for blockchain interaction
- Inspired by Yearn Finance, Rari Capital, and other yield aggregators

---

**Ready to optimize yield and create impact!** 🚀

For questions or support, see the contract TODOs or reach out to the team.
