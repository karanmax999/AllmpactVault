// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC4626.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./adapters/IAIAdapter.sol";

/**
 * @title AIImpactVault
 * @dev ERC-4626 compliant vault with AI-driven multi-protocol yield optimization
 * @notice Aggregates yield from Aave, Morpho, Kalani, and Uniswap v4
 * 
 * HACKATHON TODO:
 * - Implement AI agent authorization and strategy execution
 * - Add risk/impact slider mechanism for user preferences
 * - Integrate real-time APY monitoring across adapters
 * - Implement emergency withdrawal mechanisms
 * - Add comprehensive event logging for AI training data
 * - Create adapter health check system
 * - Implement fee structure (management + performance fees)
 * - Add vault pause mechanism for upgrades
 */
contract AIImpactVault is ERC4626, Ownable, ReentrancyGuard {
    
    // ============ State Variables ============
    
    /// @notice Authorized AI agent address for automated rebalancing
    address public aiAgent;
    
    /// @notice List of all registered protocol adapters
    address[] public adapters;
    
    /// @notice Mapping to quickly check if adapter is registered
    mapping(address => bool) public isAdapter;
    
    /// @notice Current allocation per adapter (in basis points, total = 10000)
    mapping(address => uint256) public adapterAllocations;
    
    /// @notice Total assets managed by each adapter
    mapping(address => uint256) public adapterBalances;
    
    /// @notice Minimum deposit amount to prevent dust attacks
    uint256 public minDeposit = 1000;
    
    /// @notice Performance fee in basis points (e.g., 1000 = 10%)
    uint256 public performanceFeeBps = 1000;
    
    /// @notice Management fee in basis points (annual, e.g., 200 = 2%)
    uint256 public managementFeeBps = 200;
    
    /// @notice Last time fees were collected
    uint256 public lastFeeCollection;
    
    /// @notice User risk/impact preferences
    struct UserPreferences {
        uint8 riskScore;   // 0-100: 0 = conservative, 100 = aggressive
        uint8 impactScore; // 0-100: 0 = yield only, 100 = max impact
        bool hasPreferences;
    }
    
    /// @notice Mapping of user address to their preferences
    mapping(address => UserPreferences) public userPreferences;
    
    /// @notice Default preferences for users who haven't set custom ones
    UserPreferences public defaultPreferences = UserPreferences(50, 50, true);
    
    // ============ Events ============
    
    event AdapterAdded(address indexed adapter, string protocolName);
    event AdapterRemoved(address indexed adapter);
    event Rebalanced(uint256 timestamp, uint256 totalAssets, uint256[] allocations);
    event AIAgentUpdated(address indexed oldAgent, address indexed newAgent);
    event AllocationUpdated(address indexed adapter, uint256 newAllocation);
    event FeesCollected(uint256 managementFee, uint256 performanceFee);
    event UserPreferencesUpdated(address indexed user, uint8 riskScore, uint8 impactScore);
    event FundsDeployedToAdapter(address indexed adapter, uint256 amount);
    event FundsWithdrawnFromAdapter(address indexed adapter, uint256 amount);
    
    // ============ Modifiers ============
    
    modifier onlyAIAgent() {
        require(msg.sender == aiAgent || msg.sender == owner(), "Not authorized");
        _;
    }
    
    // ============ Constructor ============
    
    /**
     * @notice Initialize the vault
     * @param _asset Underlying ERC20 asset (e.g., USDC, DAI)
     * @param _name Vault token name
     * @param _symbol Vault token symbol
     */
    constructor(
        IERC20 _asset,
        string memory _name,
        string memory _symbol
    ) ERC4626(_asset) ERC20(_name, _symbol) Ownable(msg.sender) {
        lastFeeCollection = block.timestamp;
    }
    
    // ============ Adapter Management ============
    
    /**
     * @notice Add a new protocol adapter
     * @param adapter Address of adapter contract (must implement IAIAdapter)
     * 
     * TODO: Add adapter validation (check interface support)
     * TODO: Prevent duplicate adapter additions
     */
    function addAdapter(address adapter) external onlyOwner {
        require(adapter != address(0), "Invalid adapter");
        require(!isAdapter[adapter], "Adapter already exists");
        
        adapters.push(adapter);
        isAdapter[adapter] = true;
        
        string memory protocolName = IAIAdapter(adapter).getProtocolName();
        emit AdapterAdded(adapter, protocolName);
    }
    
    /**
     * @notice Remove a protocol adapter
     * @param adapter Address of adapter to remove
     * 
     * TODO: Withdraw all funds from adapter before removal
     * TODO: Update allocations of remaining adapters
     */
    function removeAdapter(address adapter) external onlyOwner {
        require(isAdapter[adapter], "Adapter not found");
        
        // Remove from array
        for (uint i = 0; i < adapters.length; i++) {
            if (adapters[i] == adapter) {
                adapters[i] = adapters[adapters.length - 1];
                adapters.pop();
                break;
            }
        }
        
        isAdapter[adapter] = false;
        adapterAllocations[adapter] = 0;
        
        emit AdapterRemoved(adapter);
    }
    
    /**
     * @notice Get all registered adapters
     * @return Array of adapter addresses
     */
    function getAdapters() external view returns (address[] memory) {
        return adapters;
    }
    
    // ============ AI Agent Management ============
    
    /**
     * @notice Set the authorized AI agent address
     * @param _aiAgent New AI agent address
     */
    function setAIAgent(address _aiAgent) external onlyOwner {
        address oldAgent = aiAgent;
        aiAgent = _aiAgent;
        emit AIAgentUpdated(oldAgent, _aiAgent);
    }

    /**
     * @notice Set Aave pool address for AaveAdapter
     * @param adapter AaveAdapter address
     * @param pool Aave pool address
     */
    function setAavePool(address adapter, address pool) external onlyOwner {
        require(isAdapter[adapter], "Not a registered adapter");
        // Direct call to AaveAdapter's setAavePool function
        (bool success,) = adapter.call(abi.encodeWithSignature("setAavePool(address)", pool));
        require(success, "Failed to set Aave pool");
    }
    
    // ============ User Preferences Management ============
    
    /**
     * @notice Set user's risk and impact preferences
     * @param user Address of the user
     * @param risk Risk score (0-100): 0 = conservative, 100 = aggressive
     * @param impact Impact score (0-100): 0 = yield only, 100 = max impact
     */
    function setUserPreferences(address user, uint8 risk, uint8 impact) external {
        require(msg.sender == user || msg.sender == owner(), "Not authorized");
        require(risk <= 100, "Risk score must be 0-100");
        require(impact <= 100, "Impact score must be 0-100");
        
        userPreferences[user] = UserPreferences(risk, impact, true);
        emit UserPreferencesUpdated(user, risk, impact);
    }
    
    /**
     * @notice Get user's risk/impact preferences
     * @param user Address of the user
     * @return preferences User's preferences (or default if not set)
     */
    function getUserPreferences(address user) external view returns (UserPreferences memory) {
        if (userPreferences[user].hasPreferences) {
            return userPreferences[user];
        }
        return defaultPreferences;
    }
    
    /**
     * @notice Update default preferences for new users
     * @param risk Default risk score
     * @param impact Default impact score
     */
    function setDefaultPreferences(uint8 risk, uint8 impact) external onlyOwner {
        require(risk <= 100, "Risk score must be 0-100");
        require(impact <= 100, "Impact score must be 0-100");
        
        defaultPreferences = UserPreferences(risk, impact, true);
    }
    
    // ============ Rebalancing Logic ============
    
    /**
     * @notice Rebalance assets across protocols based on AI strategy
     * @param newAllocations Array of allocation percentages (basis points)
     */
    function rebalance(uint256[] calldata newAllocations) external onlyAIAgent nonReentrant {
        require(newAllocations.length == adapters.length, "Invalid allocations");
        
        uint256 totalAllocation = 0;
        for (uint i = 0; i < newAllocations.length; i++) {
            totalAllocation += newAllocations[i];
        }
        require(totalAllocation == 10000, "Allocations must sum to 100%");
        
        // Get total assets available for rebalancing
        uint256 vaultBalance = IERC20(asset()).balanceOf(address(this));
        uint256 totalInAdapters = 0;
        
        for (uint i = 0; i < adapters.length; i++) {
            totalInAdapters += adapterBalances[adapters[i]];
        }
        
        uint256 totalToAllocate = vaultBalance + totalInAdapters;
        
        // Calculate target amounts for each adapter
        uint256[] memory targetAmounts = new uint256[](adapters.length);
        for (uint i = 0; i < adapters.length; i++) {
            targetAmounts[i] = (totalToAllocate * newAllocations[i]) / 10000;
        }
        
        // Withdraw from over-allocated adapters
        for (uint i = 0; i < adapters.length; i++) {
            uint256 currentBalance = adapterBalances[adapters[i]];
            if (currentBalance > targetAmounts[i]) {
                uint256 withdrawAmount = currentBalance - targetAmounts[i];
                
                bool success = IAIAdapter(adapters[i]).withdraw(withdrawAmount);
                if (success) {
                    adapterBalances[adapters[i]] -= withdrawAmount;
                    emit FundsWithdrawnFromAdapter(adapters[i], withdrawAmount);
                }
            }
        }
        
        // Deposit to under-allocated adapters
        IERC20 underlyingAsset = IERC20(asset());
        for (uint i = 0; i < adapters.length; i++) {
            uint256 currentBalance = adapterBalances[adapters[i]];
            if (currentBalance < targetAmounts[i]) {
                uint256 depositAmount = targetAmounts[i] - currentBalance;
                
                // Ensure vault has enough balance
                if (underlyingAsset.balanceOf(address(this)) >= depositAmount) {
                    // Approve adapter to spend tokens
                    underlyingAsset.approve(adapters[i], depositAmount);
                    
                    bool success = IAIAdapter(adapters[i]).deposit(depositAmount);
                    if (success) {
                        adapterBalances[adapters[i]] += depositAmount;
                        emit FundsDeployedToAdapter(adapters[i], depositAmount);
                    }
                }
            }
            
            // Update allocations
            adapterAllocations[adapters[i]] = newAllocations[i];
            emit AllocationUpdated(adapters[i], newAllocations[i]);
        }
        
        emit Rebalanced(block.timestamp, totalAssets(), newAllocations);
    }
    
    /**
     * @notice Get current APY across all adapters (weighted average)
     * @return Weighted average APY in basis points
     * 
     * TODO: Implement weighted APY calculation
     */
    function getCurrentAPY() external view returns (uint256) {
        if (adapters.length == 0) return 0;
        
        uint256 weightedAPY = 0;
        uint256 totalAllocation = 0;
        
        for (uint i = 0; i < adapters.length; i++) {
            if (adapterAllocations[adapters[i]] > 0) {
                uint256 adapterAPY = IAIAdapter(adapters[i]).getAPY();
                weightedAPY += adapterAPY * adapterAllocations[adapters[i]];
                totalAllocation += adapterAllocations[adapters[i]];
            }
        }
        
        return totalAllocation > 0 ? weightedAPY / totalAllocation : 0;
    }
    
    // ============ ERC4626 Overrides ============
    
    /**
     * @notice Calculate total assets under management
     * @return Total underlying tokens in vault + all adapters
     */
    function totalAssets() public view override returns (uint256) {
        uint256 total = IERC20(asset()).balanceOf(address(this));
        
        for (uint i = 0; i < adapters.length; i++) {
            total += IAIAdapter(adapters[i]).getBalance();
        }
        
        return total;
    }
    
    /**
     * @notice Deposit assets and mint shares
     * @param assets Amount to deposit
     * @param receiver Address to receive vault shares
     * 
     * TODO: Automatically allocate deposited funds to best-performing adapter
     * TODO: Implement deposit fee collection
     */
    function deposit(uint256 assets, address receiver) 
        public 
        override 
        nonReentrant 
        returns (uint256) 
    {
        require(assets >= minDeposit, "Below minimum deposit");
        return super.deposit(assets, receiver);
    }
    
    /**
     * @notice Withdraw assets by burning shares
     * @param assets Amount to withdraw
     * @param receiver Address to receive assets
     * @param owner Address of share owner
     * 
     * TODO: Implement smart withdrawal (pull from highest APY adapters first)
     * TODO: Handle adapter withdrawal failures
     */
    function withdraw(uint256 assets, address receiver, address owner)
        public
        override
        nonReentrant
        returns (uint256)
    {
        return super.withdraw(assets, receiver, owner);
    }
    
    // ============ Fee Management ============
    
    /**
     * @notice Collect management and performance fees
     * 
     * TODO: Implement actual fee calculation and collection
     * TODO: Track high water mark for performance fees
     */
    function collectFees() external onlyOwner {
        uint256 timeSinceLastCollection = block.timestamp - lastFeeCollection;
        // TODO: Calculate and mint fees
        lastFeeCollection = block.timestamp;
        
        emit FeesCollected(0, 0);
    }
    
    /**
     * @notice Update fee parameters
     * @param _managementFeeBps New management fee (annual, basis points)
     * @param _performanceFeeBps New performance fee (basis points)
     */
    function setFees(uint256 _managementFeeBps, uint256 _performanceFeeBps) external onlyOwner {
        require(_managementFeeBps <= 500, "Max 5% management fee");
        require(_performanceFeeBps <= 2000, "Max 20% performance fee");
        
        managementFeeBps = _managementFeeBps;
        performanceFeeBps = _performanceFeeBps;
    }
}
