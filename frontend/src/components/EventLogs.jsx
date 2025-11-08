import { motion } from 'framer-motion';
import { Activity, Clock, Hash } from 'lucide-react';
import './EventLogs.css';

function EventLogs({ events }) {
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
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.4 } }
  };

  return (
    <motion.div
      className="event-logs-card glass-card slide-up"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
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
          <Activity size={24} style={{ marginRight: '8px' }} />
          Recent Activity
        </motion.h3>
        <motion.span
          className="event-count"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.4 }}
        >
          {events.length} events
        </motion.span>
      </motion.div>

      <motion.div
        className="events-list"
        variants={itemVariants}
      >
        {events.length === 0 ? (
          <motion.div
            className="empty-state"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            <motion.span
              className="empty-icon"
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            >
              📋
            </motion.span>
            <p>No events yet. Rebalancing events will appear here.</p>
          </motion.div>
        ) : (
          events.slice(0, 10).map((event, index) => (
            <motion.div
              key={index}
              className="event-item"
              variants={itemVariants}
              whileHover={{ scale: 1.02, x: 4 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <motion.div
                className="event-icon-wrapper"
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
              >
                <span className="event-icon">🔄</span>
              </motion.div>
              <div className="event-details">
                <div className="event-header">
                  <span className="event-type">{event.type}</span>
                  <div className="event-time">
                    <Clock size={14} style={{ marginRight: '4px' }} />
                    {event.timestamp}
                  </div>
                </div>
                <div className="event-data">
                  <span>Total Assets: ${parseFloat(event.totalAssets).toLocaleString()}</span>
                  <div className="event-block">
                    <Hash size={14} style={{ marginRight: '4px' }} />
                    Block #{event.blockNumber}
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </motion.div>
    </motion.div>
  );
}

export default EventLogs;
