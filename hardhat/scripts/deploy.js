const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with", deployer.address);

  const LPPositionNFT = await hre.ethers.getContractFactory("LPPositionNFT");
  const lpNft = await LPPositionNFT.deploy();
  await lpNft.deployed();
  console.log("LP NFT:", lpNft.address);

  const FeeDistributor = await hre.ethers.getContractFactory("FeeDistributor");
  const fee = await FeeDistributor.deploy();
  await fee.deployed();
  console.log("FeeDistributor:", fee.address);

  const Slippage = await hre.ethers.getContractFactory("SlippageProtection");
  const slip = await Slippage.deploy();
  await slip.deployed();
  console.log("SlippageProtection:", slip.address);

  const Factory = await hre.ethers.getContractFactory("PoolFactory");
  const factory = await Factory.deploy(lpNft.address, fee.address, slip.address);
  await factory.deployed();
  console.log("Factory:", factory.address);

  const Token = await hre.ethers.getContractFactory("TestToken");
  const t0 = await Token.deploy("TokenA", "TKA", hre.ethers.utils.parseEther("1000000"));
  await t0.deployed();
  const t1 = await Token.deploy("TokenB", "TKB", hre.ethers.utils.parseEther("1000000"));
  await t1.deployed();
  console.log("Tokens:", t0.address, t1.address);

  const tx = await factory.createPool(t0.address, t1.address);
  await tx.wait();
  const poolAddress = await factory.getPool(t0.address, t1.address);
  console.log("Pool created at:", poolAddress);
}

main().catch((err) => { console.error(err); process.exit(1); });
