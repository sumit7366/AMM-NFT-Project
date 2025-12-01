// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./LiquidityPool.sol";
import "./LPPositionNFT.sol";
import "./FeeDistributor.sol";
import "./SlippageProtection.sol";

contract PoolFactory {
    mapping(address => mapping(address => address)) public getPool;
    address[] public allPools;
    LPPositionNFT public lpNft;
    FeeDistributor public feeDistributor;
    SlippageProtection public slippage;

    event PoolCreated(address indexed token0, address indexed token1, address pool);

    constructor(address _lpNft, address _feeDistributor, address _slippage) {
        lpNft = LPPositionNFT(_lpNft);
        feeDistributor = FeeDistributor(_feeDistributor);
        slippage = SlippageProtection(_slippage);
    }

    function createPool(address tokenA, address tokenB) external returns (address pool) {
        require(tokenA != tokenB, "identical");
        require(getPool[tokenA][tokenB] == address(0), "exists");

        LiquidityPool p = new LiquidityPool(tokenA, tokenB, address(lpNft), address(feeDistributor), address(slippage));
        pool = address(p);
        getPool[tokenA][tokenB] = pool;
        getPool[tokenB][tokenA] = pool;
        allPools.push(pool);

        emit PoolCreated(tokenA, tokenB, pool);
    }

    function allPoolsLength() external view returns (uint256) {
        return allPools.length;
    }
}
