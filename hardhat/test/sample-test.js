const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("AMM + NFT LP basic flows", function() {
  it("deploys and creates pool, adds liquidity, and swaps", async function() {
    const [owner, user] = await ethers.getSigners();

    const LP = await ethers.getContractFactory("LPPositionNFT");
    const lp = await LP.deploy();
    await lp.deployed();

    const Fee = await ethers.getContractFactory("FeeDistributor");
    const fee = await Fee.deploy();
    await fee.deployed();

    const Slip = await ethers.getContractFactory("SlippageProtection");
    const slip = await Slip.deploy();
    await slip.deployed();

    const Factory = await ethers.getContractFactory("PoolFactory");
    const factory = await Factory.deploy(lp.address, fee.address, slip.address);
    await factory.deployed();

    const Token = await ethers.getContractFactory("TestToken");
    const t0 = await Token.deploy("A", "A", ethers.utils.parseEther("100000"));
    const t1 = await Token.deploy("B", "B", ethers.utils.parseEther("100000"));

    await factory.createPool(t0.address, t1.address);
    const poolAddr = await factory.getPool(t0.address, t1.address);
    const Pool = await ethers.getContractFactory("LiquidityPool");
    const pool = Pool.attach(poolAddr);

    await t0.approve(pool.address, ethers.utils.parseEther("1000"));
    await t1.approve(pool.address, ethers.utils.parseEther("1000"));
    const tx = await pool.addLiquidity(ethers.utils.parseEther("1000"), ethers.utils.parseEther("1000"), owner.address, "init");
    await tx.wait();

    const r0 = await pool.reserve0();
    const r1 = await pool.reserve1();
    expect(r0).to.equal(ethers.utils.parseEther("1000"));
    expect(r1).to.equal(ethers.utils.parseEther("1000"));

    await t0.approve(pool.address, ethers.utils.parseEther("10"));
    const minOut = 0;
    const deadline = Math.floor(Date.now()/1000) + 60;
    const swapTx = await pool.swap(t0.address, ethers.utils.parseEther("10"), minOut, deadline);
    await swapTx.wait();

    const newR0 = await pool.reserve0();
    const newR1 = await pool.reserve1();
    expect(newR0).to.be.gt(r0);
    expect(newR1).to.be.lt(r1);
  });
});
