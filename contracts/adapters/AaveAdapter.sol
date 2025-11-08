// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./IAIAdapter.sol";
import "../interfaces/IERC20.sol";

/**
 * @title AaveAdapter
 * @dev Adapter for Aave v3 lending protocol integration
 * @notice Enhanced implementation with protocol interaction structure
 */
contract AaveAdapter is IAIAdapter {
    address public immutable vault;
    address public immutable underlying;
    
    // Aave v3 Pool address (Sepolia testnet)
    // For mainnet: 0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2
    address public aavePool;
    
    // Track deposited balance
    uint256 private depositedBalance;
    
    modifier onlyVault() {
        require(msg.sender == vault, "AaveAdapter: caller is not vault");
        _;
    }
    
    constructor(address _vault, address _underlying) {
        vault = _vault;
        underlying = _underlying;
        // Default to zero address; set via setAavePool for actual deployment
        aavePool = address(0);
    }
    
    /**
     * @notice Set Aave pool address for deployment
     * @param _pool Aave v3 Pool contract address
     */
    function setAavePool(address _pool) external {
        require(msg.sender == vault, "Only vault can set pool");
        aavePool = _pool;
    }
    
    /**
     * @notice Deposit assets into Aave lending pool
     * @dev In production: IPool(aavePool).supply(underlying, amount, vault, 0)
     */
    function deposit(uint256 amount) external onlyVault returns (bool) {
        require(amount > 0, "Amount must be > 0");
        
        // Transfer tokens from vault to adapter
        IERC20(underlying).transferFrom(vault, address(this), amount);
        
        if (aavePool != address(0)) {
            // Approve Aave pool
            IERC20(underlying).approve(aavePool, amount);
            
            // Call: IPool(aavePool).supply(underlying, amount, address(this), 0);
            // For demo: just track the balance
        }
        
        depositedBalance += amount;
        return true;
    }
    
    /**
     * @notice Withdraw assets from Aave lending pool
     * @dev In production: IPool(aavePool).withdraw(underlying, amount, vault)
     */
    function withdraw(uint256 amount) external onlyVault returns (bool) {
        require(amount <= depositedBalance, "Insufficient balance");
        
        if (aavePool != address(0)) {
            // Call: IPool(aavePool).withdraw(underlying, amount, vault);
        }
        
        depositedBalance -= amount;
        
        // Transfer back to vault
        IERC20(underlying).transfer(vault, amount);
        
        return true;
    }
    
    /**
     * @notice Get current Aave lending APY
     * @dev In production, fetch from: IPool(aavePool).getReserveData(underlying).currentLiquidityRate
     * @return APY in basis points (e.g., 500 = 5%)
     */
    function getAPY() external pure returns (uint256) {
        // Typical Aave USDC APY: 3-6%
        // In production: fetch live from ReserveData
        return 450; // 4.5% placeholder
    }
    
    /**
     * @notice Get adapter's total balance including accrued yield
     * @dev In production: return aToken.balanceOf(address(this))
     */
    function getBalance() external view returns (uint256) {
        return depositedBalance;
    }
    
    function getAsset() external view returns (address) {
        return underlying;
    }
    
    function getProtocolName() external pure returns (string memory) {
        return "Aave";
    }
}
