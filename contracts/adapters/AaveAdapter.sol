// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./IAIAdapter.sol";
import "../interfaces/IERC20.sol";

/**
 * @title AaveAdapter
 * @dev Adapter for Aave v3 lending protocol integration
 * @notice Real Aave v3 integration with live protocol calls
 */
contract AaveAdapter is IAIAdapter {
    address public immutable vault;
    address public immutable underlying;

    // Aave v3 Pool interface
    IPool public aavePool;

    modifier onlyVault() {
        require(msg.sender == vault, "AaveAdapter: caller is not vault");
        _;
    }

    constructor(address _vault, address _underlying) {
        vault = _vault;
        underlying = _underlying;
        // Pool address will be set via setAavePool
    }

    /**
     * @notice Set Aave pool address for deployment
     * @param _pool Aave v3 Pool contract address
     */
    function setAavePool(address _pool) external {
        require(msg.sender == vault, "Only vault can set pool");
        aavePool = IPool(_pool);
    }

    /**
     * @notice Deposit assets into Aave lending pool
     * @dev Calls IPool.supply() to deposit into Aave
     */
    function deposit(uint256 amount) external onlyVault returns (bool) {
        require(amount > 0, "Amount must be > 0");
        require(address(aavePool) != address(0), "Pool not set");

        // Transfer tokens from vault to adapter
        IERC20(underlying).transferFrom(vault, address(this), amount);

        // Approve Aave pool to spend tokens
        IERC20(underlying).approve(address(aavePool), amount);

        // Deposit into Aave pool (onBehalfOf = address(this) to receive aTokens)
        aavePool.supply(underlying, amount, address(this), 0);

        return true;
    }

    /**
     * @notice Withdraw assets from Aave lending pool
     * @dev Calls IPool.withdraw() to redeem from Aave
     */
    function withdraw(uint256 amount) external onlyVault returns (bool) {
        require(address(aavePool) != address(0), "Pool not set");

        // Withdraw from Aave pool (to = vault)
        aavePool.withdraw(underlying, amount, vault);

        return true;
    }

    /**
     * @notice Get current Aave lending APY
     * @dev Fetches live APY from Aave reserve data
     * @return APY in basis points (e.g., 500 = 5%)
     */
    function getAPY() external view returns (uint256) {
        if (address(aavePool) == address(0)) return 450; // fallback

        // Get reserve data for the underlying asset
        (, , , uint128 currentLiquidityRate, , , , , , , , ) = aavePool.getReserveData(underlying);

        // Convert from ray (27 decimals) to basis points
        // currentLiquidityRate is in ray units (1 ray = 10^-27)
        // Convert to basis points: (currentLiquidityRate / 10^23) since 10^27 / 10^4 = 10^23
        return uint256(currentLiquidityRate) / 1e23;
    }

    /**
     * @notice Get adapter's total balance including accrued yield
     * @dev Returns aToken balance representing deposited amount + yield
     */
    function getBalance() external view returns (uint256) {
        if (address(aavePool) == address(0)) return 0;

        // Get aToken address for the underlying asset
        (, , , , , , , address aTokenAddress, , , , ) = aavePool.getReserveData(underlying);

        // Return aToken balance
        return IERC20(aTokenAddress).balanceOf(address(this));
    }

    function getAsset() external view returns (address) {
        return underlying;
    }

    function getProtocolName() external pure returns (string memory) {
        return "Aave";
    }
}

// Aave v3 Pool interface (simplified)
interface IPool {
    function supply(address asset, uint256 amount, address onBehalfOf, uint16 referralCode) external;
    function withdraw(address asset, uint256 amount, address to) external returns (uint256);
    function getReserveData(address asset) external view returns (
        uint256, // configuration
        uint128, // liquidityIndex
        uint128, // variableBorrowIndex
        uint128, // currentLiquidityRate
        uint128, // currentVariableBorrowRate
        uint128, // currentStableBorrowRate
        uint40,  // lastUpdateTimestamp
        address, // aTokenAddress
        address, // stableDebtTokenAddress
        address, // variableDebtTokenAddress
        address, // interestRateStrategyAddress
        uint8    // id
    );
}
