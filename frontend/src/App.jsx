import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { motion } from 'framer-motion';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import DepositWithdraw from './components/DepositWithdraw';
import RiskImpactSlider from './components/RiskImpactSlider';
import EventLogs from './components/EventLogs';
import ProtocolChart from './components/ProtocolChart';
import './App.css';

// Import contract ABIs (you'll need to copy these from artifacts after compilation)
import VaultABI from '../../artifacts/contracts/AIImpactVault.sol/AIImpactVault.json';

function App() {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [vaultContract, setVaultContract] = useState(null);
  const [vaultData, setVaultData] = useState({
    totalAssets: '0',
    userShares: '0',
    userBalance: '0',
    currentAPY: '0',
    adapters: [],
    allocations: []
  });
  const [events, setEvents] = useState([]);

  // Replace with your deployed contract address
  const VAULT_ADDRESS = import.meta.env.VITE_VAULT_ADDRESS || '0x...';

  console.log("App rendering, account:", account);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  const connectWallet = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({
          method: 'eth_requestAccounts'
        });

        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();

        setAccount(accounts[0]);
        setProvider(provider);
        setSigner(signer);

        // Initialize contract
        if (VAULT_ADDRESS !== '0x...') {
          const contract = new ethers.Contract(
            VAULT_ADDRESS,
            VaultABI.abi,
            signer
          );
          setVaultContract(contract);
          await loadVaultData(contract, accounts[0]);
          await loadEvents(contract);
        }
      } catch (error) {
        console.error('Error connecting wallet:', error);
        alert('Failed to connect wallet: ' + error.message);
      }
    } else {
      alert('Please install MetaMask to use this app!');
    }
  };

  const loadVaultData = async (contract, userAddress) => {
    try {
      const totalAssets = await contract.totalAssets();
      const userShares = await contract.balanceOf(userAddress);
      const currentAPY = await contract.getCurrentAPY();
      const adapters = await contract.getAdapters();

      // Get allocations for each adapter
      const allocations = await Promise.all(
        adapters.map(async (addr) => {
          const alloc = await contract.adapterAllocations(addr);
          return { adapter: addr, allocation: alloc };
        })
      );

      setVaultData({
        totalAssets: ethers.formatUnits(totalAssets, 6),
        userShares: ethers.formatUnits(userShares, 18),
        currentAPY: (Number(currentAPY) / 100).toFixed(2),
        adapters,
        allocations
      });
    } catch (error) {
      console.error('Error loading vault data:', error);
    }
  };

  const loadEvents = async (contract) => {
    try {
      const filter = contract.filters.Rebalanced();
      const events = await contract.queryFilter(filter, -1000);

      const formattedEvents = events.map(event => ({
        type: 'Rebalanced',
        timestamp: new Date(Number(event.args[0]) * 1000).toLocaleString(),
        totalAssets: ethers.formatUnits(event.args[1], 6),
        blockNumber: event.blockNumber
      }));

      setEvents(formattedEvents);
    } catch (error) {
      console.error('Error loading events:', error);
    }
  };

  const refreshData = () => {
    if (vaultContract && account) {
      loadVaultData(vaultContract, account);
      loadEvents(vaultContract);
    }
  };

  useEffect(() => {
    // Auto-refresh data every 30 seconds
    const interval = setInterval(() => {
      if (vaultContract && account) {
        loadVaultData(vaultContract, account);
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [vaultContract, account]);

  return (
    <motion.div
      className="app"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <Header
        account={account}
        connectWallet={connectWallet}
      />

      <main className="main-content">
        {!account ? (
          <motion.div
            className="connect-prompt"
            variants={itemVariants}
          >
            <motion.img
              src="/logo.png"
              alt="AIImpactVault"
              className="logo-large"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.6 }}
            />
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
            >
              Welcome to AIImpactVault
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.6 }}
            >
              AI-Driven Cross-Protocol Yield Optimizer
            </motion.p>
            <motion.button
              onClick={connectWallet}
              className="connect-button-large"
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.6 }}
            >
              Connect Wallet to Get Started
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            variants={itemVariants}
            className="dashboard-container"
          >
            {console.log("Rendering Dashboard for:", account)}
            <Dashboard vaultData={vaultData} />

            <ProtocolChart vaultData={vaultData} />

            <motion.div
              className="action-grid"
              variants={itemVariants}
            >
              <DepositWithdraw
                vaultContract={vaultContract}
                account={account}
                onSuccess={refreshData}
              />

              <RiskImpactSlider
                vaultContract={vaultContract}
                account={account}
                onSuccess={refreshData}
              />
            </motion.div>

            <EventLogs events={events} />
          </motion.div>
        )}
      </main>
    </motion.div>
  );
}

export default App;
