import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import DepositWithdraw from './components/DepositWithdraw';
import RiskImpactSlider from './components/RiskImpactSlider';
import EventLogs from './components/EventLogs';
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
    <div className="app">
      <Header 
        account={account} 
        connectWallet={connectWallet}
      />
      
      <main className="main-content">
        {!account ? (
          <div className="connect-prompt">
            <img src="/logo.png" alt="AIImpactVault" className="logo-large" />
            <h2>Welcome to AIImpactVault</h2>
            <p>AI-Driven Cross-Protocol Yield Optimizer</p>
            <button onClick={connectWallet} className="connect-button-large">
              Connect Wallet to Get Started
            </button>
          </div>
        ) : (
          <>
            <Dashboard vaultData={vaultData} />
            
            <div className="action-grid">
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
            </div>
            
            <EventLogs events={events} />
          </>
        )}
      </main>
    </div>
  );
}

export default App;
