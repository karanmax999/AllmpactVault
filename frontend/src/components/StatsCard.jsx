import { motion } from 'framer-motion';
import { TrendingUp, DollarSign, PieChart, Activity } from 'lucide-react';
import CountUp from 'react-countup';
import GoldCard from './shared/GoldCard';
import './StatsCard.css';

function StatsCard({ title, value, subtitle, icon: Icon, delay = 0, isAnimated = true }) {
  const formatValue = (val) => {
    if (typeof val === 'string' && val.includes('$')) {
      return val;
    }
    if (typeof val === 'number') {
      if (val >= 1000000) {
        return `$${(val / 1000000).toFixed(2)}M`;
      } else if (val >= 1000) {
        return `$${(val / 1000).toFixed(1)}K`;
      }
      return `$${val.toFixed(2)}`;
    }
    return val;
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.6,
        delay: delay * 0.1,
        ease: "easeOut"
      }
    }
  };

  const iconVariants = {
    hidden: { scale: 0, rotate: -180 },
    visible: {
      scale: 1,
      rotate: 0,
      transition: {
        duration: 0.5,
        delay: delay * 0.1 + 0.2,
        type: "spring",
        stiffness: 200
      }
    }
  };

  const valueVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.4,
        delay: delay * 0.1 + 0.3
      }
    }
  };

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover={{
        scale: 1.02,
        transition: { duration: 0.2 }
      }}
      whileTap={{ scale: 0.98 }}
    >
      <GoldCard className="stats-card" hover={true} glow={true}>
        <div className="stats-card-content">
          <motion.div
            className="stats-icon-wrapper"
            variants={iconVariants}
          >
            <div className="stats-icon-bg">
              <Icon size={24} className="stats-icon" />
            </div>
          </motion.div>

          <motion.div
            className="stats-info"
            variants={valueVariants}
          >
            <h3 className="stats-title">{title}</h3>
            <motion.div
              className="stats-value"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: delay * 0.1 + 0.4 }}
            >
              {isAnimated ? (
                <motion.span
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    duration: 0.5,
                    delay: delay * 0.1 + 0.5,
                    type: "spring",
                    stiffness: 200
                  }}
                >
                  {formatValue(value)}
                </motion.span>
              ) : (
                <span>{formatValue(value)}</span>
              )}
            </motion.div>
            {subtitle && (
              <motion.p
                className="stats-subtitle"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: delay * 0.1 + 0.6 }}
              >
                {subtitle}
              </motion.p>
            )}
          </motion.div>
        </div>

        <div className="stats-card-shine"></div>
      </GoldCard>
    </motion.div>
  );
}

// Default icons for common stats
StatsCard.defaultIcons = {
  tvl: DollarSign,
  apy: TrendingUp,
  shares: PieChart,
  protocols: Activity
};

export default StatsCard;
