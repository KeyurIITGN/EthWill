### **Architecture Overview**

```
┌─────────────────┐
│   Browser       │  (User interface - index-v2.html + app-v2.js)
│   (Frontend)    │
└────────┬────────┘
         │
         │ ethers.js
         ▼
┌─────────────────┐
│   MetaMask      │  (Wallet - Signs transactions)
└────────┬────────┘
         │
         │ Web3 Provider
         ▼
┌─────────────────┐
│   Alchemy       │  (Gateway to blockchain)
└────────┬────────┘
         │
         │ RPC Calls
         ▼
┌─────────────────┐
│ Sepolia Network │  (Ethereum testnet)
│                 │
│  Smart Contract │  (DigitalWillV2.sol)
│  Address: 0x... │
└─────────────────┘
```

### **Data Flow**

#### **Creating a Will:**
```
1. User fills form in browser
2. JavaScript calls contract.createWill()
3. MetaMask asks user to sign transaction
4. Transaction sent to Alchemy
5. Alchemy broadcasts to Sepolia
6. Miners process and add to blockchain
7. Will is permanently stored on-chain
8. Event emitted, frontend notified
```

#### **Viewing a Will:**
```
1. User enters testator address
2. JavaScript calls contract.getWill() (read-only)
3. Smart contract checks:
   - Does will exist? ✓
   - Is it unlocked? ✓
   - Is caller authorized? ✓
4. Returns will content
5. Displayed in browser
```

### **Smart Contract Functions**

| Function | Who Can Call | What It Does | Cost |
|----------|--------------|--------------|------|
| `createWill()` | Anyone | Create a new will | ~0.002 ETH |
| `unlockWill()` | Testator or Beneficiaries | Unlock a will for viewing | ~0.0003 ETH |
| `getWill()` | Testator or Beneficiaries | View will content (if unlocked) | FREE |
| `updateWill()` | Testator only | Modify existing will | ~0.001 ETH |
| `deleteWill()` | Testator only | Mark will as deleted | ~0.0005 ETH |
| `getWillInfo()` | Anyone | View public info (status, date) | FREE |

---