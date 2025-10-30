## Testing Guide

### **Part 1: Create Multiple MetaMask Accounts**

You'll need at least 3 accounts for complete testing:
- **Account 1**: Testator (will creator)
- **Account 2**: Beneficiary 1
- **Account 3**: Random person (for negative testing)

**How to create new accounts:**

1. **Open MetaMask**
2. **Click the account circle** (top right)
3. **Click "Create Account"** or "Add account or hardware wallet"
4. **Name it** (e.g., "Test Beneficiary 1")
5. **Click "Create"**
6. **Repeat** for more accounts

**How to get addresses:**

1. **Click on account name** → Address is shown
2. **Or click account circle** → See all accounts with addresses
3. **Copy each address** (you'll need them for beneficiaries)

**How to get test ETH for new accounts:**

Each account needs a small amount of test ETH:
1. **Switch to the new account** in MetaMask
2. **Copy its address**
3. **Go to Sepolia faucet**: https://sepoliafaucet.com/
4. **Request ETH** for that address
5. **Repeat** for each account

---

### **Part 2: Run the DApp**

1. **Open `index-v2.html`**:
   - Navigate to your project folder
   - Double-click `index-v2.html`
   - OR right-click → Open with → Browser (Chrome/Firefox)

2. **You should see**:
   - "Digital Will DApp" title
   - "Connect Wallet" button
   - Status showing "Not Connected"

---

#### **TEST 1: Create a Will (As Testator)** 

1. **Make sure you're on Account 1** (Testator)
   - Check MetaMask shows your primary account
   
2. **Click "Connect Wallet"**
   - MetaMask popup appears
   - Click "Next" → "Connect"
   - Status changes to "Connected ✓"
   - Your address appears

3. **Fill out will content**:
   ```
   I leave my crypto assets to my family.
   
   To my daughter: My NFT collection
   To my son: My Bitcoin holdings
   To my spouse: Real estate tokens
   ```

4. **Add beneficiaries**:
   - Switch to Account 2 in MetaMask
   - Copy its address (click account name)
   - Switch back to Account 1
   - Paste address in "Add Beneficiary" field
   - Click "Add Beneficiary"
   - Address appears in the list
   - Repeat for Account 3 if desired

5. **Create the will**:
   - Click "Create Will" button (big blue button)
   - MetaMask popup appears
   - Review the transaction
   - Click "Confirm"
   - Wait 10-30 seconds
   - Success message appears! 

**Expected gas cost**: ~0.001-0.003 test ETH

---

#### **TEST 2: Testator Views Own Will** 👁️

1. **Still as Account 1 (Testator)**

2. **Scroll to "View Will" section**

3. **Enter testator address**:
   - In "Testator Address" field
   - Paste YOUR OWN address (Account 1)
   - (You can copy it from "Your Address" field at top)

4. **Check will info**:
   - Click "Check Will Info"
   - Should show:
     ```
     Testator: 0xYourAddress...
     Status: 🔒 Locked
     Created: [today's date/time]
     Beneficiaries: 2 (or however many you added)
     ```

5. **Unlock the will**:
   - Click "Unlock Will"
   - MetaMask popup → Click "Confirm"
   - Wait 10-30 seconds
   - Success message: "Will unlocked successfully!"
   - Status changes to: 🔓 Unlocked

6. **View will content**:
   - Click "Get Will Content"
   - Your will text appears immediately
   - No MetaMask popup (it's just reading, not a transaction)

** SUCCESS: Testator can view their own will!**

---

#### **TEST 3: Beneficiary Views Will** 

1. **Switch to Account 2** (Beneficiary) in MetaMask
   - Click account circle
   - Select Account 2

2. **Refresh the webpage** (important!)
   - Press F5 or Ctrl+R

3. **Reconnect wallet**:
   - Click "Connect Wallet" again
   - Confirm in MetaMask
   - You should see Account 2's address displayed

4. **View the will**:
   - In "Testator Address" field, enter **Account 1's address** (the testator)
   - Click "Check Will Info"
   - Should show: Status 🔓 Unlocked (because we unlocked it in Test 2)

5. **Get will content**:
   - Click "Get Will Content"
   - Your will text appears! 

** SUCCESS: Beneficiaries can view the will!**

---

#### **TEST 4: Random Person CANNOT View** 

1. **Create Account 4** (if you haven't) - a random person
   - Or switch to an account that's NOT a beneficiary

2. **Switch to Account 4** in MetaMask

3. **Refresh page and reconnect**

4. **Try to view will**:
   - Enter Account 1's address (testator)
   - Click "Get Will Content"
   - **Expected**: ❌ Error message
   - "Only testator or beneficiaries can view this will."

** SUCCESS: Random people CANNOT view wills!**

---

#### **TEST 5: Update a Will** 

1. **Switch back to Account 1** (Testator)

2. **Refresh and reconnect**

3. **Enter new will content**:
   ```
   UPDATED WILL - Version 2
   
   New instructions for my heirs...
   ```

4. **Add beneficiaries** (required):
   - Add at least one beneficiary
   - Can be same or different addresses

5. **Click "Update My Will"**:
   - Confirm the popup warning
   - Confirm in MetaMask
   - Wait for confirmation
   - Success message! 

6. **Verify update**:
   - Unlock the will (it's locked after update)
   - View content
   - Should show your updated text

---

#### **TEST 6: Delete a Will** 

1. **Still as Account 1 (Testator)**

2. **Click "Delete My Will"**:
   - Red button in "Manage Your Will" section
   - Confirm the warning popup
   - Confirm in MetaMask
   - Wait 10-30 seconds
   - Success message! 

3. **Verify deletion**:
   - Try to view will info
   - Should show: "❌ No will found for this address"

4. **Create new will**:
   - Now you can create a brand new will
   - The old one is marked as deleted

---

### **Part 4: How to Switch Between Accounts**

**For testing different user scenarios:**

1. **Open MetaMask**
2. **Click the account circle** (top right)
3. **Select the account** you want to use
4. **Refresh the webpage** (F5)
5. **Click "Connect Wallet"** again
6. **Perform your test** as that user

**Quick Switch Process:**
```
Account 1 (Testator) → Create will
↓ (Switch accounts)
Account 2 (Beneficiary) → View will
↓ (Switch accounts)
Account 3 (Random) → Try to view (should fail)
↓ (Switch back)
Account 1 (Testator) → Update or delete will
```
