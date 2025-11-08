import { useState } from 'react';
import { ethers } from 'ethers';
import './DepositWithdraw.css';

function DepositWithdraw({ vaultContract, account, onSuccess }) {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('deposit');

  const handleDeposit = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    setLoading(true);
    try {
      // Approve vault to spend tokens first
      const assetAddress = await vaultContract.asset();
      const tokenContract = new ethers.Contract(
        assetAddress,
        ['function approve(address spender, uint256 amount) returns (bool)'],
        await vaultContract.runner
      );

      const amountWei = ethers.parseUnits(amount, 6);
      
      const approveTx = await tokenContract.approve(
        await vaultContract.getAddress(),
        amountWei
      );
      await approveTx.wait();

      // Deposit
      const depositTx = await vaultContract.deposit(amountWei, account);
      await depositTx.wait();

      alert('Deposit successful!');
      setAmount('');
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('Deposit error:', error);
      alert('Deposit failed: ' + error.message);
    }
    setLoading(false);
  };

  const handleWithdraw = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    setLoading(true);
    try {
      const amountWei = ethers.parseUnits(amount, 6);
      const tx = await vaultContract.withdraw(amountWei, account, account);
      await tx.wait();

      alert('Withdrawal successful!');
      setAmount('');
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('Withdraw error:', error);
      alert('Withdrawal failed: ' + error.message);
    }
    setLoading(false);
  };

  return (
    <div className="deposit-withdraw-card">
      <div className="card-header">
        <h3>Manage Position</h3>
      </div>

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'deposit' ? 'active' : ''}`}
          onClick={() => setActiveTab('deposit')}
        >
          Deposit
        </button>
        <button
          className={`tab ${activeTab === 'withdraw' ? 'active' : ''}`}
          onClick={() => setActiveTab('withdraw')}
        >
          Withdraw
        </button>
      </div>

      <div className="card-content">
        <div className="input-group">
          <label>Amount (USDC)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            step="0.01"
            min="0"
            className="amount-input"
          />
        </div>

        <button
          className={`action-button ${activeTab === 'deposit' ? 'deposit-button' : 'withdraw-button'}`}
          onClick={activeTab === 'deposit' ? handleDeposit : handleWithdraw}
          disabled={loading || !amount}
        >
          {loading ? 'Processing...' : activeTab === 'deposit' ? 'Deposit' : 'Withdraw'}
        </button>

        <div className="info-text">
          {activeTab === 'deposit' ? (
            <p>💡 Funds will be automatically allocated across protocols for optimal yield</p>
          ) : (
            <p>💡 Withdrawals are processed from the most liquid protocols first</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default DepositWithdraw;
