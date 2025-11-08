// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "../interfaces/IERC20.sol";

/**
 * @title PublicGoodHook
 * @dev Uniswap v4 hook for allocating portion of fees to public goods
 * @notice Demonstrates impact-driven DeFi mechanics with fee splitting
 */
contract PublicGoodHook {
    address public owner;
    address public impactTreasury;
    uint256 public totalDonated;
    uint256 public donationBasisPoints;
    
    // Track donations per token
    mapping(address => uint256) public donationsByToken;
    
    // Track impact beneficiaries
    address[] public beneficiaries;
    mapping(address => uint256) public beneficiaryAllocations; // in basis points
    
    event DonationMade(address indexed token, uint256 amount, address indexed beneficiary, uint256 timestamp);
    event TreasuryUpdated(address indexed oldTreasury, address indexed newTreasury);
    event BeneficiaryAdded(address indexed beneficiary, uint256 allocation);
    event BeneficiaryRemoved(address indexed beneficiary);
    event FeeSplit(address indexed token, uint256 totalFees, uint256 donatedAmount);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }
    
    constructor(address _impactTreasury, uint256 _donationBps) {
        require(_impactTreasury != address(0), "Invalid treasury");
        require(_donationBps <= 1000, "Max 10% donation");
        
        owner = msg.sender;
        impactTreasury = _impactTreasury;
        donationBasisPoints = _donationBps;
    }
    
    /**
     * @notice Process fee split and donate to public goods
     * @param token Token address to donate
     * @param feeAmount Total fee collected
     */
    function processFees(address token, uint256 feeAmount) external returns (uint256 donated) {
        require(feeAmount > 0, "No fees to process");
        
        // Calculate donation amount
        donated = (feeAmount * donationBasisPoints) / 10000;
        
        if (donated > 0 && beneficiaries.length > 0) {
            IERC20 tokenContract = IERC20(token);
            
            // Distribute to beneficiaries based on allocations
            for (uint i = 0; i < beneficiaries.length; i++) {
                address beneficiary = beneficiaries[i];
                uint256 allocation = beneficiaryAllocations[beneficiary];
                
                if (allocation > 0) {
                    uint256 beneficiaryAmount = (donated * allocation) / 10000;
                    
                    if (beneficiaryAmount > 0) {
                        tokenContract.transfer(beneficiary, beneficiaryAmount);
                        emit DonationMade(token, beneficiaryAmount, beneficiary, block.timestamp);
                    }
                }
            }
            
            totalDonated += donated;
            donationsByToken[token] += donated;
            emit FeeSplit(token, feeAmount, donated);
        }
        
        return donated;
    }
    
    /**
     * @notice Add impact beneficiary
     * @param beneficiary Address of beneficiary
     * @param allocation Allocation in basis points (must sum to 10000 across all beneficiaries)
     */
    function addBeneficiary(address beneficiary, uint256 allocation) external onlyOwner {
        require(beneficiary != address(0), "Invalid beneficiary");
        require(beneficiaryAllocations[beneficiary] == 0, "Beneficiary exists");
        
        beneficiaries.push(beneficiary);
        beneficiaryAllocations[beneficiary] = allocation;
        
        emit BeneficiaryAdded(beneficiary, allocation);
    }
    
    /**
     * @notice Remove impact beneficiary
     * @param beneficiary Address to remove
     */
    function removeBeneficiary(address beneficiary) external onlyOwner {
        require(beneficiaryAllocations[beneficiary] > 0, "Beneficiary not found");
        
        beneficiaryAllocations[beneficiary] = 0;
        
        for (uint i = 0; i < beneficiaries.length; i++) {
            if (beneficiaries[i] == beneficiary) {
                beneficiaries[i] = beneficiaries[beneficiaries.length - 1];
                beneficiaries.pop();
                break;
            }
        }
        
        emit BeneficiaryRemoved(beneficiary);
    }
    
    /**
     * @notice Hook callback before swap execution (Uniswap v4 interface)
     * @dev Simplified implementation for demonstration
     */
    function beforeSwap(
        address /* sender */,
        bytes calldata /* data */
    ) external returns (bytes4) {
        // In production, this would interact with Uniswap v4 PoolManager
        // to capture and donate a portion of swap fees
        return this.beforeSwap.selector;
    }
    
    /**
     * @notice Update impact treasury address
     * TODO: Add access control (onlyOwner or governance)
     */
    function updateTreasury(address newTreasury) external {
        require(newTreasury != address(0), "Invalid treasury");
        address oldTreasury = impactTreasury;
        impactTreasury = newTreasury;
        emit TreasuryUpdated(oldTreasury, newTreasury);
    }
    
    /**
     * @notice Update donation percentage
     * TODO: Add access control and bounds checking
     */
    function updateDonationRate(uint256 newBps) external {
        require(newBps <= 1000, "Max 10% donation");
        donationBasisPoints = newBps;
    }
    
    /**
     * @notice Get hook configuration flags
     * STUB: Return which hook callbacks are implemented
     */
    function getHookPermissions() external pure returns (uint256) {
        // TODO: Return proper Uniswap v4 hook permission flags
        return 0;
    }
}
