// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./LPPositionNFT.sol";
import "./FeeDistributor.sol";
import "./SlippageProtection.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

contract LiquidityPool {
    using SafeERC20 for IERC20;

    IERC20 public token0;
    IERC20 public token1;
    uint256 public reserve0;
    uint256 public reserve1;
    uint256 public feeBasisPoints = 30; // 0.3%
    LPPositionNFT public lpNft;
    FeeDistributor public feeDistributor;
    SlippageProtection public slippageProtection;
    address public factory;
    uint256 public totalLpShares; // tracked for NFT shares

    event LiquidityAdded(address indexed provider, uint256 amount0, uint256 amount1, uint256 lpShare, uint256 tokenId);
    event LiquidityRemoved(address indexed provider, uint256 amount0, uint256 amount1, uint256 lpShare, uint256 tokenId);
    event Swap(address indexed trader, address inputToken, uint256 inputAmount, address outputToken, uint256 outputAmount);

    constructor(address _token0, address _token1, address _lpNft, address _feeDistributor, address _slippageProtection) {
        token0 = IERC20(_token0);
        token1 = IERC20(_token1);
        lpNft = LPPositionNFT(_lpNft);
        feeDistributor = FeeDistributor(_feeDistributor);
        slippageProtection = SlippageProtection(_slippageProtection);
        factory = msg.sender;
    }

    function _updateReserves(uint256 _r0, uint256 _r1) internal {
        reserve0 = _r0;
        reserve1 = _r1;
    }

    function addLiquidity(uint256 amount0, uint256 amount1, address to, string calldata metadata) external returns (uint256 tokenId, uint256 lpShare) {
        require(amount0 > 0 && amount1 > 0, "zero amounts");
        token0.safeTransferFrom(msg.sender, address(this), amount0);
        token1.safeTransferFrom(msg.sender, address(this), amount1);

        uint256 share;
        if (totalLpShares == 0) {
            share = _sqrt(amount0 * amount1);
        } else {
            share = (amount0 * totalLpShares) / reserve0;
        }
        require(share > 0, "zero share");
        totalLpShares += share;

        _updateReserves(reserve0 + amount0, reserve1 + amount1);

        tokenId = lpNft.mintPosition(to, share, metadata);
        feeDistributor.registerPosition(address(this), tokenId);

        emit LiquidityAdded(msg.sender, amount0, amount1, share, tokenId);
        return (tokenId, share);
    }

    function removeLiquidity(uint256 tokenId, uint256 share, address to) external returns (uint256 amount0, uint256 amount1) {
        require(lpNft.ownerOf(tokenId) == msg.sender, "not owner");
        amount0 = (share * reserve0) / totalLpShares;
        amount1 = (share * reserve1) / totalLpShares;
        require(amount0 > 0 || amount1 > 0, "zero output");

        totalLpShares -= share;
        _updateReserves(reserve0 - amount0, reserve1 - amount1);

        lpNft.burnOrReduce(tokenId, share, to);

        token0.safeTransfer(to, amount0);
        token1.safeTransfer(to, amount1);

        emit LiquidityRemoved(msg.sender, amount0, amount1, share, tokenId);
    }

    function getAmountOut(address inputToken, uint256 inputAmount) public view returns (uint256) {
        require(inputAmount > 0, "zero input");
        if (inputToken == address(token0)) {
            uint256 inputWithFee = inputAmount * (10000 - feeBasisPoints) / 10000;
            uint256 numerator = inputWithFee * reserve1;
            uint256 denominator = reserve0 + inputWithFee;
            return numerator / denominator;
        } else {
            uint256 inputWithFee = inputAmount * (10000 - feeBasisPoints) / 10000;
            uint256 numerator = inputWithFee * reserve0;
            uint256 denominator = reserve1 + inputWithFee;
            return numerator / denominator;
        }
    }

    function swap(address inputToken, uint256 inputAmount, uint256 minOutput, uint256 deadline) external returns (uint256 outputAmount) {
        require(block.timestamp <= deadline, "deadline passed");
        slippageProtection.checkDeadline(deadline);

        IERC20 inToken = IERC20(inputToken);
        address outTokenAddr = inputToken == address(token0) ? address(token1) : address(token0);
        IERC20 outToken = IERC20(outTokenAddr);

        inToken.safeTransferFrom(msg.sender, address(this), inputAmount);

        uint256 fee = (inputAmount * feeBasisPoints) / 10000;
        uint256 inputAfterFee = inputAmount - fee;

        if (inputToken == address(token0)) {
            uint256 newReserve0 = reserve0 + inputAmount;
            uint256 amountOut = (inputAfterFee * reserve1) / (reserve0 + inputAfterFee);
            require(amountOut >= minOutput, "slippage");
            reserve0 = newReserve0;
            reserve1 = reserve1 - amountOut;
            outToken.safeTransfer(msg.sender, amountOut);
            feeDistributor.recordFee(address(this), inputToken, fee);
            outputAmount = amountOut;
        } else {
            uint256 newReserve1 = reserve1 + inputAmount;
            uint256 amountOut = (inputAfterFee * reserve0) / (reserve1 + inputAfterFee);
            require(amountOut >= minOutput, "slippage");
            reserve1 = newReserve1;
            reserve0 = reserve0 - amountOut;
            outToken.safeTransfer(msg.sender, amountOut);
            feeDistributor.recordFee(address(this), inputToken, fee);
            outputAmount = amountOut;
        }

        emit Swap(msg.sender, inputToken, inputAmount, outTokenAddr, outputAmount);
    }

    function _sqrt(uint y) internal pure returns (uint z) {
        if (y > 3) {
            z = y;
            uint x = y / 2 + 1;
            while (x < z) {
                z = x;
                x = (y / x + x) / 2;
            }
        } else if (y != 0) {
            z = 1;
        }
    }
}
