# EthWill Project

This project contains two distinct decentralized applications related to digital legacy and information management, along with a central landing page.

***Important Note: This is second submission. This submission is made for a minute updation of README.md to make it more legible and easy to follow to run the code. Nothing inside the code has been altered.*** 

## Applications

### EthWill (Private Wills)

A decentralized application for creating, managing, and accessing private, encrypted digital wills. It features a Dead Man's Switch (DMS) that allows beneficiaries to unlock a will only if the testator (creator) fails to "check in" within a specific time period. Encryption is handled using public-key cryptography (TweetNaCl) and AES-GCM.

### EthWill Subscriber (Public Secrets)

A decentralized application for creating public, time-locked "secrets". Anyone can subscribe to a secret, but the content can only be decrypted by subscribers after a specific time (or "round") has passed. This is achieved using tlock-js and the drand network for time-lock encryption.

### Landing Page

A central HTML page that acts as a gateway to both services.

## Core Technologies

### Blockchain
- **Smart Contracts:** Solidity
- **Development Framework:** Hardhat
- **Web3 Library:** Ethers.js
- **Network:** Sepolia Testnet

### Storage
- **Decentralized Storage:** IPFS (via Pinata)

### Encryption

**EthWill (Private):**
- TweetNaCl.js
- AES-GCM (Hybrid Encryption)

**EthWill Subscriber (Public):**
- drand-client
- tlock-js (Time-Lock Encryption)

### Frontend

**ethwill:**
- Vanilla JavaScript
- Run with VS Code Live Server

**ethwill_subscriber:**
- Vanilla JavaScript with ES6 modules
- Run with Vite

## Project Structure

```
Project-Root/
├── ethwill/
│   ├── contracts/
│   │   └── DigitalWillV2.sol
│   ├── scripts/
│   │   └── deploy.js
│   ├── app-v2.js
│   ├── index-v2.html
│   ├── style.css
│   ├── hardhat.config.js
│   └── package.json
│
├── ethwill_subscriber/
│   ├── contracts/
│   │   └── DigitalWillSubscriber.sol
│   ├── scripts/
│   │   └── deploy.js
│   ├── hardhat.config.js
│   ├── package.json
│   └── vite-frontend/
│       ├── app-subscriber.js
│       ├── index.html
│       ├── style-new.css
│       └── package.json
│
└── landing.html
```

# Setup Instructions

## Way 1: The simple straighforward way:

1. **Navigate to ethwill folder**
 
   Open terminal in that folder 

   ```bash
   npx live-server --port=5500
   ```

2. **Navigate to ethwill-subscriber folder**
   Open terminal in that folder

   ```bash
   cd vite-frontend
   npm install
   npm run dev
   ```

3. **Open landing.html in browser**

   It will give the option to run both services


## Way 2: Deploy everything yourself

### Part 1: Setup for EthWill (Private Wills)

This application is run using the VS Code Live Server extension after deploying the contract with Hardhat.

#### 1.1: Deploy the Contract

1. **Navigate to the ethwill folder:**
   ```bash
   cd ethwill
   ```

2. **Initialize a new Hardhat project:**
   ```bash
   npx hardhat --init
   ```
   - Choose "Create a JavaScript project"
   - Accept the defaults

3. **Install Hardhat dependencies:**
   ```bash
   npm install @nomicfoundation/hardhat-toolbox dotenv
   ```

4. **Compile the Contract:**
   ```bash
   npx hardhat compile
   ```

5. **Deploy to Sepolia:**
   ```bash
   npx hardhat run scripts/deploy.js --network sepolia
   ```

#### 1.2: Configure and Run the Frontend

1. **Update Contract Address:**
   - After deployment, copy the new contract address from your terminal
   - Open `ethwill/app-v2.js`
   - Paste the new address into the `contractAddress` variable (line 110):
   
   ```javascript
   // ===== CONFIGURATION =====
   const contractAddress = "YOUR_NEWLY_DEPLOYED_ADDRESS_HERE";
   ```

2. **Run with Live Server:**
   - Open the `ethwill` folder in VS Code
   - Ensure you have the "Live Server" extension installed
   - Right-click on `index-v2.html` and select "Open with Live Server"
   - Your browser will open to `http://127.0.0.1:5500/index-v2.html`

