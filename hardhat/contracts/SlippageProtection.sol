// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract SlippageProtection {
    function checkDeadline(uint256 deadline) external view {
        require(block.timestamp <= deadline, "deadline passed");
    }
}
