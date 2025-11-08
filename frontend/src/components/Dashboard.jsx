import './Dashboard.css';

function Dashboard({ vaultData }) {
  return (
    <div className="dashboard">
      <h2 className="dashboard-title">Vault Overview</h2>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <p className="stat-label">Total Value Locked</p>
            <p className="stat-value">${parseFloat(vaultData.totalAssets).toLocaleString()}</p>
            <p className="stat-subtext">USDC</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">📈</div>
          <div className="stat-content">
            <p className="stat-label">Current APY</p>
            <p className="stat-value">{vaultData.currentAPY}%</p>
            <p className="stat-subtext">Weighted average</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">🎯</div>
          <div className="stat-content">
            <p className="stat-label">Your Shares</p>
            <p className="stat-value">{parseFloat(vaultData.userShares).toFixed(4)}</p>
            <p className="stat-subtext">aiUSDC tokens</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">🌐</div>
          <div className="stat-content">
            <p className="stat-label">Active Protocols</p>
            <p className="stat-value">{vaultData.adapters.length}</p>
            <p className="stat-subtext">Aave, Morpho, UniV4</p>
          </div>
        </div>
      </div>
      
      {vaultData.allocations.length > 0 && (
        <div className="allocations-section">
          <h3 className="allocations-title">Protocol Allocations</h3>
          <div className="allocations-bars">
            {vaultData.allocations.map((item, index) => {
              const percentage = Number(item.allocation) / 100;
              const protocolNames = ['Aave', 'Morpho', 'Kalani', 'UniswapV4'];
              const colors = ['#2ECC71', '#3498DB', '#9B59B6', '#E74C3C'];
              
              return percentage > 0 ? (
                <div key={index} className="allocation-item">
                  <div className="allocation-header">
                    <span className="protocol-name">{protocolNames[index] || `Protocol ${index + 1}`}</span>
                    <span className="allocation-percent">{percentage.toFixed(1)}%</span>
                  </div>
                  <div className="allocation-bar-bg">
                    <div 
                      className="allocation-bar-fill"
                      style={{ 
                        width: `${percentage}%`,
                        background: colors[index % colors.length]
                      }}
                    />
                  </div>
                </div>
              ) : null;
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
