import { useState, useEffect } from 'react';
import './RiskImpactSlider.css';

function RiskImpactSlider({ vaultContract, account, onSuccess }) {
  const [riskScore, setRiskScore] = useState(50);
  const [impactScore, setImpactScore] = useState(50);
  const [loading, setLoading] = useState(false);
  const [currentPrefs, setCurrentPrefs] = useState(null);

  useEffect(() => {
    loadPreferences();
  }, [vaultContract, account]);

  const loadPreferences = async () => {
    if (!vaultContract || !account) return;
    
    try {
      const prefs = await vaultContract.getUserPreferences(account);
      setCurrentPrefs(prefs);
      setRiskScore(Number(prefs.riskScore));
      setImpactScore(Number(prefs.impactScore));
    } catch (error) {
      console.error('Error loading preferences:', error);
    }
  };

  const handleUpdate = async () => {
    setLoading(true);
    try {
      const tx = await vaultContract.setUserPreferences(
        account,
        riskScore,
        impactScore
      );
      await tx.wait();
      
      alert('Preferences updated successfully!');
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('Update error:', error);
      alert('Failed to update preferences: ' + error.message);
    }
    setLoading(false);
  };

  const getRiskLabel = (score) => {
    if (score < 30) return 'Conservative';
    if (score < 70) return 'Balanced';
    return 'Aggressive';
  };

  const getImpactLabel = (score) => {
    if (score < 30) return 'Yield Focused';
    if (score < 70) return 'Balanced Impact';
    return 'Maximum Impact';
  };

  return (
    <div className="risk-impact-card">
      <div className="card-header">
        <h3>Your Strategy Preferences</h3>
        <p className="header-subtitle">Customize your risk/impact profile</p>
      </div>

      <div className="card-content">
        <div className="slider-section">
          <div className="slider-header">
            <label>Risk Tolerance</label>
            <div className="slider-value">
              <span className="value-number">{riskScore}</span>
              <span className="value-label">{getRiskLabel(riskScore)}</span>
            </div>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={riskScore}
            onChange={(e) => setRiskScore(Number(e.target.value))}
            className="slider risk-slider"
          />
          <div className="slider-labels">
            <span>Conservative</span>
            <span>Aggressive</span>
          </div>
          <p className="slider-description">
            Higher risk = Higher APY potential, but more exposure to volatile protocols
          </p>
        </div>

        <div className="slider-section">
          <div className="slider-header">
            <label>Impact Priority</label>
            <div className="slider-value">
              <span className="value-number">{impactScore}</span>
              <span className="value-label">{getImpactLabel(impactScore)}</span>
            </div>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={impactScore}
            onChange={(e) => setImpactScore(Number(e.target.value))}
            className="slider impact-slider"
          />
          <div className="slider-labels">
            <span>Yield Only</span>
            <span>Max Impact</span>
          </div>
          <p className="slider-description">
            Higher impact = More allocation to public goods-focused protocols
          </p>
        </div>

        <button
          className="update-button"
          onClick={handleUpdate}
          disabled={loading}
        >
          {loading ? 'Updating...' : 'Update Preferences'}
        </button>

        <div className="strategy-preview">
          <h4>Strategy Preview</h4>
          <div className="preview-grid">
            <div className="preview-item">
              <span className="preview-icon">📊</span>
              <span className="preview-text">
                {riskScore > 70 ? 'High-yield protocols prioritized' : 
                 riskScore > 30 ? 'Balanced yield strategy' : 
                 'Stable, low-risk protocols'}
              </span>
            </div>
            <div className="preview-item">
              <span className="preview-icon">❤️</span>
              <span className="preview-text">
                {impactScore > 70 ? 'Maximum public goods support' : 
                 impactScore > 30 ? 'Balanced impact allocation' : 
                 'Minimal impact allocation'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RiskImpactSlider;
