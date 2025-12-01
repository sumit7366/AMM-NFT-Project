// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract FeeDistributor {
    mapping(address => mapping(address => uint256)) public fees;
    mapping(address => uint256[]) public poolPositions;

    function registerPosition(address pool, uint256 tokenId) external {
        poolPositions[pool].push(tokenId);
    }

    function recordFee(address pool, address token, uint256 amount) external {
        fees[pool][token] += amount;
    }

    function claimFees(address pool, address token, address to, uint256 amount) external {
        require(fees[pool][token] >= amount, "insufficient");
        fees[pool][token] -= amount;
    }

    function getAccumulated(address pool, address token) external view returns (uint256) {
        return fees[pool][token];
    }
}
