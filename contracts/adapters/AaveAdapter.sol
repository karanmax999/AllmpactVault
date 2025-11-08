// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./IAIAdapter.sol";
import "../interfaces/IERC20.sol";

/**
 * @title AaveAdapter
 * @dev Adapter for Aave lending protocol integration
 * @notice This is a STUB implementation for hackathon demonstration
 * 
 * HACKATHON TODO:
 * - Import actual Aave v3 interfaces (IPool, IAToken)
 * - Implement real deposit/withdraw using Aave's supply() and withdraw()
 * - Fetch live APY from Aave's ReserveData
 * - Handle aToken conversions and rewards
 * - Add error handling for Aave-specific edge cases
 * - Test with Aave testnet deployment
 */
contract AaveAdapter is IAIAdapter {
    address public immutable vault;
    address public immutable underlying;
    
    // STUB: Replace with actual Aave pool address
    address public constant AAVE_POOL = address(0);
    
    modifier onlyVault() {
        require(msg.sender == vault, "AaveAdapter: caller is not vault");
        _;
    }
    
    constructor(address _vault, address _underlying) {
        vault = _vault;
        underlying = _underlying;
    }
    
    /**
     * @notice Deposit assets into Aave lending pool
     * STUB: Implement actual Aave integration
     */
    function deposit(uint256 amount) external onlyVault returns (bool) {
        // TODO: IPool(AAVE_POOL).supply(underlying, amount, vault, 0);
        return true;
    }
    
    /**
     * @notice Withdraw assets from Aave lending pool
     * STUB: Implement actual Aave integration
     */
    function withdraw(uint256 amount) external onlyVault returns (bool) {
        // TODO: IPool(AAVE_POOL).withdraw(underlying, amount, vault);
        return true;
    }
    
    /**
     * @notice Get current Aave lending APY
     * STUB: Returns placeholder 5% APY
     */
    function getAPY() external pure returns (uint256) {
        // TODO: Fetch from Aave ReserveData liquidityRate
        return 500; // 5.00% in basis points
    }
    
    /**
     * @notice Get adapter's Aave balance
     * STUB: Returns 0
     */
    function getBalance() external pure returns (uint256) {
        // TODO: Return aToken balance
        return 0;
    }
    
    function getAsset() external view returns (address) {
        return underlying;
    }
    
    function getProtocolName() external pure returns (string memory) {
        return "Aave";
    }
}
