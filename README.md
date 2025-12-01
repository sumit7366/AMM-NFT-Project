# Decentralized AMM with NFT LP Positions - Full Project

This repository is a **fully functional scaffold** for an Automated Market Maker (AMM) with **NFT-based Liquidity Provider (LP) positions**.  
It demonstrates a full-stack decentralized application with smart contracts and a React frontend.  

### Features:
- Hardhat smart contracts with deployment scripts and tests
- React frontend with wallet connection (MetaMask)
- UI for:
  - Creating liquidity pools
  - Adding liquidity
  - Swapping tokens
  - Viewing NFT-based LP positions
- Ready for local testing and easy deployment on testnets

---

## Live Frontend

Access the live frontend hosted on Vercel:  
🔗 [Live Check](https://ammnftproject-1r8ig74ow-sumit7366s-projects.vercel.app/)

> **Note:** For full functionality online, ensure your contracts are deployed on **Sepolia testnet** and `frontend/src/config.js` is updated with the deployed addresses.

---

## Screenshots

![AMM NFT Frontend](1.jpg)

---

## Quick Start (Local Development)

**Requirements:** Node.js 16+, npm, MetaMask (for local chain), Hardhat  

### 1. Start Hardhat Node

```bash
cd hardhat
npm install
npx hardhat node
```

- This starts a local blockchain and prints 20 pre-funded accounts with private keys.  
- Use one of these keys to import accounts into MetaMask for testing.

---

### 2. Deploy Contracts to Local Node

```bash
cd hardhat
npx hardhat run --network localhost scripts/deploy.js
```

- Note the printed deployed contract addresses:  
  - Factory  
  - LP NFT  
  - FeeDistributor  
  - SlippageProtection  
  - Token1 & Token2

---

### 3. Configure Frontend

Open `frontend/src/config.js` and update it with the deployed contract addresses:

```js
const config = {
  factoryAddress: "0xYourFactoryAddress",
  lpNFTAddress: "0xYourLpNftAddress",
  feeDistributorAddress: "0xYourFeeDistributorAddress",
  slippageProtectionAddress: "0xYourSlippageProtectionAddress",
  token1Address: "0xYourToken1Address",
  token2Address: "0xYourToken2Address",
  network: "localhost" // or "sepolia" for testnet
};

export default config;
```

---

### 4. Start Frontend

```bash
cd frontend
npm install
npm start
```

- Opens the app at `http://localhost:3000`  
- Connect MetaMask to the local Hardhat RPC: `http://127.0.0.1:8545`  
- Use a Hardhat account private key to test create pool, swap, and add liquidity features  

---

## Deployment Notes

- Frontend can be deployed easily using **Vercel**:

```bash
cd frontend
npm install -g vercel
vercel
```

- Ensure `frontend/src/config.js` points to **Sepolia testnet contracts** if deploying publicly.  

---

## Important

This scaffold is intended for **educational/demo purposes only**.  
For production usage, make sure to:

- Audit smart contracts  
- Optimize gas usage  
- Implement precise fee accounting  
- Conduct security checks  

---

**Live Frontend URL:**  
🔗 [Live](https://ammnftproject-1r8ig74ow-sumit7366s-projects.vercel.app/)


