require("@nomicfoundation/hardhat-toolbox");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.24",
  networks: {
    sepolia: {
      // IMPORTANT: Replace the old URL with your new, personal Alchemy URL.
      url: "https://eth-sepolia.g.alchemy.com/v2/C_8cGDMZ-khZn6jnkPKdc",
      accounts: [
        // Make sure your MetaMask private key is still here.
        "688d641cb271d37d8d2d1f30806b85322de173cd31da95d32b7cf4561001a2c7"
      ]
    }
  }
};