### Part 2: Setup for EthWill Subscriber (Public Secrets)

This application has a Hardhat backend and a Vite frontend.

#### 2.1: Deploy the Contract

1. **Navigate to the ethwill_subscriber folder:**
   ```bash
   cd ethwill_subscriber
   ```

2. **Install Hardhat Dependencies:**
   ```bash
   npm install
   ```
   > Note: This project already has a `package.json` and `hardhat.config.js`, so do not run `init`.

3. **Organize Files:**
   - Ensure `DigitalWillSubscriber.sol` is in the `contracts/` folder
   - Ensure you have a `scripts/deploy.js` file for this contract

4. **Compile the Contract:**
   ```bash
   npx hardhat compile
   ```

5. **Deploy to Sepolia:**
   ```bash
   npx hardhat run scripts/deploy.js --network sepolia
   ```
   > Ensure your `.env` file is set up as defined in `hardhat.config.js`

#### 2.2: Configure and Run the Frontend

1. **Update Contract Address:**
   - After deployment, copy the new contract address from your terminal
   - Navigate into the frontend folder:
   
   ```bash
   cd vite-frontend
   ```

2. **Configure the contract address:**
   - Open `app-subscriber.js`
   - Paste the new address into the `CONTRACT_ADDRESS` variable (line 13):
   
   ```javascript
   // --- CONTRACT ---
   const CONTRACT_ADDRESS = "YOUR_NEWLY_DEPLOYED_ADDRESS_HERE";
   ```

3. **Install Frontend Dependencies:**
   ```bash
   npm install
   ```

4. **Run the Vite Dev Server:**
   ```bash
   npm run dev
   ```
   - The service will be available at `http://localhost:5173/`

### Part 3: Running the Landing Page

The `landing.html` file acts as a central hub for accessing both applications.

1. Place `landing.html` in the root directory (the parent of `ethwill` and `ethwill_subscriber`)
2. Open this file using the VS Code "Live Server" extension
3. This page provides buttons to navigate to:
   - **EthWill service** (running on port 5500)
   - **EthWill Subscriber service** (running on port 5173)

# Navigate Through the App

## Part 1: EthWill (Generate and Mange Will)

### Create a will: 

Steps
1. After connecting account, navigate to My Wills (Create and Generate)
2. Put Will Name, Will Content, Media Attactchment (Optional)
3. Under "Add Beneficiaries" add public wallet address of another metamask account and encryption key of that account (Retrieval of Encryption Key is described next)
4. Click "Add Beneficiary"
5. Any number of Beneficiaries can be added
6. Create Encrypted Will 
7. Verify Transaction
8. Check in before the time expires, otherwise will will be released to beneficiaries.

### Retrieve encryption key

1. After connecting account, Click on "Get Encryption Key". 
2. This key should sent to the person creating the will. 

### Access Wills 

1. After connecting using Beneficiary account, navigate to Access Wills as Beneficiary

2. Search for my Wills 
3. Click on specified Will
4. Unlock Will (Option only available if will has not been checked in by beneficiary)
5. Verify Transaction
6. Decrypt and View Content
7. Click on metamask wallet will content.
8. Decrypt Will and view

## Part 2: EthWill-Subscriber (Subscribe to a secret)

### Creating a Will 

1. Create a time-locked secret
2. Put Title, Content, Media (Optional), and set a future time for unlocking
3. Create Time-locked secret
4. First verify metamask for accessing public key
5. Second verify metamask for transaction
6. Time can be updated as required

### Subscribe to a Secret

1. Go to Browse Public Secrets and Subscribe to any secret. 
2. Verify Transaction
3. Create will be available after time expires. 
4. Then click Decrypt Secret to Read the Secret. 




## Prerequisites

- Node.js and npm
- MetaMask or another Web3 wallet
- Sepolia testnet ETH for deployment and transactions
- VS Code with Live Server extension
- Alchemy API key (or another Ethereum node provider)

## Environment Variables

Create a `.env` file in both `ethwill` and `ethwill_subscriber` directories with:

```env
PRIVATE_KEY=your_wallet_private_key
ALCHEMY_SEPOLIA_URL=your_alchemy_sepolia_url
```

> **Warning:** Never commit your `.env` file to version control. Add it to `.gitignore`.