import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { ethers } from 'ethers';
import { DollarSign, ArrowUpRight, ArrowDownLeft, Zap, AlertCircle, Wallet } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import './DepositWithdraw.css';

function DepositWithdraw({ vaultContract, account, onSuccess }) {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('deposit');
  const [tokenDecimals, setTokenDecimals] = useState(6);
  const [tokenBalance, setTokenBalance] = useState('0');
  const [maxWithdraw, setMaxWithdraw] = useState('0');
  const [isApproving, setIsApproving] = useState(false);

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
  };

  // Fetch token decimals and balances
  const fetchBalances = useCallback(async () => {
    if (!vaultContract || !account) return;

    try {
      const assetAddress = await vaultContract.asset();
      const tokenContract = new ethers.Contract(
        assetAddress,
        ['function decimals() view returns (uint8)', 'function balanceOf(address) view returns (uint256)'],
        vaultContract.runner
      );
      
      const decimals = await tokenContract.decimals();
      setTokenDecimals(decimals);

      const balance = await tokenContract.balanceOf(account);
      setTokenBalance(ethers.formatUnits(balance, decimals));

      const maxWithdrawAmount = await vaultContract.maxWithdraw(account);
      setMaxWithdraw(ethers.formatUnits(maxWithdrawAmount, decimals));
    } catch (error) {
      console.error('Error fetching balances:', error);
      toast.error('Failed to fetch account balances');
    }
  }, [vaultContract, account]);

  useEffect(() => {
    fetchBalances();
  }, [fetchBalances]);

  const handleDeposit = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (parseFloat(amount) > parseFloat(tokenBalance)) {
      toast.error('Insufficient token balance');
      return;
    }

    setLoading(true);
    const loadingToast = toast.loading('Processing deposit...', {
      style: {
        background: 'rgba(0, 0, 0, 0.8)',
        color: '#fff',
        border: '1px solid rgba(255, 255, 255, 0.1)',
      }
    });

    try {
      const assetAddress = await vaultContract.asset();
      const tokenContract = new ethers.Contract(
        assetAddress,
        [
          'function approve(address spender, uint256 amount) returns (bool)',
          'function allowance(address owner, address spender) view returns (uint256)'
        ],
        vaultContract.runner
      );

      const amountWei = ethers.parseUnits(amount, tokenDecimals);
      const vaultAddress = await vaultContract.getAddress();
      
      // Check current allowance
      const currentAllowance = await tokenContract.allowance(account, vaultAddress);
      
      if (currentAllowance < amountWei) {
        setIsApproving(true);
        toast.loading('Approving token spend...', { id: loadingToast });
        
        const approveTx = await tokenContract.approve(vaultAddress, amountWei);
        await approveTx.wait();
        
        setIsApproving(false);
      }

      toast.loading('Depositing funds...', { id: loadingToast });

      // Deposit
      const depositTx = await vaultContract.deposit(amountWei, account);
      await depositTx.wait();

      toast.success('Deposit successful! Funds allocated across protocols.', {
        id: loadingToast,
        duration: 4000,
        icon: '🚀',
        style: {
          background: 'rgba(34, 197, 94, 0.9)',
          color: '#fff',
          border: '1px solid rgba(34, 197, 94, 0.3)',
        }
      });

      setAmount('');
      fetchBalances(); // Refresh balances
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('Deposit error:', error);
      let errorMessage = 'Deposit failed';
      
      if (error.code === ethers.errors.CALL_EXCEPTION) {
        errorMessage = 'Transaction failed. Please check your balance and try again.';
      } else if (error.code === ethers.errors.ACTION_REJECTED) {
        errorMessage = 'Transaction was rejected by user';
      } else if (error.reason) {
        errorMessage = error.reason;
      }
      
      toast.error(errorMessage, {
        id: loadingToast,
        duration: 5000,
        icon: '❌',
        style: {
          background: 'rgba(239, 68, 68, 0.9)',
          color: '#fff',
          border: '1px solid rgba(239, 68, 68, 0.3)',
        }
      });
    }
    setLoading(false);
  };

  const handleWithdraw = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (parseFloat(amount) > parseFloat(maxWithdraw)) {
      toast.error('Insufficient shares or vault liquidity');
      return;
    }

    setLoading(true);
    const loadingToast = toast.loading('Processing withdrawal...', {
      style: {
        background: 'rgba(0, 0, 0, 0.8)',
        color: '#fff',
        border: '1px solid rgba(255, 255, 255, 0.1)',
      }
    });

    try {
      const amountWei = ethers.parseUnits(amount, tokenDecimals);
      const tx = await vaultContract.withdraw(amountWei, account, account);
      await tx.wait();

      toast.success('Withdrawal successful! Funds received in wallet.', {
        id: loadingToast,
        duration: 4000,
        icon: '💰',
        style: {
          background: 'rgba(34, 197, 94, 0.9)',
          color: '#fff',
          border: '1px solid rgba(34, 197, 94, 0.3)',
        }
      });

      setAmount('');
      fetchBalances(); // Refresh balances
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('Withdraw error:', error);
      let errorMessage = 'Withdrawal failed';
      
      if (error.code === ethers.errors.CALL_EXCEPTION) {
        errorMessage = 'Transaction failed. Please check your shares and try again.';
      } else if (error.code === ethers.errors.ACTION_REJECTED) {
        errorMessage = 'Transaction was rejected by user';
      } else if (error.reason) {
        errorMessage = error.reason;
      }
      
      toast.error(errorMessage, {
        id: loadingToast,
        duration: 5000,
        icon: '❌',
        style: {
          background: 'rgba(239, 68, 68, 0.9)',
          color: '#fff',
          border: '1px solid rgba(239, 68, 68, 0.3)',
        }
      });
    }
    setLoading(false);
  };

  const handleMaxClick = () => {
    if (activeTab === 'deposit') {
      setAmount(tokenBalance);
    } else {
      setAmount(maxWithdraw);
    }
  };

  return (
    <motion.div
      className="deposit-withdraw-card glass-card slide-up"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            backdropFilter: 'blur(10px)',
          }
        }}
      />

      <motion.div
        className="card-header"
        variants={itemVariants}
      >
        <motion.h3
          className="card-title gradient-text"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <DollarSign size={24} style={{ marginRight: '8px' }} />
          Manage Position
        </motion.h3>
      </motion.div>

      <motion.div
        className="tabs"
        variants={itemVariants}
      >
        <motion.button
          className={`tab ${activeTab === 'deposit' ? 'active' : ''}`}
          onClick={() => setActiveTab('deposit')}
          disabled={loading}
          whileHover={{ scale: loading ? 1 : 1.02 }}
          whileTap={{ scale: loading ? 1 : 0.98 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <ArrowUpRight size={18} style={{ marginRight: '6px' }} />
          Deposit
        </motion.button>
        <motion.button
          className={`tab ${activeTab === 'withdraw' ? 'active' : ''}`}
          onClick={() => setActiveTab('withdraw')}
          disabled={loading}
          whileHover={{ scale: loading ? 1 : 1.02 }}
          whileTap={{ scale: loading ? 1 : 0.98 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <ArrowDownLeft size={18} style={{ marginRight: '6px' }} />
          Withdraw
        </motion.button>
      </motion.div>

      <motion.div
        className="card-content"
        variants={itemVariants}
      >
        <motion.div
          className="input-group"
          variants={itemVariants}
        >
          <motion.div
            className="balance-info"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.4 }}
          >
            <Wallet size={16} style={{ marginRight: '6px' }} />
            <span>
              {activeTab === 'deposit' 
                ? `Balance: ${tokenBalance} USDC` 
                : `Available: ${maxWithdraw} USDC`}
            </span>
          </motion.div>
          
          <motion.label
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.4 }}
          >
            Amount (USDC)
          </motion.label>
          
          <div className="input-with-max">
            <motion.input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              step="0.01"
              min="0"
              className="amount-input glass-input"
              whileFocus={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300 }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.4 }}
            />
            <motion.button
              className="max-button"
              onClick={handleMaxClick}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              disabled={loading}
            >
              MAX
            </motion.button>
          </div>
        </motion.div>

        <motion.button
          className={`action-button ${activeTab === 'deposit' ? 'deposit-button' : 'withdraw-button'}`}
          onClick={activeTab === 'deposit' ? handleDeposit : handleWithdraw}
          disabled={loading || !amount || parseFloat(amount) <= 0}
          whileHover={{ scale: loading ? 1 : 1.02, y: loading ? 0 : -2 }}
          whileTap={{ scale: loading ? 1 : 0.98 }}
          transition={{ type: "spring", stiffness: 300 }}
          variants={itemVariants}
        >
          {loading ? (
            <>
              <div className="loading-spinner" />
              {isApproving ? 'Approving...' : 'Processing...'}
            </>
          ) : (
            <>
              {activeTab === 'deposit' ? (
                <>
                  <ArrowUpRight size={18} style={{ marginRight: '6px' }} />
                  Deposit Funds
                </>
              ) : (
                <>
                  <ArrowDownLeft size={18} style={{ marginRight: '6px' }} />
                  Withdraw Funds
                </>
              )}
            </>
          )}
        </motion.button>

        <motion.div
          className="info-text"
          variants={itemVariants}
        >
          <motion.div
            className="info-content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.5 }}
          >
            {activeTab === 'deposit' ? (
              <div className="info-item">
                <Zap size={16} style={{ color: '#00D395', marginRight: '8px' }} />
                <span>Funds will be automatically allocated across protocols for optimal yield</span>
              </div>
            ) : (
              <div className="info-item">
                <AlertCircle size={16} style={{ color: '#F59E0B', marginRight: '8px' }} />
                <span>Withdrawals are processed from the most liquid protocols first</span>
              </div>
            )}
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

export default DepositWithdraw;