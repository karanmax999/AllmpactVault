import { motion } from 'framer-motion';
import { DollarSign, TrendingUp, Target, Network, BarChart3 } from 'lucide-react';
import StatsCard from './StatsCard';
import './Dashboard.css';

function Dashboard({ vaultData }) {
  console.log("Dashboard component loaded");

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
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" }
    }
  };

  return (
    <motion.div
      className="dashboard"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div
        className="dashboard-header"
        variants={itemVariants}
      >
        <motion.h2
          className="dashboard-title gradient-text"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <BarChart3 size={28} style={{ marginRight: '12px' }} />
          Vault Overview
        </motion.h2>
        <motion.p
          className="dashboard-subtitle"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          Real-time insights into your AI-optimized yield strategy
        </motion.p>
      </motion.div>

      <motion.div
        className="stats-grid"
        variants={containerVariants}
      >
        <StatsCard
          title="Total Value Locked"
          value={vaultData.totalAssets}
          subtitle="USDC"
          icon={DollarSign}
          delay={0.1}
        />

        <StatsCard
          title="Current APY"
          value={vaultData.currentAPY}
          subtitle="Weighted average"
          icon={TrendingUp}
          delay={0.2}
        />

        <StatsCard
          title="Your Shares"
          value={vaultData.userShares}
          subtitle="Vault tokens owned"
          icon={Target}
          delay={0.3}
        />

        <StatsCard
          title="Active Protocols"
          value={vaultData.adapters.length.toString()}
          subtitle="Aave, Morpho, UniV4"
          icon={Network}
          delay={0.4}
        />
      </motion.div>

      {vaultData.allocations.length > 0 && (
        <motion.div
          className="allocations-section glass-card slide-up"
          variants={itemVariants}
        >
          <motion.h3
            className="allocations-title gradient-text"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
          >
            Protocol Allocations
          </motion.h3>
          <motion.div
            className="allocations-bars"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {vaultData.allocations.map((item, index) => {
              const percentage = Number(item.allocation) / 100;
              const protocolNames = ['Aave', 'Morpho', 'Kalani', 'UniswapV4'];
              const protocolIcons = ['🏦', '🔄', '🎯', '🔗'];
              const colors = ['#B6509E', '#00D395', '#F59E0B', '#FF007A'];

              return percentage > 0 ? (
                <motion.div
                  key={index}
                  className="allocation-item"
                  variants={itemVariants}
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <div className="allocation-header">
                    <div className="protocol-info">
                      <span className="protocol-icon">{protocolIcons[index]}</span>
                      <span className="protocol-name">{protocolNames[index] || `Protocol ${index + 1}`}</span>
                    </div>
                    <span className="allocation-percent">{percentage.toFixed(1)}%</span>
                  </div>
                  <div className="allocation-bar-bg">
                    <motion.div
                      className="allocation-bar-fill"
                      style={{
                        background: `linear-gradient(90deg, ${colors[index % colors.length]}, ${colors[index % colors.length]}dd)`
                      }}
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 1, delay: 0.6 + index * 0.1, ease: "easeOut" }}
                    />
                  </div>
                </motion.div>
              ) : null;
            })}
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
}

export default Dashboard;
