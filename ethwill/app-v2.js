// Better Buffer polyfill for browser
if (typeof window !== 'undefined' && typeof window.Buffer === 'undefined') {
    window.Buffer = {
        from: function(data, encoding) {
            if (encoding === 'hex') {
                // Convert hex string to Uint8Array
                const bytes = new Uint8Array(data.length / 2);
                for (let i = 0; i < data.length; i += 2) {
                    bytes[i / 2] = parseInt(data.substr(i, 2), 16);
                }
                return bytes;
            } else if (typeof data === 'string') {
                return new TextEncoder().encode(data);
            }
            return new Uint8Array(data);
        },
        isBuffer: function(obj) {
            return obj instanceof Uint8Array;
        }
    };
    
    // Add toString method to Uint8Array
    Uint8Array.prototype.toString = function(encoding) {
        if (encoding === 'base64') {
            const binaryString = String.fromCharCode.apply(null, this);
            return btoa(binaryString);
        } else if (encoding === 'hex') {
            return Array.from(this).map(b => b.toString(16).padStart(2, '0')).join('');
        }
        return new TextDecoder().decode(this);
    };
}
document.addEventListener('DOMContentLoaded', () => {

    // ===== CONFIGURATION =====
    const contractAddress = "0x693DEd240EDA1F03ab1EbAe5FB998DFF5fEE01db"; 
    const pinataJwt = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySW5mb3JtYXRpb24iOnsiaWQiOiI0MDMyM2IyMi1iOTg1LTRmZmItYjFmOS1kOTE4YThiZmEwNDEiLCJlbWFpbCI6InN3YXJuYTYyMDFAZ21haWwuY29tIiwiZW1haWxfdmVyaWZpZWQiOnRydWUsInBpbl9wb2xpY3kiOnsicmVnaW9ucyI6W3siZGVzaXJlZFJlcGxpY2F0aW9uQ291bnQiOjEsImlkIjoiRlJBMSJ9LHsiZGVzaXJlZFJlcGxpY2F0aW9uQ291bnQiOjEsImlkIjoiTllDMSJ9XSwidmVyc2lvbiI6MX0sIm1mYV9lbmFibGVkIjpmYWxzZSwic3RhdHVzIjoiQUNUSVZFIn0sImF1dGhlbnRpY2F0aW9uVHlwZSI6InNjb3BlZEtleSIsInNjb3BlZEtleUtleSI6ImUyZjE4ZTYwOTI4ODQ1MDYxMDc0Iiwic2NvcGVkS2V5U2VjcmV0IjoiMWYxZDlmOGY1YzJlODIzYjQ1ZjZmYTMzMWY5MTI3ZjYxMmUzYWMzMTg4OTJlNzc2MTQ3MTJmMDRjYTMwNjY0YSIsImV4cCI6MTc5MjU3MzE3OX0.mOBKCJZbaHSkPs5flhD-nYA0W7zsEOYB70uTSW2An3M";
    
    // --- UPDATED ABI for DigitalWillV2 ---
    const contractABI = [
      {
        "inputs": [],
        "name": "CHECK_IN_PERIOD",
        "outputs": [ { "internalType": "uint256", "name": "", "type": "uint256" } ],
        "stateMutability": "view",
        "type": "function"
      },
      {
        "inputs": [],
        "name": "GRACE_PERIOD",
        "outputs": [ { "internalType": "uint256", "name": "", "type": "uint256" } ],
        "stateMutability": "view",
        "type": "function"
      },
      {
        "anonymous": false,
        "inputs": [
          { "indexed": true, "internalType": "address", "name": "testator", "type": "address" },
          { "indexed": true, "internalType": "uint256", "name": "willId", "type": "uint256" },
          { "indexed": false, "internalType": "string", "name": "name", "type": "string" }
        ],
        "name": "WillCreated",
        "type": "event"
      },
      {
        "anonymous": false,
        "inputs": [
          { "indexed": true, "internalType": "address", "name": "testator", "type": "address" },
          { "indexed": true, "internalType": "uint256", "name": "willId", "type": "uint256" },
          { "indexed": true, "internalType": "address", "name": "unlockedBy", "type": "address" }
        ],
        "name": "WillUnlocked",
        "type": "event"
      },
      {
        "anonymous": false,
        "inputs": [
          { "indexed": true, "internalType": "address", "name": "testator", "type": "address" },
          { "indexed": true, "internalType": "uint256", "name": "willId", "type": "uint256" },
          { "indexed": false, "internalType": "uint256", "name": "checkInTime", "type": "uint256" }
        ],
        "name": "WillCheckedIn",
        "type": "event"
      },
      {
        "inputs": [
          { "internalType": "uint256", "name": "_willId", "type": "uint256" }
        ],
        "name": "checkIn",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
      },
      {
        "inputs": [
          { "internalType": "string", "name": "_name", "type": "string" },
          { "internalType": "string", "name": "_ipfsHash", "type": "string" },
          { "internalType": "address[]", "name": "_beneficiaries", "type": "address[]" },
          { "internalType": "bool", "name": "_requiresCheckIn", "type": "bool" }
        ],
        "name": "createWill",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
      },
      {
        "inputs": [
          { "internalType": "address", "name": "_testator", "type": "address" },
          { "internalType": "uint256", "name": "_willId", "type": "uint256" }
        ],
        "name": "unlockWill",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
      },
      {
        "inputs": [],
        "name": "getAllTestators",
        "outputs": [ { "internalType": "address[]", "name": "", "type": "address[]" } ],
        "stateMutability": "view",
        "type": "function"
      },
      {
        "inputs": [
          { "internalType": "address", "name": "_testator", "type": "address" },
          { "internalType": "uint256", "name": "_willId", "type": "uint256" }
        ],
        "name": "getBeneficiaries",
        "outputs": [ { "internalType": "address[]", "name": "", "type": "address[]" } ],
        "stateMutability": "view",
        "type": "function"
      },
      {
        "inputs": [
          { "internalType": "address", "name": "_testator", "type": "address" },
          { "internalType": "uint256", "name": "_willId", "type": "uint256" }
        ],
        "name": "getWillIpfsHash",
        "outputs": [ { "internalType": "string", "name": "", "type": "string" } ],
        "stateMutability": "view",
        "type": "function"
      },
      {
        "inputs": [
          { "internalType": "address", "name": "_testator", "type": "address" }
        ],
        "name": "getWillCount",
        "outputs": [ { "internalType": "uint256", "name": "", "type": "uint256" } ],
        "stateMutability": "view",
        "type": "function"
      },
      {
        "inputs": [
          { "internalType": "address", "name": "_testator", "type": "address" },
          { "internalType": "uint256", "name": "_willId", "type": "uint256" }
        ],
        "name": "getWillInfoForCaller",
        "outputs": [
          { "internalType": "uint256", "name": "id", "type": "uint256" },
          { "internalType": "string", "name": "name", "type": "string" },
          { "internalType": "uint256", "name": "createdAt", "type": "uint256" },
          { "internalType": "uint256", "name": "beneficiaryCount", "type": "uint256" },
          { "internalType": "bool", "name": "exists", "type": "bool" },
          { "internalType": "bool", "name": "callerHasUnlocked", "type": "bool" },
          { "internalType": "bool", "name": "requiresCheckIn", "type": "bool" },
          { "internalType": "uint256", "name": "lastCheckInTime", "type": "uint256" }
        ],
        "stateMutability": "view",
        "type": "function"
      }
    ];

    let provider, signer, contract, userAddress;
    let beneficiariesArray = [];
    let selectedWill = { testator: null, willId: null };
    let activeTimers = []; // To manage setIntervals
    let dmsCheckInPeriod, dmsGracePeriod;

    // --- DOM Elements ---
    const connectButton = document.getElementById('connectButton');
    const connectionInfo = document.getElementById('connectionInfo');
    const statusEl = document.getElementById('status');
    const userAddressEl = document.getElementById('userAddress');
    const logoutButton = document.getElementById('logoutButton');
    const mainMenu = document.getElementById('mainMenu');
    const myWillsSection = document.getElementById('myWillsSection');
    const accessWillSection = document.getElementById('accessWillSection');
    const keyUtilitySection = document.getElementById('keyUtilitySection');
    const showMyWillsBtn = document.getElementById('showMyWillsBtn');
    const showAccessWillBtn = document.getElementById('showAccessWillBtn');
    const getPubKeyBtn = document.getElementById('getPubKeyBtn');
    const copyPubKeyBtn = document.getElementById('copyPubKeyBtn');
    const pubKeyDisplay = document.getElementById('pubKeyDisplay');
    const myWillList = document.getElementById('myWillList');
    const willNameInput = document.getElementById('willNameInput');
    const willContentInput = document.getElementById('willContentInput');
    const mediaFileInput = document.getElementById('mediaFileInput');
    const selectedFileName = document.getElementById('selectedFileName');
    const enableDmsCheck = document.getElementById('enableDmsCheck'); // New DMS checkbox
    const beneficiaryAddressInput = document.getElementById('beneficiaryAddressInput');
    const beneficiaryPubKeyInput = document.getElementById('beneficiaryPubKeyInput');
    const addBeneficiaryBtn = document.getElementById('addBeneficiaryBtn');
    const beneficiariesList = document.getElementById('beneficiariesList');
    const createWillBtn = document.getElementById('createWillBtn');
    const findMyBeneficiaryWillsBtn = document.getElementById('findMyBeneficiaryWillsBtn');
    const beneficiaryWillList = document.getElementById('beneficiaryWillList');
    const selectedWillDetails = document.getElementById('selectedWillDetails');
    const selectedWillDmsStatus = document.getElementById('selected-will-dms-status');
    const unlockWillBtn = document.getElementById('unlockWillBtn');
    const getWillContentBtn = document.getElementById('getWillContentBtn');
    const willTextOutput = document.getElementById('willTextOutput');
    const mediaList = document.getElementById('mediaList');
    
    document.querySelectorAll('.back-btn').forEach(btn => btn.addEventListener('click', showMainMenu));

    // ===== ENCRYPTION UTILITIES =====
    // Generate a random AES key
    async function generateAESKey() {
        return await window.crypto.subtle.generateKey(
            { name: "AES-GCM", length: 256 },
            true,
            ["encrypt", "decrypt"]
        );
    }

    // ===== NEW: BINARY ENCRYPTION UTILITIES FOR MEDIA =====
    
    // Encrypt binary data (media files) with AES
    async function encryptBinaryWithAES(key, arrayBuffer) {
        const iv = window.crypto.getRandomValues(new Uint8Array(12));
        const encryptedData = await window.crypto.subtle.encrypt(
            { name: "AES-GCM", iv: iv },
            key,
            arrayBuffer
        );
        
        // Combine IV and encrypted data for storage
        const combined = new Uint8Array(iv.length + encryptedData.byteLength);
        combined.set(iv, 0);
        combined.set(new Uint8Array(encryptedData), iv.length);
        
        // Convert to hex string for IPFS storage
        return Array.from(combined).map(b => b.toString(16).padStart(2, '0')).join('');
    }

    // Decrypt binary data (media files) with AES
    async function decryptBinaryWithAES(key, encryptedHex) {
        // Convert hex back to bytes
        const combined = new Uint8Array(encryptedHex.match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
        
        // Extract IV (first 12 bytes) and encrypted data
        const iv = combined.slice(0, 12);
        const encryptedData = combined.slice(12);
        
        const decryptedData = await window.crypto.subtle.decrypt(
            { name: "AES-GCM", iv: iv },
            key,
            encryptedData
        );
        
        return decryptedData;
    }

    // Convert ArrayBuffer to Base64
    function arrayBufferToBase64(buffer) {
        let binary = '';
        const bytes = new Uint8Array(buffer);
        const len = bytes.byteLength;
        for (let i = 0; i < len; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return window.btoa(binary);
    }

    // Convert Base64 to ArrayBuffer
    function base64ToArrayBuffer(base64) {
        const binary_string = window.atob(base64);
        const len = binary_string.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
            bytes[i] = binary_string.charCodeAt(i);
        }
        return bytes.buffer;
    }

    // Encrypt data with AES
    async function encryptWithAES(data, key) {
        const encoder = new TextEncoder();
        const iv = window.crypto.getRandomValues(new Uint8Array(12));
        
        const encryptedData = await window.crypto.subtle.encrypt(
            { name: "AES-GCM", iv: iv },
            key,
            encoder.encode(JSON.stringify(data))
        );

        return {
            encrypted: arrayBufferToBase64(encryptedData),
            iv: arrayBufferToBase64(iv)
        };
    }

    // Decrypt data with AES
    async function decryptWithAES(encryptedObj, key) {
        const decryptedData = await window.crypto.subtle.decrypt(
            { name: "AES-GCM", iv: base64ToArrayBuffer(encryptedObj.iv) },
            key,
            base64ToArrayBuffer(encryptedObj.encrypted)
        );

        const decoder = new TextDecoder();
        return JSON.parse(decoder.decode(decryptedData));
    }

    // Export AES key to raw format
    async function exportAESKey(key) {
        const exported = await window.crypto.subtle.exportKey("raw", key);
        return arrayBufferToBase64(exported);
    }

    // Import AES key from raw format
    async function importAESKey(keyData) {
        return await window.crypto.subtle.importKey(
            "raw",
            base64ToArrayBuffer(keyData),
            "AES-GCM",
            true,
            ["encrypt", "decrypt"]
        );
    }

    
    // Encrypt data using MetaMask public key with TweetNaCl
    async function encryptWithPublicKey(data, publicKey) {
        // Check if nacl library is loaded
        if (typeof nacl === 'undefined') {
            throw new Error("TweetNaCl library not loaded. Please refresh the page.");
        }
        
        if (typeof nacl.util === 'undefined') {
            throw new Error("TweetNaCl util not loaded. Please refresh the page.");
        }

        try {
            // Convert data to string if needed
            const dataString = typeof data === 'string' ? data : JSON.stringify(data);
            
            // MetaMask's eth_getEncryptionPublicKey returns a base64-encoded key
            // We need to decode it to get the raw 32-byte public key
            let publicKeyBytes;
            try {
                // Try to decode as base64 first (MetaMask format)
                publicKeyBytes = nacl.util.decodeBase64(publicKey);
            } catch (e) {
                // If that fails, try hex format (remove 0x prefix if present)
                const cleanHex = publicKey.startsWith('0x') ? publicKey.slice(2) : publicKey;
                publicKeyBytes = new Uint8Array(
                    cleanHex.match(/.{1,2}/g).map(byte => parseInt(byte, 16))
                );
            }
            
            // Verify we have the correct key size (32 bytes for Curve25519)
            if (publicKeyBytes.length !== 32) {
                throw new Error(`Invalid public key size: ${publicKeyBytes.length} bytes (expected 32 bytes)`);
            }
            
            // Generate ephemeral keypair
            const ephemeralKeyPair = nacl.box.keyPair();
            
            // Convert message to Uint8Array
            const messageBytes = nacl.util.decodeUTF8(dataString);
            
            // Generate nonce
            const nonce = nacl.randomBytes(nacl.box.nonceLength);
            
            // Encrypt the message
            const encryptedBytes = nacl.box(
                messageBytes,
                nonce,
                publicKeyBytes,
                ephemeralKeyPair.secretKey
            );
            
            if (!encryptedBytes) {
                throw new Error("Encryption returned null - encryption failed");
            }
            
            // Create the encrypted package (MetaMask format)
            const encryptedPackage = {
                version: 'x25519-xsalsa20-poly1305',
                nonce: nacl.util.encodeBase64(nonce),
                ephemPublicKey: nacl.util.encodeBase64(ephemeralKeyPair.publicKey),
                ciphertext: nacl.util.encodeBase64(encryptedBytes)
            };
            
            return JSON.stringify(encryptedPackage);

        } catch (error) {
            throw new Error(`Encryption failed: ${error.message}`);
        }
    }

    // Decrypt data using MetaMask private key
    async function decryptWithPrivateKey(encryptedData, address) {
        try {
            statusEl.textContent = "Please approve decryption in MetaMask...";
            
            // Verify it's valid JSON
            try {
                JSON.parse(encryptedData);
            } catch(e) {
                throw new Error("Encrypted data is not valid JSON");
            }

            // Convert JSON string to hex for MetaMask
            const hexString = '0x' + Array.from(new TextEncoder().encode(encryptedData))
                .map(byte => byte.toString(16).padStart(2, '0'))
                .join('');
            
            // Request MetaMask to decrypt the hex-encoded data
            console.log("Requesting decryption from MetaMask...");
            const decryptedData = await window.ethereum.request({
                method: 'eth_decrypt',
                params: [hexString, address]
            });
            
            return decryptedData;

        } catch (error) {
            if (error.code === 4001) {
                throw new Error("User rejected the decryption request in MetaMask.");
            } else if (error.code === -32603) {
                throw new Error("MetaMask decryption error. The data format may be incompatible.");
            } else if (error.message && error.message.includes('decrypt')) {
                throw new Error(`Decryption error: ${error.message}`);
            } else {
                throw new Error(`Failed to decrypt: ${error.message || 'Unknown error'}`);
            }
        }
    }
    // Main encryption function for creating will
    async function encryptWillPackage(willManifest, beneficiaries) {
        // Step 1: Generate a random AES key
        const aesKey = await generateAESKey();
        
        // Step 2: Encrypt the will manifest with AES
        const encryptedWill = await encryptWithAES(willManifest, aesKey);
        
        // Step 3: Export the AES key
        const exportedAESKey = await exportAESKey(aesKey);
        
        // Step 4: Encrypt the AES key for each beneficiary
        const encryptedKeys = {};
        for (const beneficiary of beneficiaries) {
            const encryptedKey = await encryptWithPublicKey(
                exportedAESKey, 
                beneficiary.publicKey
            );
            encryptedKeys[beneficiary.address.toLowerCase()] = encryptedKey;
        }
        
        // Step 5: Create the final encrypted package
        const encryptedPackage = {
            version: "1.0",
            encryptedWill: encryptedWill,
            keys: encryptedKeys,
            metadata: {
                createdAt: Date.now(),
                beneficiaryCount: beneficiaries.length
            }
        };
        
        return JSON.stringify(encryptedPackage);
    }

    // Main decryption function for beneficiaries
    async function decryptWillPackage(encryptedPackageString) {
        try {
            const encryptedPackage = JSON.parse(encryptedPackageString);
            
            // Step 1: Get the encrypted AES key for this beneficiary
            const myEncryptedKey = encryptedPackage.keys[userAddress.toLowerCase()];
            
            if (!myEncryptedKey) {
                throw new Error("No encrypted key found for your address. Make sure you were added as a beneficiary.");
            }
            
            // Verify it's valid JSON
            try {
                JSON.parse(myEncryptedKey);
            } catch(e) {
                // Error already handled in decryptWithPrivateKey, but good to check
            }
            
            // Step 2: Decrypt the AES key using MetaMask
            statusEl.textContent = "Please approve decryption in MetaMask...";
            console.log(statusEl.textContent);
            const decryptedAESKey = await decryptWithPrivateKey(myEncryptedKey, userAddress);
            
            // Step 3: Import the AES key
            const aesKey = await importAESKey(decryptedAESKey);
            
            // Step 4: Decrypt the will content with the AES key
            const decryptedWill = await decryptWithAES(encryptedPackage.encryptedWill, aesKey);
            
            return decryptedWill;
        } catch (error) {
            throw error;
        }
    }



    // --- Wallet & Navigation ---
    async function connectWallet() {
        if (!window.ethereum) return alert("MetaMask is not installed!");
        try {
            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            userAddress = accounts[0];
            provider = new ethers.providers.Web3Provider(window.ethereum);
            signer = provider.getSigner();
            if (contractAddress.startsWith("address_placeholder")) return alert("Developer: Set contract address in app-v2.js!");
            contract = new ethers.Contract(contractAddress, contractABI, signer);

            // Fetch DMS constants from contract
            dmsCheckInPeriod = (await contract.CHECK_IN_PERIOD()).toNumber();
            dmsGracePeriod = (await contract.GRACE_PERIOD()).toNumber();

            connectButton.style.display = 'none'; 
            connectionInfo.style.display = 'block';
            statusEl.textContent = "Connected"; 
            userAddressEl.textContent = userAddress;
            showMainMenu();
        } catch (e) { 
            alert("Connection failed."); 
        }
    }

    function clearWillContentDisplay() {
        willTextOutput.textContent = '';
        mediaList.innerHTML = '';
        selectedWill = { testator: null, willId: null };
    }
    
    function disconnectWallet() {
        userAddress = provider = signer = contract = null;
        connectButton.style.display = 'block'; 
        connectionInfo.style.display = 'none';
        hideAllSections();
        beneficiariesArray = [];
        selectedWill = { testator: null, willId: null };
        if(pubKeyDisplay) pubKeyDisplay.value = ''; 
        if(copyPubKeyBtn) copyPubKeyBtn.style.display = 'none';
        clearActiveTimers(); // Clear any running timers
        clearWillContentDisplay();
    }

    function clearActiveTimers() {
        activeTimers.forEach(timer => clearInterval(timer));
        activeTimers = [];
    }

    function hideAllSections() { 
        [mainMenu, myWillsSection, accessWillSection, keyUtilitySection].forEach(s => s.classList.remove('active')); 
        clearActiveTimers();
    }
    
    function showMainMenu() { 
        hideAllSections(); 
        mainMenu.classList.add('active'); 
        keyUtilitySection.classList.add('active'); 
        clearWillContentDisplay();
    }
    
    async function showMyWills() { 
        hideAllSections(); 
        myWillsSection.classList.add('active'); 
        await renderMyWills(); 
    }
    
    function showAccessWill() { 
        hideAllSections(); 
        accessWillSection.classList.add('active'); 
        // Clear previous state
        beneficiaryWillList.innerHTML = "Click the button above to search the blockchain...";
        selectedWillDetails.innerHTML = "Select a will from the list above to view details.";
        selectedWillDmsStatus.style.display = 'none';
        unlockWillBtn.disabled = true;
        getWillContentBtn.disabled = true;
        clearWillContentDisplay();
    }

    // --- Key Utility ---
    async function getEncryptionPublicKey() {
        if (!userAddress) return alert("Please connect your wallet first.");
        try {
            statusEl.textContent = "Requesting encryption key from MetaMask...";
            const publicKey = await window.ethereum.request({ 
                method: 'eth_getEncryptionPublicKey', 
                params: [userAddress] 
            });
            pubKeyDisplay.value = publicKey;
            copyPubKeyBtn.style.display = 'inline-block';
            statusEl.textContent = "Encryption key retrieved!";
        } catch (error) {
            alert(`Error: ${error.message}. Make sure you approve the request in MetaMask.`);
        } finally { 
            setTimeout(() => statusEl.textContent = "Connected", 2000);
        }
    }

    function copyPublicKeyToClipboard() {
        if (!pubKeyDisplay.value) return;
        navigator.clipboard.writeText(pubKeyDisplay.value).then(() => {
            alert("Encryption public key copied to clipboard! Share this with the testator.");
        }).catch(err => {
            pubKeyDisplay.select(); 
            document.execCommand('copy');
            alert("Encryption public key copied! (fallback method)");
        });
    }

    // --- Beneficiary Management ---
    function addBeneficiary() {
        const address = beneficiaryAddressInput.value.trim();
        const publicKey = beneficiaryPubKeyInput.value.trim();
        
        if (!ethers.utils.isAddress(address)) {
            return alert("Invalid Ethereum address format.");
        }
        
        if (!publicKey) {
            return alert("Encryption public key is required. The beneficiary must provide this.");
        }
        
        if (beneficiariesArray.find(b => b.address.toLowerCase() === address.toLowerCase())) {
            return alert("This beneficiary address has already been added.");
        }
        
        beneficiariesArray.push({
            address: address,
            publicKey: publicKey
        });
        
        updateBeneficiariesDisplay();
        beneficiaryAddressInput.value = '';
        beneficiaryPubKeyInput.value = '';
    }

    function updateBeneficiariesDisplay() {
        beneficiariesList.innerHTML = beneficiariesArray.map((ben, i) => 
            `<div class="beneficiary-item">
                <strong>Address:</strong> ${ben.address.substring(0, 10)}...<br>
                <strong>Enc Key:</strong> ${ben.publicKey.substring(0, 20)}...
                <div>
                <button onclick="window.removeBeneficiary(${i})">Remove</button>
                </div>
            </div>`
        ).join('');
    }
    
    window.removeBeneficiary = (index) => { 
        beneficiariesArray.splice(index, 1); 
        updateBeneficiariesDisplay(); 
    };
    
    // --- IPFS & Core Logic ---
    async function uploadToPinata(file, fileName) {
        const url = `https://api.pinata.cloud/pinning/pinFileToIPFS`;
        let data = new FormData();
        data.append('file', file, fileName);
        statusEl.textContent = `Uploading ${fileName} to IPFS...`;
        try {
            const response = await axios.post(url, data, { 
                headers: { 'Authorization': `Bearer ${pinataJwt}` } 
            });
            return response.data.IpfsHash;
        } catch (error) { 
            throw new Error("IPFS Upload Failed"); 
        }
    }

    // async function createWill() {
    //     const name = willNameInput.value.trim();
    //     const textContent = willContentInput.value.trim();
    //     const requiresCheckIn = enableDmsCheck.checked; // Get DMS setting
        
    //     if (!name || !textContent || beneficiariesArray.length === 0) {
    //         return alert("Name, text content, and at least one beneficiary with encryption key are required.");
    //     }

    //     try {
    //         createWillBtn.disabled = true;
    //         statusEl.textContent = "Preparing will for encryption...";
            
    //         // Prepare will manifest
    //         let willManifest = { 
    //             textContent, 
    //             media: [],
    //             createdAt: Date.now(),
    //             testator: userAddress
    //         };
            
    //         // Handle media file if present
    //         const mediaFile = mediaFileInput.files[0];
    //         if (mediaFile) {
    //             statusEl.textContent = `Uploading media: ${mediaFile.name}...`;
    //             const mediaHash = await uploadToPinata(mediaFile, mediaFile.name);
    //             willManifest.media.push({ 
    //                 fileName: mediaFile.name, 
    //                 mimeType: mediaFile.type, 
    //                 ipfsHash: mediaHash 
    //             });
    //         }

    //         // Encrypt the will package using hybrid encryption
    //         statusEl.textContent = "Encrypting will for beneficiaries...";
    //         const encryptedPackage = await encryptWillPackage(willManifest, beneficiariesArray);

    //         // Upload encrypted package to IPFS
    //         statusEl.textContent = "Uploading encrypted will to IPFS...";
    //         const finalIpfsHash = await uploadToPinata(
    //             new Blob([encryptedPackage]), 
    //             'encrypted_will.json'
    //         );
            
    //         // Create will on blockchain
    //         statusEl.textContent = "Creating will on blockchain...";
    //         const beneficiaryAddresses = beneficiariesArray.map(b => b.address);
            
    //         // --- UPDATED to include requiresCheckIn ---
    //         const tx = await contract.createWill(name, finalIpfsHash, beneficiaryAddresses, requiresCheckIn);
            
    //         statusEl.textContent = "Waiting for blockchain confirmation...";
    //         await tx.wait();

    //         alert("Will created and encrypted successfully!");
            
    //         // Clear form
    //         willNameInput.value = ''; 
    //         willContentInput.value = ''; 
    //         beneficiariesArray = [];
    //         mediaFileInput.value = ''; 
    //         selectedFileName.textContent = '';
    //         enableDmsCheck.checked = true;
    //         updateBeneficiariesDisplay(); 
            
    //         // Refresh will list
    //         await showMyWills();
            
    //     } catch (e) { 
    //         alert(`Error creating will: ${e.message}`); 
    //     } finally { 
    //         statusEl.textContent = 'Connected'; 
    //         createWillBtn.disabled = false; 
    //     }
    // }

    // new create will function to cater to the changes in other code: file encryption
    async function createWill() {
        const name = willNameInput.value.trim();
        const textContent = willContentInput.value.trim();
        const requiresCheckIn = enableDmsCheck.checked;
        
        if (!name || !textContent || beneficiariesArray.length === 0) {
            return alert("Name, text content, and at least one beneficiary with encryption key are required.");
        }

        try {
            createWillBtn.disabled = true;
            statusEl.textContent = "Preparing will...";
            
            // Prepare will manifest (WITHOUT encrypted media initially)
            let willManifest = { 
                textContent, 
                media: [],
                createdAt: Date.now(),
                testator: userAddress
            };
            
            // --- NEW: Media Encryption Logic ---
            const mediaFile = mediaFileInput.files[0];
            let encryptedMediaIpfsHash = null;
            let encryptedMediaKeys = {};

            if (mediaFile) {
                statusEl.textContent = `Encrypting media: ${mediaFile.name}...`;
                
                // Step 1: Generate a separate AES key for this media file
                const mediaAESKey = await generateAESKey();
                const mediaKeyHex = await exportAESKey(mediaAESKey);

                // Step 2: Read and encrypt the media file with AES
                const fileBuffer = await mediaFile.arrayBuffer();
                const encryptedMediaHex = await encryptBinaryWithAES(mediaAESKey, fileBuffer);
                
                // Step 3: Upload ENCRYPTED media to IPFS
                statusEl.textContent = `Uploading encrypted media...`;
                const encryptedMediaBytes = new Uint8Array(encryptedMediaHex.match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
                const encryptedMediaBlob = new Blob([encryptedMediaBytes]);
                encryptedMediaIpfsHash = await uploadToPinata(encryptedMediaBlob, `encrypted-${mediaFile.name}`);

                // Step 4: Encrypt the media AES key for each beneficiary (same as will content)
                statusEl.textContent = "Encrypting media keys for beneficiaries...";
                for (let i = 0; i < beneficiariesArray.length; i++) {
                    const encryptedKeyResult = await encryptWithPublicKey(
                        mediaKeyHex,
                        beneficiariesArray[i].publicKey
                    );
                    encryptedMediaKeys[beneficiariesArray[i].address.toLowerCase()] = encryptedKeyResult;
                }

                // Step 5: Add encrypted media info to manifest
                willManifest.media.push({ 
                    fileName: mediaFile.name, 
                    mimeType: mediaFile.type, 
                    encryptedMediaIpfsHash: encryptedMediaIpfsHash,
                    encryptedMediaKeys: encryptedMediaKeys
                });
            }

            // Encrypt the will package (will content + metadata) - NO CHANGES
            statusEl.textContent = "Encrypting will content...";
            const encryptedPackage = await encryptWillPackage(willManifest, beneficiariesArray);

            // Upload encrypted package to IPFS
            statusEl.textContent = "Uploading encrypted will package...";
            const finalIpfsHash = await uploadToPinata(
                new Blob([encryptedPackage]), 
                'encrypted_will_package.json'
            );
            
            // Create will on blockchain
            statusEl.textContent = "Creating will on blockchain...";
            const beneficiaryAddresses = beneficiariesArray.map(b => b.address);
            const tx = await contract.createWill(name, finalIpfsHash, beneficiaryAddresses, requiresCheckIn);
            
            statusEl.textContent = "Waiting for blockchain confirmation...";
            await tx.wait();

            alert("Will created and encrypted successfully!");
            
            // Clear form
            willNameInput.value = ''; 
            willContentInput.value = ''; 
            beneficiariesArray = [];
            mediaFileInput.value = ''; 
            selectedFileName.textContent = '';
            enableDmsCheck.checked = true;
            updateBeneficiariesDisplay(); 
            
            await showMyWills();
            
        } catch (e) { 
            console.error(e); 
            alert(`Error creating will: ${e.message}`); 
        } finally { 
            statusEl.textContent = 'Connected'; 
            createWillBtn.disabled = false; 
        }
    }
    
    async function getWillContent() {
        if (!selectedWill.testator || selectedWill.willId === null) {
            return alert("No will selected.");
        }
        
        try {
            willTextOutput.textContent = 'Fetching encrypted will from IPFS...'; 
            mediaList.innerHTML = '';
            
            // Get IPFS hash from blockchain
            const packageHash = await contract.getWillIpfsHash(selectedWill.testator, selectedWill.willId);
            const packageUrl = `https://gateway.pinata.cloud/ipfs/${packageHash}`;
            
            statusEl.textContent = "Downloading encrypted package...";
            const packageResponse = await axios.get(packageUrl);
            
            // CHECK: Verify current address has an encrypted key
            const encPkg = packageResponse.data;
            if (!encPkg.keys[userAddress.toLowerCase()]) {
                throw new Error("You are NOT a beneficiary of this will, or you're using a different MetaMask account than the one used to get the encryption public key.");
            }
            
            // Decrypt the will package (NO CHANGES)
            statusEl.textContent = "Decrypting will content (check MetaMask)...";
            const decryptedManifest = await decryptWillPackage(JSON.stringify(packageResponse.data));

            // Display decrypted text content
            willTextOutput.textContent = decryptedManifest.textContent;
            
            // Display buttons for media attachments (decrypt on demand)
            if (decryptedManifest.media && decryptedManifest.media.length > 0) {
                mediaList.innerHTML = '';
                decryptedManifest.media.forEach((file, mediaIndex) => {
                    const item = document.createElement('div'); 
                    item.className = 'media-item';
                    item.innerHTML = `
                        <h4>${file.fileName}</h4>
                        <p>${file.mimeType}</p>
                        <button id="decrypt-media-${mediaIndex}">Download & Decrypt</button>
                    `;
                    mediaList.appendChild(item);

                    // Add click handler to decrypt and download media
                    const decryptBtn = document.getElementById(`decrypt-media-${mediaIndex}`);
                    if (decryptBtn) {
                        decryptBtn.addEventListener('click', () => {
                            downloadAndDecryptMedia(
                                file.encryptedMediaIpfsHash, 
                                file.encryptedMediaKeys,
                                userAddress,
                                file.fileName,
                                file.mimeType
                            );
                        });
                    }
                });
            } else { 
                mediaList.innerHTML = "<p>No media attachments.</p>"; 
            }
            
            statusEl.textContent = "Will decrypted successfully!";
            setTimeout(() => statusEl.textContent = "Connected", 2000);
            
        } catch(e) { 
            console.error("Full error:", e); 
            willTextOutput.textContent = `Failed to decrypt will: ${e.message}`; 
            mediaList.innerHTML = '';
            statusEl.textContent = "Decryption failed";
        }
    }
    
    // async function getWillContent() {
    //     if (!selectedWill.testator || selectedWill.willId === null) {
    //         return alert("No will selected.");
    //     }
        
    //     try {
    //         willTextOutput.textContent = 'Fetching encrypted will from IPFS...'; 
    //         mediaList.innerHTML = '';
            
    //         // Get IPFS hash from blockchain
    //         const packageHash = await contract.getWillIpfsHash(selectedWill.testator, selectedWill.willId);
    //         const packageUrl = `https://gateway.pinata.cloud/ipfs/${packageHash}`;
            
    //         statusEl.textContent = "Downloading encrypted will...";
    //         const packageResponse = await axios.get(packageUrl);
            
    //         // CHECK: Verify current address has an encrypted key
    //         const encPkg = packageResponse.data;
    //         if (!encPkg.keys[userAddress.toLowerCase()]) {
    //             throw new Error("You are NOT a beneficiary of this will, or you're using a different MetaMask account than the one used to get the encryption public key.");
    //         }
            
    //         // Decrypt the will package
    //         statusEl.textContent = "Decrypting will (check MetaMask)...";
    //         const decryptedManifest = await decryptWillPackage(JSON.stringify(packageResponse.data));

    //         // Display decrypted content
    //         willTextOutput.textContent = decryptedManifest.textContent;
            
    //         // Display media attachments
    //         if (decryptedManifest.media && decryptedManifest.media.length > 0) {
    //             decryptedManifest.media.forEach(file => {
    //                 const item = document.createElement('div'); 
    //                 item.className = 'media-item';
    //                 item.innerHTML = `<h4>${file.fileName}</h4> <p>${file.mimeType}</p>`;
    //                 item.addEventListener('click', () => 
    //                     window.open(`https://gateway.pinata.cloud/ipfs/${file.ipfsHash}`, '_blank')
    //                 );
    //                 mediaList.appendChild(item);
    //             });
    //         } else { 
    //             mediaList.innerHTML = "<p>No media attachments.</p>"; 
    //         }
            
    //         statusEl.textContent = "Will decrypted successfully!";
    //         setTimeout(() => statusEl.textContent = "Connected", 2000);
            
    //     } catch(e) { 
    //         willTextOutput.textContent = `Failed to decrypt will: ${e.message}`; 
    //         statusEl.textContent = "Decryption failed";
    //     }
    // }
    
    // --- UPDATED with DMS Logic ---
    async function renderMyWills() {
        clearActiveTimers(); // Clear any existing timers
        myWillList.innerHTML = 'Loading your wills...';
        
        const willCount = await contract.getWillCount(userAddress);
        if (willCount.toNumber() === 0) { 
            myWillList.innerHTML = '<p>You have not created any wills yet.</p>'; 
            return; 
        }

        myWillList.innerHTML = '';
        for (let i = 0; i < willCount.toNumber(); i++) {
            try {
                // Returns: id, name, createdAt, beneficiaryCount, exists, callerHasUnlocked, requiresCheckIn, lastCheckInTime
                const info = await contract.getWillInfoForCaller(userAddress, i);
                const willInfo = {
                    id: info[0].toNumber(),
                    name: info[1],
                    createdAt: info[2].toNumber(),
                    beneficiaryCount: info[3].toNumber(),
                    exists: info[4],
                    requiresCheckIn: info[6],
                    lastCheckInTime: info[7].toNumber()
                };

                if (willInfo.exists) {
                    const item = document.createElement('div'); 
                    item.className = 'will-item';
                    const date = new Date(willInfo.createdAt * 1000).toLocaleDateString();
                    item.innerHTML = `
                        <h4>${willInfo.name} (ID: ${willInfo.id})</h4>
                        <p>Created: ${date}</p>
                        <p>Beneficiaries: ${willInfo.beneficiaryCount}</p>
                        <div class="dms-status" id="dms-status-${willInfo.id}"></div>
                        <button class="check-in-btn" id="check-in-btn-${willInfo.id}" style="display: none;">Check In Now</button>
                    `;
                    myWillList.appendChild(item);

                    // Add DMS status and button logic
                    const dmsStatusEl = document.getElementById(`dms-status-${willInfo.id}`);
                    const checkInBtn = document.getElementById(`check-in-btn-${willInfo.id}`);

                    if (willInfo.requiresCheckIn) {
                        checkInBtn.style.display = 'block';
                        checkInBtn.addEventListener('click', (e) => {
                            e.stopPropagation(); // Prevent will item click
                            checkIn(willInfo.id);
                        });
                        // Start a live timer - PASS willId as third parameter
                        updateTestatorDmsStatus(dmsStatusEl, willInfo.lastCheckInTime, willInfo.id);
                    } else {
                        dmsStatusEl.textContent = "Dead Man's Switch: Not Enabled";
                        dmsStatusEl.className = 'dms-status';
                    }
                }
            } catch(e) {
                // Silently fail for one will, but continue loading others
            }
        }
    }

    // funtion to download and decrypt media file
    async function downloadAndDecryptMedia(encryptedMediaIpfsHash, encryptedMediaKeysObj, beneficiaryAddress, originalFileName, mimeType) {
        console.log("here at 1042");
        if (!userAddress) return alert("Wallet not connected.");
        
        const myEncryptedMediaKey = encryptedMediaKeysObj[beneficiaryAddress.toLowerCase()];
        if (!myEncryptedMediaKey) {
            return alert("Error: Could not find the encrypted key for this media file.");
        }

        try {
            statusEl.textContent = "Decrypting media key (check MetaMask)...";
            
            // Step 1: Decrypt the media AES key using MetaMask (same as will content)
            const mediaKeyHex = await decryptWithPrivateKey(myEncryptedMediaKey, userAddress);
            const mediaAESKey = await importAESKey(mediaKeyHex);

            // Step 2: Download encrypted media from IPFS
            statusEl.textContent = `Downloading encrypted media (${originalFileName})...`;
            const encryptedMediaUrl = `https://gateway.pinata.cloud/ipfs/${encryptedMediaIpfsHash}`;
            
            const response = await axios.get(encryptedMediaUrl, { responseType: 'arraybuffer' });
            const encryptedBuffer = response.data;

            // Convert to hex for decryption
            const encryptedHex = Array.from(new Uint8Array(encryptedBuffer))
                .map(b => b.toString(16).padStart(2, '0')).join('');

            // Step 3: Decrypt the media file with AES (on-premises)
            statusEl.textContent = `Decrypting ${originalFileName}...`;
            console.log("Decrypting media with AES key...");
            const decryptedBuffer = await decryptBinaryWithAES(mediaAESKey, encryptedHex);

            // Step 4: Create blob and trigger download
            const blob = new Blob([decryptedBuffer], { type: mimeType });
            
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = url;
            a.download = originalFileName;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            a.remove();

            statusEl.textContent = "Media decrypted and download started!";

        } catch (error) {
            console.error(`Error decrypting media ${originalFileName}:`, error);
            alert(`Failed to decrypt or download media: ${error.message}`);
            statusEl.textContent = "Media decryption failed";
        } finally {
            setTimeout(() => {
                if (statusEl.textContent.startsWith("Media")) { 
                   statusEl.textContent = "Connected";
                }
            }, 3000);
        }
    }

    // --- NEW DMS Helper Function ---
    function updateTestatorDmsStatus(element, lastCheckInTime, willId) {
        const checkInDue = lastCheckInTime + dmsCheckInPeriod;
        const graceEnd = checkInDue + dmsGracePeriod;
        const checkInBtn = document.getElementById(`check-in-btn-${willId}`);

        const timer = setInterval(() => {
            const now = Math.floor(Date.now() / 1000);
            
            if (now < checkInDue) {
                // OK state
                const timeLeft = checkInDue - now;
                element.textContent = `STATUS: ACTIVE. Next check-in due in ${timeLeft}s`;
                element.className = 'dms-status ok';
                if (checkInBtn) checkInBtn.style.display = 'block';
            } else if (now < graceEnd) {
                // Warning state
                const timeLeft = graceEnd - now;
                element.textContent = `WARNING: GRACE PERIOD. Unlocks in ${timeLeft}s!`;
                element.className = 'dms-status warning';
                if (checkInBtn) checkInBtn.style.display = 'block';
            } else {
                // Expired state
                element.textContent = "STATUS: EXPIRED. Beneficiaries can now unlock.";
                element.className = 'dms-status expired';
                if (checkInBtn) checkInBtn.style.display = 'none'; // Hide button when expired
                clearInterval(timer);
            }
        }, 1000);
        
        activeTimers.push(timer); // Store timer to clear it later
    }

    // --- NEW Function to call contract ---
    async function checkIn(willId) {
        statusEl.textContent = `Checking in for will ${willId}...`;
        try {
            const tx = await contract.checkIn(willId);
            await tx.wait();
            alert("Check-in successful!");
            await renderMyWills(); // Refresh list to get new timer
        } catch (e) {
            alert(`Check-in failed: ${e.message}`);
        } finally {
            statusEl.textContent = 'Connected';
        }
    }
    
    async function findMyBeneficiaryWills() {
        beneficiaryWillList.innerHTML = 'Searching blockchain for wills...'; 
        let foundWills = [];
        try {
            const allTestators = await contract.getAllTestators();
            for (const testator of allTestators) {
                if (testator.toLowerCase() === userAddress.toLowerCase()) continue;
                const willCount = await contract.getWillCount(testator);
                for (let i = 0; i < willCount.toNumber(); i++) {
                    try {
                        const beneficiaries = await contract.getBeneficiaries(testator, i);
                        if (beneficiaries.some(b => b.toLowerCase() === userAddress.toLowerCase())) {
                            // Fetch info[5] which is callerHasUnlocked
                            const info = await contract.getWillInfoForCaller(testator, i);
                            foundWills.push({ 
                                testator, 
                                willId: i, 
                                name: info[1], // name
                                callerHasUnlocked: info[5] // callerHasUnlocked
                            });
                        }
                    } catch(e) {
                        // Silently ignore errors checking individual wills
                    }
                }
            }
            renderFoundWills(foundWills);
        } catch (e) { 
            beneficiaryWillList.innerHTML = 'Error searching blockchain.'; 
        }
    }
    
    function renderFoundWills(wills) {
        if (wills.length === 0) { 
            beneficiaryWillList.innerHTML = "<p>No wills found where you are a beneficiary.</p>"; 
            return; 
        }
        beneficiaryWillList.innerHTML = '';
        wills.forEach(will => {
            const item = document.createElement('div'); 
            item.className = 'will-item';
            item.innerHTML = `
                <h4>${will.name} (ID: ${will.willId})</h4>
                <p>From: ${will.testator.substring(0, 10)}...${will.testator.substring(38)}</p>
                <p>Status: ${will.callerHasUnlocked ? '🔓 Unlocked' : '🔒 Locked'}</p>
            `;
            item.addEventListener('click', () => {
                selectWillForAccess(will.testator, will.willId);
                document.querySelectorAll('#beneficiaryWillList .will-item').forEach(el => 
                    el.classList.remove('selected')
                );
                item.classList.add('selected');
            });
            beneficiaryWillList.appendChild(item);
        });
    }
    
    // --- UPDATED with DMS Logic ---
    async function selectWillForAccess(testator, willId) {
        selectedWill = { testator, willId };
        selectedWillDmsStatus.style.display = 'none'; // Hide until info is fetched
        
        try {
            // Returns: id, name, createdAt, benCount, exists, callerHasUnlocked, requiresCheckIn, lastCheckInTime
            const info = await contract.getWillInfoForCaller(testator, willId);
            
            const infoObj = {
                name: info[1],
                callerHasUnlocked: info[5],
                requiresCheckIn: info[6],
                lastCheckInTime: info[7].toNumber()
            };

            selectedWillDetails.innerHTML = `
                <h4>${infoObj.name} (ID: ${willId})</h4>
                <p>From: ${testator}</p>
                <p>Your Status: ${infoObj.callerHasUnlocked ? '🔓 Unlocked - You can decrypt the will' : '🔒 Locked - Unlock first to access'}</p>
            `;

            // Beneficiary DMS Status Logic
            let dmsUnlockable = false;
            selectedWillDmsStatus.style.display = 'block';

            if (infoObj.requiresCheckIn) {
                const now = Math.floor(Date.now() / 1000);
                const checkInDue = infoObj.lastCheckInTime + dmsCheckInPeriod;
                const graceEnd = checkInDue + dmsGracePeriod;

                if (now < checkInDue) {
                    selectedWillDmsStatus.textContent = `DMS Status: Locked (Testator is Active)`;
                    selectedWillDmsStatus.className = 'dms-status ok';
                } else if (now < graceEnd) {
                    selectedWillDmsStatus.textContent = `DMS Status: Locked (Testator in Grace Period)`;
                    selectedWillDmsStatus.className = 'dms-status warning';
                } else {
                    selectedWillDmsStatus.textContent = "DMS Status: Ready to Unlock (Testator Inactive)";
                    selectedWillDmsStatus.className = 'dms-status expired';
                    dmsUnlockable = true;
                }
            } else {
                selectedWillDmsStatus.textContent = "DMS Status: Not Enabled";
                selectedWillDmsStatus.className = 'dms-status';
                dmsUnlockable = true; // If DMS is not on, it's always "unlockable"
            }
            
            // Update button states
            unlockWillBtn.disabled = infoObj.callerHasUnlocked || !dmsUnlockable;
            getWillContentBtn.disabled = !infoObj.callerHasUnlocked;

        } catch(e) { 
            selectedWillDetails.innerHTML = "Error fetching will details."; 
        }
    }
    
    async function unlockSelectedWill() {
        if (!selectedWill.testator) return alert("No will selected.");
        try {
            statusEl.textContent = "Unlocking will on blockchain...";
            const tx = await contract.unlockWill(selectedWill.testator, selectedWill.willId); 
            await tx.wait(); 
            alert("Will unlocked! You can now decrypt and view the content.");
            // Refresh state
            await selectWillForAccess(selectedWill.testator, selectedWill.willId); 
            await findMyBeneficiaryWills();
            statusEl.textContent = "Connected";
        } catch(e) { 
            alert(`Failed to unlock will. The contract may be preventing it. Error: ${e.message}`); 
            statusEl.textContent = "Connected";
        }
    }

    // --- EVENT LISTENERS ---
    connectButton.addEventListener('click', connectWallet);
    logoutButton.addEventListener('click', disconnectWallet);
    showMyWillsBtn.addEventListener('click', showMyWills);
    showAccessWillBtn.addEventListener('click', showAccessWill);
    createWillBtn.addEventListener('click', createWill);
    findMyBeneficiaryWillsBtn.addEventListener('click', findMyBeneficiaryWills);
    unlockWillBtn.addEventListener('click', unlockSelectedWill);
    getWillContentBtn.addEventListener('click', getWillContent);
    addBeneficiaryBtn.addEventListener('click', addBeneficiary);
    getPubKeyBtn.addEventListener('click', getEncryptionPublicKey);
    copyPubKeyBtn.addEventListener('click', copyPublicKeyToClipboard);
    mediaFileInput.addEventListener('change', () => {
        selectedFileName.textContent = mediaFileInput.files.length > 0 ? 
            `Selected: ${mediaFileInput.files[0].name}` : '';
    });
});