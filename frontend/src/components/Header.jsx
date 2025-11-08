import { motion } from 'framer-motion';
import { Wallet, Zap } from 'lucide-react';
import './Header.css';

function Header({ account, connectWallet }) {
  return (
    <motion.header
      className="header glass-card"
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <div className="header-content">
        <motion.div
          className="logo-section"
          whileHover={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <motion.img
            src="/logo.png"
            alt="AIImpactVault Logo"
            className="logo"
            whileHover={{ rotate: 5 }}
            transition={{ type: "spring", stiffness: 400 }}
          />
          <div>
            <motion.h1
              className="title gradient-text"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
            >
              AIImpactVault
            </motion.h1>
            <motion.p
              className="subtitle"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
            >
              <Zap size={14} style={{ marginRight: '4px' }} />
              AI-Driven Cross-Protocol Yield Optimizer
            </motion.p>
          </div>
        </motion.div>

        {account ? (
          <motion.div
            className="account-info"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            <motion.div
              className="account-badge glass-card"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <motion.span
                className="account-indicator"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              ></motion.span>
              <Wallet size={16} style={{ marginRight: '8px', color: '#4ade80' }} />
              <span className="account-address">
                {account.slice(0, 6)}...{account.slice(-4)}
              </span>
            </motion.div>
          </motion.div>
        ) : (
          <motion.button
            onClick={connectWallet}
            className="connect-button btn-primary"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            <Wallet size={18} style={{ marginRight: '8px' }} />
            Connect Wallet
          </motion.button>
        )}
      </div>
    </motion.header>
  );
}

export default Header;
