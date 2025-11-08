// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title IAIAdapter
 * @dev Standard interface for protocol adapter contracts
 * @notice All adapters (Aave, Morpho, Kalani, UniV4) must implement this interface
 * 
 * HACKATHON TODO:
 * - Extend with risk scoring functions for AI analysis
 * - Add protocol-specific metadata retrieval
 * - Implement historical APY tracking for ML models
 */
interface IAIAdapter {
    /**
     * @notice Deposit underlying assets into the protocol
     * @param amount Amount of underlying tokens to deposit
     * @return success True if deposit was successful
     */
    function deposit(uint256 amount) external returns (bool success);
    
    /**
     * @notice Withdraw assets from the protocol
     * @param amount Amount of underlying tokens to withdraw
     * @return success True if withdrawal was successful
     */
    function withdraw(uint256 amount) external returns (bool success);
    
    /**
     * @notice Get current Annual Percentage Yield from the protocol
     * @return apy Current APY in basis points (e.g., 500 = 5%)
     */
    function getAPY() external view returns (uint256 apy);
    
    /**
     * @notice Get total balance managed by this adapter
     * @return balance Total underlying token balance
     */
    function getBalance() external view returns (uint256 balance);
    
    /**
     * @notice Get the underlying asset address
     * @return asset Address of the underlying ERC20 token
     */
    function getAsset() external view returns (address asset);
    
    /**
     * @notice Get protocol name identifier
     * @return name Protocol name (e.g., "Aave", "Morpho")
     */
    function getProtocolName() external pure returns (string memory name);
}
