// require("@nomiclabs/hardhat-waffle");
// require("@nomiclabs/hardhat-ethers");

// module.exports = {
//   solidity: "0.8.18",
//   networks: {
//     hardhat: {}, // Local Hardhat network
//     // sepolia: {   // Testnet
//     //   url: "https://eth-sepolia.g.alchemy.com/v2/-T8d1w0BeQFEDK87-ff5O",
//     //   accounts: ["0xYOUR_PRIVATE_KEY"] // must be a full 64-char key with 0x
//     // }
//   }
// };


require("@nomiclabs/hardhat-waffle");
require("@nomiclabs/hardhat-ethers");

module.exports = {
  solidity: "0.8.18",
  networks: {
    hardhat: {}, // local network
    localhost: { // connect to the running node
      url: "http://127.0.0.1:8545",
      accounts: ["0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80"]
    }
  }
};
