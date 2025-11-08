import { motion } from 'framer-motion';
import { Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { TrendingUp, PieChart } from 'lucide-react';
import './ProtocolChart.css';

ChartJS.register(ArcElement, Tooltip, Legend);

function ProtocolChart({ vaultData }) {
  const containerVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.6,
        ease: "easeOut"
      }
    }
  };

  // Prepare data for the chart
  const protocolData = vaultData.allocations.map((item, index) => {
    const percentage = Number(item.allocation) / 100;
    const protocolNames = ['Aave', 'Morpho', 'Kalani', 'UniswapV4'];
    const colors = ['#B6509E', '#00D395', '#F59E0B', '#FF007A'];
    const bgColors = ['rgba(182, 80, 158, 0.8)', 'rgba(0, 211, 149, 0.8)', 'rgba(245, 158, 11, 0.8)', 'rgba(255, 0, 122, 0.8)'];

    return {
      name: protocolNames[index] || `Protocol ${index + 1}`,
      value: percentage,
      color: colors[index % colors.length],
      bgColor: bgColors[index % bgColors.length]
    };
  }).filter(item => item.value > 0);

  const chartData = {
    labels: protocolData.map(item => item.name),
    datasets: [{
      data: protocolData.map(item => item.value),
      backgroundColor: protocolData.map(item => item.bgColor),
      borderColor: protocolData.map(item => item.color),
      borderWidth: 3,
      hoverBorderWidth: 4,
      hoverBorderColor: protocolData.map(item => item.color),
      hoverBackgroundColor: protocolData.map(item => item.bgColor.replace('0.8', '1')),
    }],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false, // We'll create our own legend
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: function(context) {
            return `${context.label}: ${context.parsed.toFixed(1)}%`;
          }
        }
      }
    },
    cutout: '60%',
    animation: {
      animateRotate: true,
      animateScale: true,
      duration: 2000,
      easing: 'easeOutQuart'
    }
  };

  const totalAPY = vaultData.currentAPY || '0';

  return (
    <motion.div
      className="protocol-chart glass-card slide-up"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div
        className="chart-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.6 }}
      >
        <div className="chart-title">
          <PieChart size={24} />
          <h3>Protocol Distribution</h3>
        </div>
        <div className="apy-display">
          <TrendingUp size={16} />
          <span className="apy-value">{totalAPY}% APY</span>
        </div>
      </motion.div>

      <motion.div
        className="chart-container"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5, duration: 0.8 }}
      >
        <div className="chart-wrapper">
          <Doughnut data={chartData} options={chartOptions} />
          <div className="chart-center">
            <div className="center-text">
              <span className="center-value">{protocolData.length}</span>
              <span className="center-label">Protocols</span>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        className="chart-legend"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7, duration: 0.6 }}
      >
        {protocolData.map((item, index) => (
          <motion.div
            key={index}
            className="legend-item"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8 + index * 0.1, duration: 0.5 }}
            whileHover={{ scale: 1.05 }}
          >
            <div
              className="legend-color"
              style={{ backgroundColor: item.color }}
            />
            <div className="legend-info">
              <span className="legend-name">{item.name}</span>
              <span className="legend-percentage">{item.value.toFixed(1)}%</span>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
}

export default ProtocolChart;
