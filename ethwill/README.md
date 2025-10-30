# Digital Will DApp - Blockchain-Based Testament System

A decentralized application (DApp) built on Ethereum that allows users to create, manage, and secure their digital wills on the blockchain. This proof-of-concept demonstrates how blockchain technology can revolutionize traditional will management.


---

## Tech Stack

- **Smart Contract**: Solidity ^0.8.24
- **Blockchain**: Ethereum (Sepolia Testnet)
- **Development Framework**: Hardhat
- **Frontend**: HTML, CSS, JavaScript
- **Web3 Library**: Ethers.js v5.7.2
- **Wallet**: MetaMask
- **Node Provider**: Alchemy

---

## Prerequisites

Before you begin, ensure you have the following installed:


### **Step 1: Clone the Repository**

```bash
git clone <your-repository-url>
cd digital-will-dapp
```

### **Step 2: Install Dependencies**

```bash
npm install
```

This will install:
- Hardhat
- Ethers.js
- Hardhat Toolbox (includes testing tools)
- Other required packages

## Configuration

### **Step 1: Get Test ETH (Sepolia Faucet)**

You need test ETH to deploy contracts and make transactions.

**Get test ETH from faucet**:
   - Visit: https://cloud.google.com/application/web3/faucet/ethereum/sepolia
   - OR: https://sepoliafaucet.com/
   - Paste your address
   - Request test ETH (usually 0.5 ETH)
   - Wait 1-2 minutes

5. **Verify you received ETH**:
   - Check your MetaMask balance
   - Should show ~0.5 ETH

---

### **Step 2: Create Alchemy Account & Get API Key**

Alchemy provides the connection to the Ethereum blockchain.

1. **Go to**: https://www.alchemy.com/
2. **Sign up** for a free account
3. **Create a new app**:
   - Click "+ Create new app"
   - **Name**: Digital Will DApp (or any name)
   - **Chain**: Ethereum
   - **Network**: Sepolia
   - Click "Create app"

4. **Get your API key**:
   - Click "View Key" on your app
   - Copy the **HTTPS URL** (looks like: `https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY`)
   - Save this URL - you'll need it next!

---

### **Step 3: Get Your MetaMask Private Key**

 **WARNING: NEVER share your private key with anyone! It controls your wallet!**

1. **Open MetaMask**
2. **Click the three dots** (top right)
3. **Go to**: Account Details → Export Private Key
4. **Enter your password**
5. **Copy the private key** (64-character hexadecimal string)
6. **Save it securely** - you'll need it for configuration

**Important Notes:**
- This private key is ONLY for your Sepolia test account
- NEVER use your mainnet private key
- NEVER commit private keys to GitHub
- Create a NEW test account if unsure

---

# IMPORTANT

### **Step 4: Configure `hardhat.config.js`**

Open `hardhat.config.js` and replace the placeholders:

**BEFORE:**
```javascript
module.exports = {
  solidity: "0.8.24",
  networks: {
    sepolia: {
      url: "YOUR_ALCHEMY_SEPOLIA_URL_HERE",
      accounts: [
        "YOUR_METAMASK_PRIVATE_KEY_HERE"
      ]
    }
  }
};
```

**AFTER (with your actual values):**
```javascript
module.exports = {
  solidity: "0.8.24",
  networks: {
    sepolia: {
      url: "https://eth-sepolia.g.alchemy.com/v2/AbCdEf123456...",  // Your Alchemy URL
      accounts: [
        "abc123def456..."  // Your MetaMask private key (64 characters, no 0x prefix)
      ]
    }
  }
};
```

** Checkpoint:** Your config is ready!

---

## Deployment

### **Step 1: Compile the Smart Contract**

```bash
npx hardhat compile
```

**Expected output:**
```
Compiled 1 Solidity file successfully (evm target: paris).
```

**If you see errors:**
- Make sure you're in the project directory
- Check that all files are present
- Try deleting `cache/` and `artifacts/` folders and recompile

---

### **Step 2: Deploy to Sepolia**

```bash
npx hardhat run scripts/deployV2.js --network sepolia
```

**Expected output:**
```
Starting deployment of DigitalWillV2...
Deploying contract...
 DigitalWillV2 deployed successfully!
 Contract Address: 0x1234567890abcdef1234567890abcdef12345678

  IMPORTANT: Copy this address to your app.js file!
```

** CRITICAL: Copy the contract address!** You'll need it in the next step.

**If deployment fails:**
- Check you have enough test ETH (need ~0.005 ETH)
- Verify your Alchemy URL is correct
- Verify your private key is correct (64 characters)
- Make sure you're connected to internet

---
# IMPORTANT
### **Step 3: Update Frontend with Contract Address**

Open `app-v2.js` and find this line near the top (around line 4):

**BEFORE:**
```javascript
const contractAddress = "YOUR_DEPLOYED_CONTRACT_ADDRESS_HERE";
```

**AFTER:**
```javascript
const contractAddress = "0x1234567890abcdef1234567890abcdef12345678";  // Your actual address from deployment
```

**Save the file!**

---











