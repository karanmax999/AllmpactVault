# 🏆 AIImpactVault - AI-Driven Cross-Protocol Yield Optimizer

<div align="center">

![AIImpactVault Logo](./frontend/public/logo.png)

**Premium Black & Gold DeFi Vault with Intelligent Rebalancing**

*Maximize Yield • Amplify Impact • Automated Intelligence*

[![Solidity](https://img.shields.io/badge/Solidity-0.8.20-blue)](https://soliditylang.org/)
[![React](https://img.shields.io/badge/React-18-blue)](https://reactjs.org/)
[![Hardhat](https://img.shields.io/badge/Hardhat-2.19-yellow)](https://hardhat.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](https://opensource.org/licenses/MIT)

[Live Demo](#-live-demo) • [Documentation](#-architecture) • [Video Walkthrough](#-demo-video)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Hackathon Submission](#-hackathon-submission---octant-defi-2025)
- [Key Features](#-key-features)
- [Screenshots](#-screenshots)
- [Live Demo](#-live-demo)
- [Quick Start](#-quick-start)
- [Architecture](#-architecture)
- [Technical Stack](#-technical-stack)
- [Smart Contracts](#-smart-contracts)
- [Frontend Features](#-frontend-features)
- [Testing & Security](#-testing--security)
- [Development Guide](#-development-guide)
- [Deployment](#-deployment)
- [Roadmap](#-future-roadmap)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌟 Overview

**AIImpactVault** is a next-generation DeFi yield aggregator that combines cutting-edge AI-driven optimization with a commitment to public goods funding. Built on Ethereum and deployed on Sepolia testnet, it provides users with:

✨ **Intelligent Yield Optimization** - AI-powered allocation across Aave, Morpho, Kalani, and Uniswap v4  
💎 **Premium User Experience** - Luxury black & gold interface with glassmorphism and smooth animations  
🌍 **Public Goods Impact** - Automated fee donations via Uniswap v4 hooks  
🎯 **User Control** - Customizable risk/impact preferences with real-time rebalancing  
🔒 **Battle-Tested Security** - ERC-4626 compliant with comprehensive testing  

**The Problem We Solve:**
- DeFi users struggle to optimize yields across multiple protocols manually
- Public goods funding lacks sustainable, automated mechanisms
- Complex UIs make DeFi inaccessible to mainstream users
- No way to personalize yield strategies based on individual risk/impact preferences

**Our Solution:**
AIImpactVault automates cross-protocol yield optimization while enabling users to contribute to public goods effortlessly, all wrapped in an intuitive, premium interface.

---

## 🎯 Hackathon Submission - Octant DeFi 2025

### 🏅 Track Participation

| Track | Integration | Status |
|-------|-------------|--------|
| **Best Use of Aave v3** | Live Aave pool integration with deposit/withdraw via AaveAdapter | ✅ Complete |
| **Best Use of Morpho V2** | Morpho lending optimization with custom adapter | ✅ Complete |
| **Best Use of Uniswap v4 Hooks** | PublicGoodHook for automated fee donations | ✅ Complete |
| **Best Yield Donating Strategy** | Multi-protocol yield aggregation with public goods allocation | ✅ Complete |
| **Best Public Goods Projects** | Impact-first design with transparent donation tracking | ✅ Complete |
| **Best Code Quality** | Modular architecture, comprehensive tests, clean documentation | ✅ Complete |
| **Most Creative Use of Octant v2** | AI-driven personalization with risk/impact sliders | ✅ Complete |

### 🎥 Demo Video

[📹 Watch 3-Minute Demo Walkthrough](#) *(Add your video link here)*

---

## ✨ Key Features

### 🎨 Premium Black & Gold UI

<table>
<tr>
<td width="50%">

**Visual Excellence**
- 🖤 Pure black (#0a0a0a) backgrounds for luxury aesthetic
- ✨ 24K gold (#D4AF37, #FFD700) accents and highlights
- 💎 Glassmorphism cards with frosted glass effects
- 🌊 Smooth entrance animations with Framer Motion
- 📱 Fully responsive (mobile, tablet, desktop)

</td>
<td width="50%">

**Interactive Elements**
- 🎯 Animated stat cards with countup numbers
- 📊 Interactive Chart.js visualizations
- 🔄 Real-time data updates
- ⚡ Micro-interactions on hover/click
- 🎭 Toast notifications for transactions

</td>
</tr>
</table>

### 💰 Multi-Protocol Vault Architecture

```
AIImpactVault (ERC-4626)
│
├─ 🔵 Aave v3 Adapter
│  └─ Supply/withdraw USDC
│  └─ Earn lending yields
│  └─ Live APY tracking
│
├─ 🟢 Morpho Adapter  
│  └─ Optimized lending positions
│  └─ Enhanced yield potential
│  └─ Position management
│
├─ 🟠 Kalani Adapter
│  └─ Future protocol integration
│  └─ Additional yield sources
│
├─ 🟣 Uniswap v4 Adapter
│  └─ Concentrated liquidity positions
│  └─ Custom hook integration
│  └─ LP fee collection
│
└─ 💚 PublicGoodHook
   └─ Automated fee donations
   └─ Multi-beneficiary support
   └─ Impact tracking
```

### 🤖 AI-Driven Rebalancing

**How It Works:**

1. **User Preferences** - Set risk tolerance (0-100) and impact priority (0-100) via sliders
2. **AI Optimization** - Algorithm weighs APY, risk, and impact scores to determine optimal allocation
3. **Automated Execution** - Vault rebalances funds across adapters based on strategy
4. **Transparent Logging** - All actions recorded on-chain with event emissions

**Example Strategy:**
```
Risk: 50 (Balanced) + Impact: 70 (High Impact)
→ AI allocates: 40% Aave, 30% Morpho, 30% UniV4 with 20% fees to PublicGoodHook
```

### 💚 Public Goods Integration

**Uniswap v4 PublicGoodHook Features:**
- ✅ Automatic fee splitting on every swap
- ✅ Configurable beneficiary addresses
- ✅ Transparent donation tracking
- ✅ Impact dashboard visualization
- ✅ Multi-protocol donation support

---

## 📸 Screenshots

### 🏠 Landing Page
<img src="./frontend/public/screenshots/landing.png" alt="Landing Page" width="100%">

*Premium black & gold landing with animated logo and clear call-to-action*

---

### 📊 Dashboard Overview
<img src="./frontend/public/screenshots/dashboard.png" alt="Dashboard" width="100%">

*Real-time vault statistics with gold stat cards showing TVL, APY, shares, and active protocols*

---

### 💰 Deposit & Withdraw Interface
<img src="./frontend/public/screenshots/deposit.png" alt="Deposit Interface" width="100%">

*Intuitive deposit/withdraw tabs with MAX button, balance display, and clear action buttons*

---

### 🎯 Risk/Impact Preferences
<img src="./frontend/public/screenshots/preferences.png" alt="Preferences" width="100%">

*Interactive sliders for risk tolerance and impact priority with real-time strategy preview*

---

### 📈 Protocol Distribution Chart
<img src="./frontend/public/screenshots/chart.png" alt="Chart" width="100%">

*Beautiful donut chart showing allocation across protocols with gold color scheme*

---

## 📊 Live Demo

### 🌐 Deployed Contracts (Sepolia Testnet)

| Contract | Address | Etherscan |
|----------|---------|-----------|
| **AIImpactVault** | `0xF8F324DacbbADabDD25830B4216F93E37486D185` | [View →](https://sepolia.etherscan.io/address/0xF8F324DacbbADabDD25830B4216F93E37486D185) |
| **AaveAdapter** | `0x45F609DcE94DEEDa29aa4E740e218E68dD922752` | [View →](https://sepolia.etherscan.io/address/0x45F609DcE94DEEDa29aa4E740e218E68dD922752) |
| **MorphoAdapter** | `0x23f6783b10629C2533dfE6cdd85006B00215b3Ae` | [View →](https://sepolia.etherscan.io/address/0x23f6783b10629C2533dfE6cdd85006B00215b3Ae) |
| **KalaniAdapter** | `0x173C62B7B9e93Ad4D724A4ea276fFD07d10966b2` | [View →](https://sepolia.etherscan.io/address/0x173C62B7B9e93Ad4D724A4ea276fFD07d10966b2) |
| **UniV4Adapter** | `0x459046A2c70792c1E6d876AfeadaAA61005A2dcc` | [View →](https://sepolia.etherscan.io/address/0x459046A2c70792c1E6d876AfeadaAA61005A2dcc) |
| **PublicGoodHook** | `0x963923Aa5A8605378eE87Bc6C216Fc6ADd66B439` | [View →](https://sepolia.etherscan.io/address/0x963923Aa5A8605378eE87Bc6C216Fc6ADd66B439) |

**Underlying Asset (Sepolia USDC):** `0x94a9D9AC8a22534E3FaCa9F4e7F2E2cf85d5E4C8`

### 🖥️ Frontend Access

**Local Development:**
```
http://localhost:5000
```

**Requirements:**
- MetaMask wallet extension
- Sepolia testnet ETH for gas
- Sepolia USDC for deposits ([Get from faucet](https://faucet.circle.com/))

---

## 🚀 Quick Start

### Prerequisites

```
✅ Node.js 18+ installed
✅ npm or yarn package manager
✅ MetaMask browser extension
✅ Sepolia ETH (get from faucet)
✅ Git for cloning repository
```

### Installation

```
# 1. Clone the repository
git clone https://github.com/yourusername/AIImpactVault.git
cd AIImpactVault

# 2. Install root dependencies
npm install

# 3. Install frontend dependencies
cd frontend
npm install
cd ..
```

### Configuration

```
# 1. Create environment file
cp .env.example .env

# 2. Edit .env with your credentials
nano .env
```

**Required Environment Variables:**

```
# Deployment
PRIVATE_KEY=your_wallet_private_key_without_0x_prefix
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
MAINNET_RPC_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY

# Contract Verification
ETHERSCAN_API_KEY=your_etherscan_api_key

# Frontend (in frontend/.env)
VITE_VAULT_ADDRESS=0xF8F324DacbbADabDD25830B4216F93E37486D185
```

### Running the Application

```
# Start frontend development server
cd frontend
npm run dev

# Application will be available at:
# http://localhost:5000
```

### Using the Vault

**Step-by-Step Guide:**

1. **Connect Wallet**
   - Click "Connect Wallet" button in header
   - Approve MetaMask connection
   - Ensure you're on Sepolia testnet

2. **Get Test USDC**
   - Visit [Circle USDC Faucet](https://faucet.circle.com/)
   - Request Sepolia USDC tokens
   - Confirm receipt in MetaMask

3. **Deposit Funds**
   - Enter amount in deposit field or click MAX
   - Click "Approve" to allow vault to spend USDC
   - Wait for approval transaction
   - Click "Deposit Funds"
   - Confirm transaction in MetaMask
   - Wait for confirmation

4. **Set Preferences**
   - Adjust "Risk Tolerance" slider (0=Conservative, 100=Aggressive)
   - Adjust "Impact Priority" slider (0=Yield Only, 100=Max Impact)
   - Click "Update Preferences"
   - Confirm transaction

5. **Monitor Performance**
   - View your shares in "Your Shares" card
   - Check current APY in "Current APY" card
   - See protocol distribution in chart
   - Review transactions in "Recent Activity"

6. **Withdraw**
   - Switch to "Withdraw" tab
   - Enter amount or click MAX
   - Click "Withdraw Funds"
   - Confirm transaction
   - Receive USDC back to wallet

---

## 🏗️ Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────┐
│                    USER INTERFACE                        │
│  React + Vite + Framer Motion + Chart.js + Ethers.js   │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│                 WEB3 CONNECTION LAYER                    │
│        MetaMask Integration + Contract ABIs              │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│              AIImpactVault (ERC-4626)                    │
│  -  Deposit/Withdraw     -  Share Accounting               │
│  -  User Preferences     -  Rebalancing Logic              │
└─┬───────────┬──────────┬──────────┬──────────────────┬──┘
  │           │          │          │                  │
  ↓           ↓          ↓          ↓                  ↓
┌────┐    ┌────┐    ┌────┐    ┌────┐         ┌─────────┐
│Aave│    │Morph│   │Kala│    │UniV4│        │PublicGood│
│Ada.│    │o Ad.│   │ni Ad│    │Ada.│        │  Hook    │
└─┬──┘    └─┬──┘    └─┬──┘    └─┬──┘        └────┬─────┘
  │         │         │         │                 │