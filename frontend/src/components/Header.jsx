import './Header.css';

function Header({ account, connectWallet }) {
  return (
    <header className="header">
      <div className="header-content">
        <div className="logo-section">
          <img src="/logo.png" alt="AIImpactVault Logo" className="logo" />
          <div>
            <h1 className="title">AIImpactVault</h1>
            <p className="subtitle">AI-Driven Yield Optimizer</p>
          </div>
        </div>
        
        {account ? (
          <div className="account-info">
            <div className="account-badge">
              <span className="account-indicator"></span>
              <span className="account-address">
                {account.slice(0, 6)}...{account.slice(-4)}
              </span>
            </div>
          </div>
        ) : (
          <button onClick={connectWallet} className="connect-button">
            Connect Wallet
          </button>
        )}
      </div>
    </header>
  );
}

export default Header;
