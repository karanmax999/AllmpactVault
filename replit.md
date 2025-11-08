# AIImpactVault - DeFi Hackathon Project

## Project Overview
AIImpactVault is a Solidity/Hardhat-based DeFi hackathon project featuring an ERC-4626 compliant vault with multi-protocol yield optimization and AI-driven rebalancing.

## Architecture
- **Main Contract**: `AIImpactVault.sol` - ERC-4626 vault with adapter management
- **Adapters**: Protocol-specific integrations (Aave, Morpho, Kalani, UniswapV4)
- **Hooks**: Uniswap v4 hook for public goods donations
- **Scripts**: Deployment and AI rebalancing automation

## Project Structure
```
contracts/
├── AIImpactVault.sol           # Main vault (ERC-4626)
├── adapters/
│   ├── IAIAdapter.sol          # Standard interface
│   ├── AaveAdapter.sol         # Aave integration (stub)
│   ├── MorphoAdapter.sol       # Morpho integration (stub)
│   ├── KalaniAdapter.sol       # Kalani placeholder
│   └── UniV4Adapter.sol        # Uniswap v4 LP adapter
├── hooks/
│   └── PublicGoodHook.sol      # Fee donation mechanism
├── interfaces/
│   └── IERC20.sol              # Token interface
└── mocks/
    └── MockERC20.sol           # Testing token

scripts/
├── deploy.js                   # Deployment automation
└── rebalance.js                # AI strategy simulation

test/
└── AIImpactVault.test.js       # Comprehensive tests
```

## Recent Changes
**[2025-01-08]** Initial project creation
- Set up Hardhat environment with OpenZeppelin contracts
- Created ERC-4626 vault with multi-adapter support
- Implemented 4 protocol adapters (Aave, Morpho, Kalani, UniswapV4)
- Added Uniswap v4 PublicGoodHook for impact allocation
- Created deployment and rebalancing scripts
- Built comprehensive test suite with 20+ test cases
- Configured compile workflow

## Quick Start Commands
```bash
# Compile contracts
npm run compile

# Run tests (note: may prompt for Hardhat analytics on first run)
npm test

# Deploy to local network
npm run deploy

# Simulate AI rebalancing
npm run rebalance
```

## Development Status
**Ready for hackathon customization!**

All contracts contain extensive TODO comments marking areas for implementation:
- Protocol integrations (replace stubs with real contracts)
- AI strategy enhancement
- Risk/impact slider mechanism
- Fee collection logic
- Emergency mechanisms

## Technical Stack
- **Solidity**: 0.8.20
- **Framework**: Hardhat 2.19+
- **Libraries**: OpenZeppelin Contracts 5.0
- **Standards**: ERC-4626, ERC-20
- **Testing**: Hardhat Toolbox (Chai, Ethers)

## User Preferences
None specified yet.

## Notes for Development
- All adapters are currently stubs - implement real protocol integrations during hackathon
- Rebalancing logic needs actual fund movement implementation
- Tests are comprehensive but some test real fund transfers
- Workflow configured for contract compilation
- Project optimized for rapid iteration and customization
