import { timelockEncrypt, timelockDecrypt } from 'tlock-js';
import { HttpCachingChain, HttpChainClient } from 'drand-client';
import { ethers } from 'ethers';

let provider, signer, contract, userAddress;
let drandClient; // Store the drand client globally

// ========== CONFIGURATION ==========

// --- CONTRACT ---
const CONTRACT_ADDRESS = "0xB99c21714531bBc80C9C3BC2A8F9F14427E2B61A";

// --- NETWORK ---
const SEPOLIA_CHAIN_ID = 11155111;
const SEPOLIA_RPC_URL = 'https://eth-sepolia.g.alchemy.com/v2/8X31Z_Z3q7PKMzyXpg7om';
const NETWORK_NAME = 'Sepolia Testnet';

// --- IPFS (PINATA) ---
const PINATA_JWT = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySW5mb3JtYXRpb24iOnsiaWQiOiI0MDMyM2IyMi1iOTg1LTRmZmItYjFmOS1kOTE4YThiZmEwNDEiLCJlbWFpbCI6InN3YXJuYTYyMDFAZ21haWwuY29tIiwiZW1haWxfdmVyaWZpZWQiOnRydWUsInBpbl9wb2xpY3kiOnsicmVnaW9ucyI6W3siZGVzaXJlZFJlcGxpY2F0aW9uQ291bnQiOjEsImlkIjoiRlJBMSJ9LHsiZGVzaXJlZFJlcGxpY2F0aW9uQ291bnQiOjEsImlkIjoiTllDMSJ9XSwidmVyc2lvbiI6MX0sIm1mYV9lbmFibGVkIjpmYWxzZSwic3RhdHVzIjoiQUNUSVZFIn0sImF1dGhlbnRpY2F0aW9uVHlwZSI6InNjb3BlZEtleSIsInNjb3BlZEtleUtleSI6ImUyZjE4ZTYwOTI4ODQ1MDYxMDc0Iiwic2NvcGVkS2V5U2VjcmV0IjoiMWYxZDlmOGY1YzJlODIzYjQ1ZjZmYTMzMWY5MTI3ZjYxMmUzYWMzMTg4OTJlNzc2MTQ3MTJmMDRjYTMwNjY0YSIsImV4cCI6MTc5MjU3MzE3OX0.mOBKCJZbaHSkPs5flhD-nYA0W7zsEOYB70uTSW2An3M"
const IPFS_GATEWAY = 'https://gateway.pinata.cloud/ipfs/';

// --- DRAND ---
// Using quicknet (unchained, 3s period) - REQUIRED for timelock encryption
// Quicknet is the recommended network for timelock encryption as it's unchained
const DRAND_CHAIN_HASH = '52db9ba70e0cc0f6eaf7803dd07447a1f5477735fd3f661792ba94600c84e971';
const DRAND_BASE_URL = 'https://api.drand.sh';

// --- CONTRACT ABI ---
const CONTRACT_ABI = [
    "function createPublicWill(string memory _description, string memory _ipfsHash, bytes memory _timeLockedKey, uint256 _unlockRound) public returns (uint256)",
    "function editUnlockTime(uint256 _willId, uint256 _newUnlockRound, bytes memory _newTimeLockedKey, string memory _newIpfsHash) public",
    "function subscribeToWill(uint256 _willId) public",
    "function getPublicWill(uint256 _willId) public view returns (address testator, string memory description, string memory ipfsHash, bytes memory timeLockedKey, uint256 unlockRound, bool isActive)",
    "function getTotalWills() public view returns (uint256)",
    "function getWillsByTestator(address _testator) public view returns (uint256[] memory)",
    "function isSubscribed(uint256 _willId, address _user) public view returns (bool)",
    "function getSubscriberCount(uint256 _willId) public view returns (uint256)"
];

// ========== INITIALIZE DRAND CLIENT ==========
async function initializeDrandClient() {
    try {
        console.log('🔧 Initializing drand client...');
        
        // Create chain without verification params - let the client fetch chain info automatically
        // This prevents "chain info did not match verification params" errors
        const chain = new HttpCachingChain(
            `${DRAND_BASE_URL}/${DRAND_CHAIN_HASH}`,
            {
                disableBeaconVerification: false,
                noCache: false
            }
        );
        
        drandClient = new HttpChainClient(chain, {
            disableBeaconVerification: false,
            noCache: false
        });
        
        console.log('Drand client initialized successfully');
        
        // TEST: Try encrypting a simple test message to see what gets returned
        try {
            console.log('🧪 Running encryption test...');
            const testMessage = 'Hello World Test';
            const testBytes = new TextEncoder().encode(testMessage);
            const testRound = await getCurrentRound() + 10; // 30 seconds in the future
            console.log('   Test round:', testRound);
            console.log('   Test message bytes:', testBytes);
            
            const testEncrypted = await timelockEncrypt(testRound, testBytes, drandClient);
            
            console.log('   Test encrypted result type:', typeof testEncrypted);
            console.log('   Test encrypted is string?', typeof testEncrypted === 'string');
            console.log('   Test encrypted is ArrayBuffer?', testEncrypted instanceof ArrayBuffer);
            console.log('   Test encrypted is Uint8Array?', testEncrypted instanceof Uint8Array);
            
            if (typeof testEncrypted === 'string') {
                console.log('   Test encrypted length (string):', testEncrypted.length);
                console.log('   Test encrypted first 50 chars:', testEncrypted.substring(0, 50));
            } else if (testEncrypted instanceof ArrayBuffer || testEncrypted instanceof Uint8Array) {
                const bytes = testEncrypted instanceof ArrayBuffer ? new Uint8Array(testEncrypted) : testEncrypted;
                console.log('   Test encrypted length (bytes):', bytes.length);
                console.log('   Test encrypted first 10 bytes:', Array.from(bytes.slice(0, 10)));
            }
            
            console.log('Encryption test completed successfully');
        } catch (testError) {
            console.error('Encryption test failed:', testError);
            console.error('   Error stack:', testError.stack);
        }
        
        return drandClient;
    } catch (error) {
        console.error('Failed to initialize drand client:', error);
        throw error;
    }
}

// ========== NETWORK VERIFICATION ==========
async function checkNetwork() {
    try {
        const network = await provider.getNetwork();
        if (network.chainId !== SEPOLIA_CHAIN_ID) {
            alert(`Wrong Network! Please switch to ${NETWORK_NAME} in MetaMask.`);
            throw new Error('Wrong network');
        }
        console.log(`Connected to ${NETWORK_NAME}`);
    } catch (error) {
        console.error('Network check failed:', error);
        throw error;
    }
}

// ========== WALLET CONNECTION & CONTRACT LOADING ==========
document.getElementById('connectBtn').addEventListener('click', async () => {
    try {
        if (typeof window.ethereum === 'undefined') {
            alert('Please install MetaMask!');
            return;
        }

        // Initialize drand client first
        await initializeDrandClient();

        // Request accounts
        await window.ethereum.request({
            method: 'eth_requestAccounts'
        });
        provider = new ethers.providers.Web3Provider(window.ethereum);
        signer = provider.getSigner();
        userAddress = await signer.getAddress();

        // Check if on correct network
        await checkNetwork();

        document.getElementById('walletAddress').textContent = userAddress;
        document.getElementById('walletInfo').classList.remove('hidden');
        document.getElementById('disconnectBtn').classList.remove('hidden');
        showMessage('Connected to ' + NETWORK_NAME, 'success');

        // --- Auto-load contract ---
        if (!ethers.utils.isAddress(CONTRACT_ADDRESS) || CONTRACT_ADDRESS === "PASTE_YOUR_DEPLOYED_CONTRACT_ADDRESS_HERE") {
            alert('Developer: Please set a valid CONTRACT_ADDRESS in app-subscriber.js');
            return;
        }
        
        // Check if contract exists and matches ABI
        try {
            const code = await provider.getCode(CONTRACT_ADDRESS);
            if (code === '0x') {
                alert('No contract found at this address. Please deploy the updated DigitalWillSubscriber.sol contract first and update CONTRACT_ADDRESS.');
                return;
            }
        } catch (error) {
            console.error('Error checking contract:', error);
        }
        
        contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
        
        // Test contract compatibility by checking if getPublicWill returns correct number of values
        try {
            const totalWills = await contract.getTotalWills();
            if (totalWills.toNumber() > 0) {
                // Test if a will returns the expected structure (6 values without DMS)
                const testWill = await contract.getPublicWill(0);
                // New contract returns 6 values: testator, description, ipfsHash, timeLockedKey, unlockRound, isActive
                // Old contract returns 9 values (includes lastCheckIn, dmsInterval, dmsExpired)
                if (testWill.length !== 6) {
                    throw new Error('Wrong contract version');
                }
            }
        } catch (error) {
            alert('WRONG CONTRACT VERSION!\n\nYou are using the OLD contract. You MUST:\n\n1. Deploy the NEW DigitalWillSubscriber.sol contract\n2. Copy the new contract address\n3. Update CONTRACT_ADDRESS in app-subscriber.js (line 13)\n\nThe contract structure changed (removed DMS), so the old contract WILL NOT WORK.');
            console.error('Contract compatibility test failed:', error);
            showMessage('Please deploy the new contract and update CONTRACT_ADDRESS', 'error');
            return;
        }

        document.getElementById('createSection').classList.remove('hidden');
        document.getElementById('myWillsSection').classList.remove('hidden');
        document.getElementById('subscribedWillsSection').classList.remove('hidden');
        document.getElementById('browseSection').classList.remove('hidden');
        document.getElementById('decryptSection').classList.remove('hidden');
        
        // Set initial message in decrypt section
        document.getElementById('decryptInfo').innerHTML = 
        // `
        //     <h3>Welcome to Will Decryption</h3>
        //     <p style="margin: 10px 0;">You can decrypt wills in two ways:</p>
        //     <ol style="text-align: left; margin: 10px 0; padding-left: 20px;">
        //         <li><strong>From Lists:</strong> Click "Try Decrypt" or "DECRYPT NOW" buttons on wills in "My Created Wills" or "Browse Public Wills" sections</li>
        //         <li><strong>Manual Entry:</strong> Enter a specific Will ID in the field above and click "Check & Decrypt"</li>
        //     </ol>
        //     <p style="margin: 10px 0;"><strong>Important: Subscription Required</strong></p>
        //     <p style="margin: 10px 0; opacity: 0.9;">To decrypt a will, you must first subscribe to it. Subscription is recorded on the blockchain.</p>
        //     <p style="margin: 10px 0;">A will can only be decrypted when:</p>
        //     <ul style="text-align: left; margin: 10px 0; padding-left: 20px;">
        //         <li>You are subscribed to the will (blockchain verified)</li>
        //         <li>The unlock time/round has been reached</li>
        //     </ul>
        // `;
        
        showMessage('Contract loaded! You can now create and browse wills.', 'success');

        // Set default unlock time to 2 minutes from now (for testing)
        const futureTime = new Date();
        futureTime.setMinutes(futureTime.getMinutes() + 2);
        document.getElementById('unlockDateTime').value = futureTime.toISOString().slice(0, 16);

        // Load wills
        loadMyWills();
        loadSubscribedWills();
        loadAllWills();

        console.log('Contract loaded at:', CONTRACT_ADDRESS);
    } catch (error) {
        console.error(error);
        showMessage('Failed to connect wallet: ' + error.message, 'error');
    }
});

// ========== DISCONNECT WALLET ==========
document.getElementById('disconnectBtn').addEventListener('click', () => {
    try {
        // Clear all variables
        provider = null;
        signer = null;
        contract = null;
        userAddress = null;
        drandClient = null;

        // Hide all sections
        document.getElementById('walletInfo').classList.add('hidden');
        document.getElementById('createSection').classList.add('hidden');
        document.getElementById('myWillsSection').classList.add('hidden');
        document.getElementById('subscribedWillsSection').classList.add('hidden');
        document.getElementById('browseSection').classList.add('hidden');
        document.getElementById('decryptSection').classList.add('hidden');
        document.getElementById('disconnectBtn').classList.add('hidden');

        // Clear lists
        document.getElementById('myWillsList').innerHTML = '';
        document.getElementById('subscribedWillsList').innerHTML = '';
        document.getElementById('browseList').innerHTML = '';
        document.getElementById('decryptedContent').innerHTML = '';
        document.getElementById('decryptInfo').innerHTML = '';

        // Clear form
        document.getElementById('willDescription').value = '';
        document.getElementById('willContent').value = '';
        document.getElementById('mediaFile').value = '';
        document.getElementById('unlockDateTime').value = '';
        document.getElementById('manualWillId').value = '';

        showMessage('Wallet disconnected successfully', 'success');
        console.log('🔌 Wallet disconnected');
    } catch (error) {
        console.error('Error disconnecting:', error);
        showMessage('Error disconnecting: ' + error.message, 'error');
    }
});

// Handle network changes
if (window.ethereum) {
    window.ethereum.on('chainChanged', () => {
        window.location.reload();
    });
    window.ethereum.on('accountsChanged', () => {
        window.location.reload();
    });
}

// ========== DRAND HELPER FUNCTIONS ==========

async function dateToRound(targetDate) {
    try {
        // Get chain info directly from drand (no proxy needed for GET requests usually)
        const response = await fetch(`${DRAND_BASE_URL}/${DRAND_CHAIN_HASH}/info`);
        if (!response.ok) {
            throw new Error(`Failed to fetch drand info: ${response.status}`);
        }
        const chainInfo = await response.json();

        const genesisTime = chainInfo.genesis_time * 1000; // Convert to ms
        const period = chainInfo.period * 1000; // Period in ms
        const targetTime = targetDate.getTime();

        if (targetTime < genesisTime) {
            throw new Error('Target date is before drand genesis time');
        }

        const round = Math.ceil((targetTime - genesisTime) / period);
        console.log(`Date ${targetDate.toISOString()} → Round ${round}`);
        console.log(`   Genesis: ${new Date(genesisTime).toISOString()}, Period: ${period}ms`);
        return round;
    } catch (error) {
        console.error('Error converting date to round:', error);
        throw new Error(`Failed to calculate drand round: ${error.message}`);
    }
}

async function getCurrentRound() {
    try {
        const response = await fetch(`${DRAND_BASE_URL}/${DRAND_CHAIN_HASH}/public/latest`);
        if (!response.ok) {
            throw new Error(`Failed to fetch latest round: ${response.status}`);
        }
        const data = await response.json();
        return data.round;
    } catch (error) {
        console.error('Error getting current round:', error);
        throw error;
    }
}

async function roundToDate(round) {
    try {
        const response = await fetch(`${DRAND_BASE_URL}/${DRAND_CHAIN_HASH}/info`);
        if (!response.ok) {
            return new Date(); // Fallback
        }
        const chainInfo = await response.json();
        const genesisTime = chainInfo.genesis_time * 1000;
        const period = chainInfo.period * 1000;
        const timestamp = genesisTime + (round * period);
        return new Date(timestamp);
    } catch (error) {
        console.error('Error converting round to date:', error);
        return new Date();
    }
}

// ========== TIME-LOCK ENCRYPTION (FIXED VERSION) ==========
// KEY CHANGE: We now encrypt the entire will content directly with tlock-js
// instead of manually doing AES encryption + time-locking the key

async function timeLockContent(content, unlockRound, contentType = 'text') {
    try {
        console.log('Time-locking content for round:', unlockRound);
        console.log('   Content type:', contentType);
        console.log('   Content is Uint8Array?', content instanceof Uint8Array);
        console.log('   Content is string?', typeof content === 'string');
        
        let contentBytes;
        
        // Check if content is already Uint8Array (e.g., from decryptWithCreatorKey)
        if (content instanceof Uint8Array) {
            contentBytes = content;
            console.log('   Content is already Uint8Array, length:', contentBytes.length, 'bytes');
        } else if (typeof content === 'string') {
            // Text content as string
            console.log('   Content is string, length:', content.length, 'characters');
            console.log('   First 50 chars:', content.substring(0, 50));
            const encoder = new TextEncoder();
            contentBytes = encoder.encode(content);
        } else {
            throw new Error('Content must be either string or Uint8Array');
        }
        
        console.log('   Content bytes length:', contentBytes.length);
        
        // Call timelockEncrypt - it may return string (armored) or ArrayBuffer
        const encrypted = await timelockEncrypt(
            unlockRound,
            contentBytes,
            drandClient
        );
        
        console.log('timelockEncrypt completed');
        console.log('   Return type:', typeof encrypted);
        console.log('   Is string?', typeof encrypted === 'string');
        console.log('   Is ArrayBuffer?', encrypted instanceof ArrayBuffer);
        console.log('   Is Uint8Array?', encrypted instanceof Uint8Array);
        
        // Handle different return types
        let result;
        if (typeof encrypted === 'string') {
            // Already a string (likely armored format)
            console.log('   Encrypted is string, length:', encrypted.length);
            console.log('   First 100 chars:', encrypted.substring(0, 100));
            result = encrypted;
        } else if (encrypted instanceof ArrayBuffer || encrypted instanceof Uint8Array) {
            // Binary data, convert to base64
            const bytes = encrypted instanceof ArrayBuffer ? new Uint8Array(encrypted) : encrypted;
            console.log('   Encrypted is binary, bytes:', bytes.length);
            result = arrayBufferToBase64(bytes);
            console.log('   Converted to base64, length:', result.length);
        } else {
            console.error('   Unknown encrypted type!', encrypted);
            throw new Error('timelockEncrypt returned unexpected type');
        }
        
        if (!result || result.length === 0) {
            throw new Error('Encryption resulted in empty string');
        }
        
        console.log('Content time-locked successfully, final length:', result.length);
        return result;
    } catch (error) {
        console.error('Error time-locking content:', error);
        console.error('   Error stack:', error.stack);
        throw new Error(`Time-lock failed: ${error.message}`);
    }
}

async function timeLockDecryptContent(encryptedData) {
    try {
        console.log('🔓 Decrypting time-locked content...');
        console.log('   Input type:', typeof encryptedData);
        console.log('   Input length:', encryptedData.length);
        console.log('   First 100 chars:', encryptedData.substring(0, 100));
        
        // timelockDecrypt expects a string (base64 or armored)
        // Pass the data directly as a string
        const decrypted = await timelockDecrypt(
            encryptedData,
            drandClient
        );
        
        console.log('timelockDecrypt completed');
        console.log('   Return type:', typeof decrypted);
        console.log('   Is ArrayBuffer?', decrypted instanceof ArrayBuffer);
        console.log('   Is Uint8Array?', decrypted instanceof Uint8Array);
        
        // Return the raw decrypted data (ArrayBuffer or Uint8Array)
        // The caller will decide how to interpret it (text vs binary)
        if (decrypted instanceof ArrayBuffer) {
            return new Uint8Array(decrypted);
        } else if (decrypted instanceof Uint8Array) {
            return decrypted;
        } else if (typeof decrypted === 'string') {
            // If for some reason it returns a string, convert to bytes
            const encoder = new TextEncoder();
            return encoder.encode(decrypted);
        } else {
            throw new Error('timelockDecrypt returned unexpected type');
        }
    } catch (error) {
        console.error('Error decrypting time-locked content:', error);
        console.error('   Error stack:', error.stack);
        throw new Error(`Time-lock decryption failed: ${error.message}`);
    }
}

// ========== CREATOR ENCRYPTION FUNCTIONS ==========
// These functions allow the creator to encrypt/decrypt content using their wallet signature
// This is separate from time-lock encryption and allows re-encryption when updating times

async function encryptWithCreatorKey(content, contentType = 'text') {
    try {
        console.log('Encrypting content with creator key...');
        
        // Get a signature from the user's wallet to use as encryption key
        const message = "Sign this message to encrypt your will content. This signature is used as your encryption key.";
        const signature = await signer.signMessage(message);
        
        // Use the signature as encryption key (first 32 bytes for AES-256)
        const keyMaterial = ethers.utils.arrayify(signature).slice(0, 32);
        
        // Import key for AES-GCM encryption
        const cryptoKey = await crypto.subtle.importKey(
            'raw',
            keyMaterial,
            { name: 'AES-GCM', length: 256 },
            false,
            ['encrypt']
        );
        
        // Generate random IV
        const iv = crypto.getRandomValues(new Uint8Array(12));
        
        // Convert content to bytes if needed
        let contentBytes;
        if (contentType === 'text' && typeof content === 'string') {
            contentBytes = new TextEncoder().encode(content);
        } else {
            contentBytes = content;
        }
        
        // Encrypt
        const encryptedData = await crypto.subtle.encrypt(
            { name: 'AES-GCM', iv: iv },
            cryptoKey,
            contentBytes
        );
        
        // Combine IV + encrypted data
        const combined = new Uint8Array(iv.length + encryptedData.byteLength);
        combined.set(iv, 0);
        combined.set(new Uint8Array(encryptedData), iv.length);
        
        console.log('Content encrypted with creator key');
        return arrayBufferToBase64(combined);
    } catch (error) {
        console.error('Error encrypting with creator key:', error);
        throw new Error(`Creator encryption failed: ${error.message}`);
    }
}

async function decryptWithCreatorKey(encryptedBase64) {
    try {
        console.log('🔓 Decrypting content with creator key...');
        
        // Get the same signature from user's wallet
        const message = "Sign this message to encrypt your will content. This signature is used as your encryption key.";
        const signature = await signer.signMessage(message);
        
        // Use the signature as decryption key
        const keyMaterial = ethers.utils.arrayify(signature).slice(0, 32);
        
        // Import key for AES-GCM decryption
        const cryptoKey = await crypto.subtle.importKey(
            'raw',
            keyMaterial,
            { name: 'AES-GCM', length: 256 },
            false,
            ['decrypt']
        );
        
        // Decode base64
        const combined = base64ToArrayBuffer(encryptedBase64);
        
        // Extract IV and encrypted data
        const iv = combined.slice(0, 12);
        const encryptedData = combined.slice(12);
        
        // Decrypt
        const decryptedData = await crypto.subtle.decrypt(
            { name: 'AES-GCM', iv: iv },
            cryptoKey,
            encryptedData
        );
        
        console.log('Content decrypted with creator key');
        return new Uint8Array(decryptedData);
    } catch (error) {
        console.error('Error decrypting with creator key:', error);
        throw new Error(`Creator decryption failed: ${error.message}`);
    }
}

// ========== HELPER FUNCTIONS ==========

function arrayBufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

function base64ToArrayBuffer(base64) {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
}

// Read file as Uint8Array
async function readFileAsBytes(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const arrayBuffer = e.target.result;
            const bytes = new Uint8Array(arrayBuffer);
            resolve(bytes);
        };
        reader.onerror = reject;
        reader.readAsArrayBuffer(file);
    });
}

// Get file MIME type
function getFileMimeType(file) {
    return file.type || 'application/octet-stream';
}

// ========== IPFS (PINATA) FUNCTIONS ==========

async function uploadToIPFS(content) {
    try {
        console.log('Uploading to IPFS...');
        const blob = new Blob([content], {
            type: 'text/plain'
        });
        const formData = new FormData();
        formData.append('file', blob);

        const response = await fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${PINATA_JWT}`
            },
            body: formData
        });

        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(`IPFS upload failed: ${response.status} - ${errorData}`);
        }

        const data = await response.json();
        console.log('Uploaded to IPFS:', data.IpfsHash);
        return data.IpfsHash;
    } catch (error) {
        console.error('Error uploading to IPFS:', error);
        throw new Error(`IPFS upload failed: ${error.message}`);
    }
}

async function fetchFromIPFS(ipfsHash) {
    try {
        console.log('📥 Fetching from IPFS:', ipfsHash);
        const url = `${IPFS_GATEWAY}${ipfsHash}`;
        console.log('   Full URL:', url);
        
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`IPFS fetch failed: ${response.status} ${response.statusText}`);
        }
        
        const content = await response.text();
        console.log('Fetched from IPFS');
        console.log('   Content length:', content.length, 'characters');
        console.log('   First 100 chars:', content.substring(0, 100));
        
        if (!content || content.length === 0) {
            throw new Error('IPFS returned empty content');
        }
        
        return content;
    } catch (error) {
        console.error('Error fetching from IPFS:', error);
        throw new Error(`IPFS fetch failed: ${error.message}`);
    }
}

// ========== CREATE WILL (FIXED VERSION) ==========

document.getElementById('createWillBtn').addEventListener('click', async () => {
    try {
        showLoading(true);
        const description = document.getElementById('willDescription').value.trim();
        const textContent = document.getElementById('willContent').value.trim();
        const unlockDateTime = document.getElementById('unlockDateTime').value;

        // Validate basic fields
        if (!description || !unlockDateTime || !textContent) {
            alert('Please fill in description, will content, and unlock date/time');
            showLoading(false);
            return;
        }

        // Check if media file is uploaded
        const fileInput = document.getElementById('mediaFile');
        const hasMedia = fileInput.files.length > 0;
        
        let contentToEncrypt;
        let mimeType = 'text/plain';
        let fullDescription = description;
        let contentType = 'text'; // default
        
        if (hasMedia) {
            // Media file uploaded - combine text and media
            const file = fileInput.files[0];
            
            console.log('📁 Selected file:', file.name, 'Size:', file.size, 'bytes');
            mimeType = getFileMimeType(file);
            console.log('   MIME type:', mimeType);
            
            // Read file as bytes
            const mediaBytes = await readFileAsBytes(file);
            console.log('   File read as bytes, length:', mediaBytes.length);
            
            // Combine text content and media bytes
            // Format: [text content]\n[MEDIA_SEPARATOR]\n[media bytes]
            const textEncoder = new TextEncoder();
            const textBytes = textEncoder.encode(textContent + '\n[MEDIA_SEPARATOR]\n');
            const combinedArray = new Uint8Array(textBytes.length + mediaBytes.length);
            combinedArray.set(textBytes, 0);
            combinedArray.set(new Uint8Array(mediaBytes), textBytes.length);
            contentToEncrypt = combinedArray;
            
            // Determine content type based on file
            if (mimeType.startsWith('image/')) {
                contentType = 'image';
                fullDescription = `IMAGE:${mimeType}:${file.name}:${description}`;
            } else if (mimeType.startsWith('video/')) {
                contentType = 'video';
                fullDescription = `VIDEO:${mimeType}:${file.name}:${description}`;
            }
        } else {
            // Text only
            contentToEncrypt = textContent;
            fullDescription = `TEXT:${description}`;
        }

        const unlockDate = new Date(unlockDateTime);
        if (unlockDate <= new Date()) {
            alert('Unlock date must be in the future');
            showLoading(false);
            return;
        }

        // Convert date to drand round
        const unlockRound = await dateToRound(unlockDate);
        console.log('Unlock round calculated:', unlockRound);

        // Step 1: Time-lock encrypt the content
        console.log('Time-locking content...');
        const timeLockedContent = await timeLockContent(contentToEncrypt, unlockRound, contentType);
        console.log('Content time-locked');

        // Step 2: Also encrypt with creator's key (for future re-encryption when updating time)
        console.log('Encrypting with creator key for future updates...');
        const creatorEncryptedContent = await encryptWithCreatorKey(contentToEncrypt, contentType);
        console.log('Content encrypted with creator key');

        // Step 3: Upload time-locked content to IPFS
        console.log('Uploading time-locked content to IPFS...');
        const ipfsHash = await uploadToIPFS(timeLockedContent);
        console.log('Time-locked content uploaded to IPFS:', ipfsHash);

        // Step 4: Upload creator-encrypted content to IPFS
        console.log('Uploading creator-encrypted content to IPFS...');
        const creatorIpfsHash = await uploadToIPFS(creatorEncryptedContent);
        console.log('Creator-encrypted content uploaded to IPFS:', creatorIpfsHash);

        // Step 5: Submit to smart contract
        console.log('Creating secret on blockchain...');

        // Store creator's IPFS hash in timeLockedKey field (as bytes)
        const creatorIpfsBytes = ethers.utils.toUtf8Bytes(creatorIpfsHash);

        const tx = await contract.createPublicWill(
            fullDescription,
            ipfsHash,
            creatorIpfsBytes,
            unlockRound
        );

        showMessage('Transaction sent to Sepolia... Please wait for confirmation.', 'info');
        const receipt = await tx.wait();

        showMessage('secret created successfully!', 'success');
        console.log('Transaction receipt:', receipt);

        // Clear form
        document.getElementById('willDescription').value = '';
        document.getElementById('willContent').value = '';
        document.getElementById('mediaFile').value = '';

        // Reload wills after a delay
        setTimeout(() => {
            loadMyWills();
            loadSubscribedWills();
            loadAllWills();
        }, 3000);

        showLoading(false);
    } catch (error) {
        console.error('Error creating secret:', error);
        showMessage('Failed to create secret: ' + error.message, 'error');
        showLoading(false);
    }
});

// ========== LOAD MY WILLS ==========

async function loadMyWills() {
    try {
        if (!contract || !userAddress) return;

        // --- FIX: Force-refresh by creating a new, cache-less provider ---
        // This bypasses any caching from MetaMask or the RPC node.
        console.log('Forcing data refresh for [My Secrets] from RPC...');
        const readProvider = new ethers.providers.JsonRpcProvider(SEPOLIA_RPC_URL);
        const readContract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, readProvider);
        // --- End of Fix ---

        const willIds = await readContract.getWillsByTestator(userAddress); // Use readContract
        const willsList = document.getElementById('myWillsList');
        willsList.innerHTML = '';

        if (willIds.length === 0) {
            willsList.innerHTML = '<p>No secrets created yet.</p>';
            return;
        }

        for (const willId of willIds) {
            const will = await readContract.getPublicWill(willId); // Use readContract
            const subscriberCount = await readContract.getSubscriberCount(willId); // Use readContract
            const unlockDate = await roundToDate(will.unlockRound.toNumber());
            const currentRound = await getCurrentRound();
            const roundsPassed = currentRound >= will.unlockRound.toNumber();
            const isSubscribed = await readContract.isSubscribed(willId, userAddress); // Use readContract

            // Parse description to show only user's part
            let displayDescription = will.description;
            if (will.description.startsWith('IMAGE:')) {
                const parts = will.description.split(':');
                displayDescription = parts.slice(3).join(':') || 'Image Will';
            } else if (will.description.startsWith('VIDEO:')) {
                const parts = will.description.split(':');
                displayDescription = parts.slice(3).join(':') || 'Video Will';
            } else if (will.description.startsWith('TEXT:')) {
                displayDescription = will.description.substring(5);
            }

            const willCard = document.createElement('div');
            willCard.className = 'will-card';
            willCard.innerHTML = `
                <h3>📄 ${displayDescription}</h3>
                <p><strong>Will ID:</strong> ${willId.toString()}</p>
                <p><strong>Status:</strong> ${will.isActive ? '<span class="badge badge-subscribed">Active</span>' : 'Inactive'}</p>
                <p><strong>Unlock Date:</strong> ${unlockDate.toLocaleString()}</p>
                <p><strong>Time Lock:</strong> ${roundsPassed ? '<span class="badge badge-unlockable">Unlockable</span>' : '<span class="badge badge-locked">Locked</span>'}</p>
                <p><strong>Subscribers:</strong> ${subscriberCount.toString()}</p>
                <p><strong>Your Subscription:</strong> ${isSubscribed ? '<span class="badge badge-subscribed">Subscribed</span>' : '<span style="color: #ff9800;">Not Subscribed</span>'}</p>
                <div class="btn-group">
                    <button class="btn" onclick="updateWillTime(${willId})">Update Time</button>
                    ${!isSubscribed ? `<button class="btn" onclick="subscribeToWill(${willId})">🔔 Subscribe</button>` : ''}
                    ${(roundsPassed && isSubscribed) ? `<button class="btn btn-warning" onclick="viewWill(${willId})">🔓 Try Decrypt</button>` : ''}
                </div>
            `;
            willsList.appendChild(willCard);
        }
    } catch (error) {
        console.error('Error loading secrets:', error);
        showMessage('Failed to load secrets: ' + error.message, 'error');
    }
}

window.updateWillTime = async (willId) => {
    // Show modal
    document.getElementById('updateTimeModal').classList.remove('hidden');
    document.getElementById('updateTimeWillId').value = willId;
    document.getElementById('newUnlockDateTime').value = '';
};

// Handle update time modal submit
window.submitUpdateTime = async () => {
    try {
        const willId = parseInt(document.getElementById('updateTimeWillId').value);
        const newDateTimeStr = document.getElementById('newUnlockDateTime').value;
        
        if (!newDateTimeStr) {
            alert('Please select a date and time');
            return;
        }
        
        const newDate = new Date(newDateTimeStr);
        // Allow past dates for testing purposes - user might want to make content immediately unlockable
        
        // Hide modal
        document.getElementById('updateTimeModal').classList.add('hidden');
        showLoading(true);
        
        showMessage('Step 1/5: Converting date to drand round...', 'info');
        // Convert date to round
        const newUnlockRound = await dateToRound(newDate);
        console.log('New unlock round:', newUnlockRound);
        
        showMessage('Step 2/5: Fetching will data from blockchain...', 'info');
        // Get the current will
        // We use the main 'contract' here as we're about to perform a write (update)
        // and we need to be sure we're using the signer's provider.
        const will = await contract.getPublicWill(willId);
        
        // Extract creator's IPFS hash from timeLockedKey field
        const creatorIpfsHash = ethers.utils.toUtf8String(will.timeLockedKey);
        console.log('📦 Creator IPFS hash:', creatorIpfsHash);
        
        if (!creatorIpfsHash || creatorIpfsHash.length === 0) {
            throw new Error('Creator-encrypted content not found. This will was created with an older version and cannot be updated.');
        }
        
        showMessage('Step 3/5: Fetching and decrypting original content...', 'info');
        // Fetch creator-encrypted content from IPFS
        const creatorEncryptedContent = await fetchFromIPFS(creatorIpfsHash);
        console.log('Fetched creator-encrypted content from IPFS');
        
        // Decrypt with creator's key
        console.log('Decrypting with creator key...');
        const originalContent = await decryptWithCreatorKey(creatorEncryptedContent);
        console.log('Original content decrypted, bytes:', originalContent.length);
        
        showMessage('Step 4/5: Re-encrypting with new time-lock...', 'info');
        // Determine content type from description
        let contentType = 'text';
        if (will.description.startsWith('IMAGE:')) {
            contentType = 'image';
        } else if (will.description.startsWith('VIDEO:')) {
            contentType = 'video';
        }
        
        // Re-encrypt with new time-lock
        const newTimeLockedContent = await timeLockContent(originalContent, newUnlockRound, contentType);
        console.log('Content re-encrypted with new time-lock');
        
        // Upload new time-locked content to IPFS
        console.log('Uploading new time-locked content to IPFS...');
        const newIpfsHash = await uploadToIPFS(newTimeLockedContent);
        console.log('New time-locked content uploaded to IPFS:', newIpfsHash);
        
        showMessage('Step 5/5: Updating blockchain...', 'info');
        // Update smart contract with new round, new IPFS hash, and keep creator-encrypted key
        // We use the main 'contract' here because this is a WRITE operation
        const tx = await contract.editUnlockTime(willId, newUnlockRound, will.timeLockedKey, newIpfsHash);
        await tx.wait();
        
        showMessage(`Time successfully updated! New unlock date: ${newDate.toLocaleString()}`, 'success');
        console.log('Will updated successfully:');
        console.log('   New unlock round:', newUnlockRound);
        console.log('   New IPFS hash:', newIpfsHash);
        console.log('   Creator IPFS hash (preserved):', creatorIpfsHash);
        
        loadMyWills();
        loadSubscribedWills();
        showLoading(false);
    } catch (error) {
        console.error('Error updating time:', error);
        showMessage('Update failed: ' + error.message, 'error');
        showLoading(false);
    }
};

// Handle update time modal cancel
window.cancelUpdateTime = () => {
    document.getElementById('updateTimeModal').classList.add('hidden');
};

document.getElementById('refreshMyWillsBtn').addEventListener('click', loadMyWills);

// ========== LOAD SUBSCRIBED WILLS ==========

async function loadSubscribedWills() {
    try {
        if (!contract || !userAddress) return;

        // --- FIX: Force-refresh by creating a new, cache-less provider ---
        console.log('Forcing data refresh for [Subscribed Wills] from RPC...');
        const readProvider = new ethers.providers.JsonRpcProvider(SEPOLIA_RPC_URL);
        const readContract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, readProvider);
        // --- End of Fix ---

        const totalWills = await readContract.getTotalWills(); // Use readContract
        const subscribedWillsList = document.getElementById('subscribedWillsList');
        subscribedWillsList.innerHTML = '<p>Loading subscribed secrets...</p>';

        if (totalWills.toNumber() === 0) {
            subscribedWillsList.innerHTML = '<p>No secrets exist yet.</p>';
            return;
        }

        const subscribedWills = [];

        // Loop through all wills and check if user is subscribed
        for (let i = 0; i < totalWills.toNumber(); i++) {
            const isSubscribed = await readContract.isSubscribed(i, userAddress); // Use readContract
            if (isSubscribed) {
                subscribedWills.push(i);
            }
        }

        if (subscribedWills.length === 0) {
            subscribedWillsList.innerHTML = '<p>You have not subscribed to any wills yet. Browse the "Browse Public secrets" section below to subscribe.</p>';
            return;
        }

        subscribedWillsList.innerHTML = '';

        // Display each subscribed will
        for (const willId of subscribedWills) {
            const will = await readContract.getPublicWill(willId); // Use readContract
            const subscriberCount = await readContract.getSubscriberCount(willId); // Use readContract
            const unlockDate = await roundToDate(will.unlockRound.toNumber());
            const currentRound = await getCurrentRound();
            const roundsPassed = currentRound >= will.unlockRound.toNumber();

            // Parse description to show only user's part
            let displayDescription = will.description;
            if (will.description.startsWith('IMAGE:')) {
                const parts = will.description.split(':');
                displayDescription = parts.slice(3).join(':') || 'Image Will';
            } else if (will.description.startsWith('VIDEO:')) {
                const parts = will.description.split(':');
                displayDescription = parts.slice(3).join(':') || 'Video Will';
            } else if (will.description.startsWith('TEXT:')) {
                displayDescription = will.description.substring(5);
            }

            // Check if user is the creator
            const isCreator = will.testator.toLowerCase() === userAddress.toLowerCase();

            const willCard = document.createElement('div');
            willCard.className = 'will-card';
            willCard.innerHTML = `
                <h3>📄 ${displayDescription}</h3>
                <p><strong>Will ID:</strong> ${willId}</p>
                <p><strong>Creator:</strong> ${isCreator ? '<span class="badge badge-subscribed">You</span>' : will.testator.substring(0, 10) + '...'}</p>
                <p><strong>Status:</strong> ${will.isActive ? '<span class="badge badge-subscribed">Active</span>' : 'Inactive'}</p>
                <p><strong>Unlock Date:</strong> ${unlockDate.toLocaleString()}</p>
                <p><strong>Time Lock:</strong> ${roundsPassed ? '<span class="badge badge-unlockable">Unlockable</span>' : '<span class="badge badge-locked">Locked</span>'}</p>
                <p><strong>Subscribers:</strong> ${subscriberCount.toString()}</p>
                <div class="btn-group">
                    ${roundsPassed ? `<button class="btn btn-danger" onclick="viewWill(${willId})">DECRYPT</button>` : `<button class="btn" onclick="viewWill(${willId})">🔍 View Status</button>`}
                </div>
            `;
            subscribedWillsList.appendChild(willCard);
        }
    } catch (error){
        console.error('Error loading subscribed secrets:', error);
        showMessage('Failed to load subscribed secrets: ' + error.message, 'error');
        document.getElementById('subscribedWillsList').innerHTML = '<p>Error loading subscribed secrets. Please try again.</p>';
    }
}

document.getElementById('refreshSubscribedBtn').addEventListener('click', loadSubscribedWills);

// ========== LOAD ALL WILLS ==========

async function loadAllWills() {
    try {
        // --- FIX: Force-refresh by creating a new, cache-less provider ---
        // This bypasses any caching from MetaMask or the RPC node.
        if (!contract || !userAddress) {
            // console.log('⚠️ Skipping loadAllWills - not connected');
            return;
        }
        console.log('Forcing data refresh for [Browse Wills] from RPC...');
        const readProvider = new ethers.providers.JsonRpcProvider(SEPOLIA_RPC_URL);
        const readContract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, readProvider);
        // --- End of Fix ---

        const totalWills = await readContract.getTotalWills(); // Use readContract
        const browseList = document.getElementById('browseList');
        browseList.innerHTML = '';

        if (totalWills.toNumber() === 0) {
            browseList.innerHTML = '<p>No wills created yet.</p>';
            return;
        }

        for (let i = 0; i < totalWills.toNumber(); i++) {
            const will = await readContract.getPublicWill(i); // Use readContract
            const unlockDate = await roundToDate(will.unlockRound.toNumber());
            const currentRound = await getCurrentRound();
            const roundsPassed = currentRound >= will.unlockRound.toNumber();
            const isSubscribed = await readContract.isSubscribed(i, userAddress); // Use readContract
            const subscriberCount = await readContract.getSubscriberCount(i); // Use readContract

            // Parse description to show only user's part
            let displayDescription = will.description;
            if (will.description.startsWith('IMAGE:')) {
                const parts = will.description.split(':');
                displayDescription = parts.slice(3).join(':') || 'Image Will';
            } else if (will.description.startsWith('VIDEO:')) {
                const parts = will.description.split(':');
                displayDescription = parts.slice(3).join(':') || 'Video Will';
            } else if (will.description.startsWith('TEXT:')) {
                displayDescription = will.description.substring(5);
            }

            const willCard = document.createElement('div');
            willCard.className = 'will-card';
            willCard.innerHTML = `
                <h3>📄 ${displayDescription}</h3>
                <p><strong>Will ID:</strong> ${i}</p>
                <p><strong>Status:</strong> ${will.isActive ? '<span class="badge badge-subscribed">Active</span>' : 'Inactive'}</p>
                <p><strong>Unlock Date:</strong> ${unlockDate.toLocaleString()}</p>
                <p><strong>Time Lock:</strong> ${roundsPassed ? '<span class="badge badge-unlockable">Unlockable</span>' : '<span class="badge badge-locked">Locked</span>'}</p>
                <p><strong>Subscribers:</strong> ${subscriberCount.toString()}</p>
                <div class="btn-group">
                    ${!isSubscribed ? `<button class="btn" onclick="subscribeToWill(${i})">Subscribe</button>` : '<span class="badge badge-subscribed">Subscribed</span>'}
                    ${(roundsPassed && isSubscribed) ? `<button class="btn btn-danger" onclick="viewWill(${i})">DECRYPT</button>` : ''}
                </div>
            `;
            browseList.appendChild(willCard);
        }
    } catch (error) {
        console.error('Error loading all secrets:', error);
        showMessage('Failed to load secrets: ' + error.message, 'error');
    }
}

window.subscribeToWill = async (willId) => {
    try {
        showLoading(true);
        // Use the main 'contract' for WRITE operations
        const tx = await contract.subscribeToWill(willId);
        await tx.wait();
        showMessage('Subscribed successfully!', 'success');
        // Reload all lists to reflect the change
        loadMyWills();
        loadSubscribedWills();
        loadAllWills();
        showLoading(false);
    } catch (error) {
        console.error('Error subscribing:', error);
        showMessage('Subscription failed: ' + error.message, 'error');
        showLoading(false);
    }
};

document.getElementById('refreshBrowseBtn').addEventListener('click', loadAllWills);

// ========== VIEW/DECRYPT WILL (FIXED VERSION) ==========

window.viewWill = async (willId) => {
    try {
        showLoading(true);
        document.getElementById('decryptedContent').classList.add('hidden');
        document.getElementById('decryptInfo').innerHTML = 'Loading secret information...';

        // --- FIX: Use a cache-less provider for an accurate check ---
        console.log(`Forcing data refresh for [View secret ${willId}] from RPC...`);
        const readProvider = new ethers.providers.JsonRpcProvider(SEPOLIA_RPC_URL);
        const readContract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, readProvider);
        // --- End of Fix ---

        // Get will data using the fresh readContract
        const will = await readContract.getPublicWill(willId);
        
        // CRITICAL: Check if user is subscribed to this will
        const isSubscribed = await readContract.isSubscribed(willId, userAddress);
        
        if (!isSubscribed) {
            document.getElementById('decryptInfo').innerHTML = `
                <div style="background: rgba(244, 67, 54, 0.2); padding: 20px; border-radius: 10px;">
                    <h3>Access Denied</h3>
                    <p><strong>You are not subscribed to this will.</strong></p>
                    <p>Only subscribers can decrypt and view will contents.</p>
                    <p style="margin-top: 15px;">To access this will:</p>
                    <ol style="text-align: left; margin: 10px 0; padding-left: 20px;">
                        <li>Go to "Browse Public Secrets" section</li>
                        <li>Find Secret ID ${willId}</li>
                        <li>Click "Subscribe" button</li>
                        <li>Wait for blockchain confirmation</li>
                        <li>Come back and try again</li>
                    </ol>
                </div>
            `;
            showLoading(false);
            return;
        }
        
        const subscriberCount = await readContract.getSubscriberCount(willId);
        const currentRound = await getCurrentRound(); // drand cache is fine
        const unlockDate = await roundToDate(will.unlockRound.toNumber()); // drand cache is fine
        const roundsPassed = currentRound >= will.unlockRound.toNumber();

        console.log('secret Info:');
        console.log('   Will ID:', willId);
        console.log('   Unlock Round:', will.unlockRound.toString());
        console.log('   Current Round:', currentRound);
        console.log('   Rounds Passed:', roundsPassed);
        console.log('   IPFS Hash:', will.ipfsHash);
        console.log('   Subscribers:', subscriberCount.toString());
        console.log('   User Subscribed:', isSubscribed);

        // Check if can be unlocked
        if (!roundsPassed) {
            const timeUntilUnlock = unlockDate.getTime() - new Date().getTime();
            const daysUntil = Math.floor(timeUntilUnlock / (1000 * 60 * 60 * 24));
            const hoursUntil = Math.floor((timeUntilUnlock % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutesUntil = Math.floor((timeUntilUnlock % (1000 * 60 * 60)) / (1000 * 60));

            // Parse description for display
            let displayDescription = will.description;
            if (will.description.startsWith('IMAGE:')) {
                const parts = will.description.split(':');
                displayDescription = parts.slice(3).join(':') || 'Image Secret';
            } else if (will.description.startsWith('VIDEO:')) {
                const parts = will.description.split(':');
                displayDescription = parts.slice(3).join(':') || 'Video Secret';
            } else if (will.description.startsWith('TEXT:')) {
                displayDescription = will.description.substring(5);
            }

            const statusHTML = `
                <div style="background: rgba(255, 152, 0, 0.2); padding: 20px; border-radius: 10px;">
                    <h3>Secret Not Yet Unlockable</h3>
                    <p style="margin: 10px 0;">
                        <strong>Time Lock Status:</strong> 
                        ${timeUntilUnlock > 0 ?
                            `<span style="color: #f44336;">${daysUntil} days, ${hoursUntil} hours, ${minutesUntil} minutes remaining</span>` :
                            '<span style="color: #ff9800;">Waiting for drand network round</span>'}
                    </p>
                </div>
                <div style="background: rgba(33, 150, 243, 0.2); padding: 15px; border-radius: 10px;">
                    <h4>Will Details:</h4>
                    <p><strong>Testator:</strong> ${will.testator}</p>
                    <p><strong>Description:</strong> ${displayDescription}</p>
                    <p><strong>Unlock Date:</strong> ${unlockDate.toLocaleString()}</p>
                    <p><strong>Unlock Round:</strong> ${will.unlockRound.toString()}</p>
                    <p><strong>Current Round:</strong> ${currentRound}</p>
                    <p><strong>Subscribers:</strong> ${subscriberCount.toString()}</p>
                </div>
                <p style="margin-top: 20px; font-size: 1.1em;">
                    ${timeUntilUnlock > 0 ? 'Come back after the unlock time passes.' : ''}
                </p>
            `;
            
            document.getElementById('decryptInfo').innerHTML = statusHTML;
            showLoading(false);
            return;
        }

        // If unlockable, proceed with decryption
        document.getElementById('decryptInfo').innerHTML = 'Conditions met! Fetching encrypted content from IPFS...';

        // Fetch time-locked encrypted content from IPFS
        const encryptedContent = await fetchFromIPFS(will.ipfsHash);
        console.log('Fetched encrypted content from IPFS');
        console.log('   Length:', encryptedContent.length);

        document.getElementById('decryptInfo').innerHTML = 'Decrypting time-locked content... (this may take a moment)';

        // Decrypt the time-locked content using drand
        console.log('Decrypting time-locked content...');
        const decryptedBytes = await timeLockDecryptContent(encryptedContent);
        console.log('Content decrypted successfully!');
        console.log('   Decrypted bytes length:', decryptedBytes.length);

        // Parse description to determine content type
        const description = will.description;
        let contentType = 'text';
        let mimeType = 'text/plain';
        let fileName = '';
        let displayDescription = description;
        let hasMedia = false;
        
        if (description.startsWith('IMAGE:')) {
            const parts = description.split(':');
            contentType = 'image';
            mimeType = parts[1] || 'image/png';
            fileName = parts[2] || 'image';
            displayDescription = parts.slice(3).join(':') || 'Image Will';
            hasMedia = true;
        } else if (description.startsWith('VIDEO:')) {
            const parts = description.split(':');
            contentType = 'video';
            mimeType = parts[1] || 'video/mp4';
            fileName = parts[2] || 'video';
            displayDescription = parts.slice(3).join(':') || 'Video Will';
            hasMedia = true;
        } else if (description.startsWith('TEXT:')) {
            displayDescription = description.substring(5);
        }

        // Convert timeLockedKey bytes to hex string for display
        const timeLockedKeyHex = ethers.utils.hexlify(will.timeLockedKey);

        // Display the success message with timeLockedKey and subscriber count
        document.getElementById('decryptInfo').innerHTML = `
            <div style="background: rgba(76, 175, 80, 0.2); padding: 20px; border-radius: 10px;">
                <h3>Secret Successfully Decrypted!</h3>
                <p><strong>Type:</strong> ${contentType === 'text' ? 'Text' : contentType === 'image' ? '🖼️ Image' : '🎥 Video'}</p>
                <p><strong>Testator:</strong> ${will.testator}</p>
                <p><strong>Description:</strong> ${displayDescription}</p>
                <p><strong>Decrypted at:</strong> ${new Date().toLocaleString()}</p>
                <p><strong>Unlock Round:</strong> ${will.unlockRound.toString()}</p>
                <p><strong>Subscribers:</strong> ${subscriberCount.toString()}</p>
                <p style="word-break: break-all;"><strong>Time-Locked Key:</strong> ${timeLockedKeyHex}</p>
            </div>
        `;
        
        // Display content based on type
        const contentContainer = document.getElementById('decryptedContent');
        contentContainer.innerHTML = ''; // Clear previous content
        contentContainer.classList.remove('hidden');
        
        if (contentType === 'text' && !hasMedia) {
            // Pure text content - convert bytes to string
            contentContainer.className = 'will-content';
            const decoder = new TextDecoder();
            const textContent = decoder.decode(decryptedBytes);
            contentContainer.textContent = textContent;
        } else if (hasMedia) {
            // Text + Media content - split by separator
            const decoder = new TextDecoder();
            const fullContent = decoder.decode(decryptedBytes);
            const separatorIndex = fullContent.indexOf('[MEDIA_SEPARATOR]');
            
            if (separatorIndex !== -1) {
                // Extract text part
                const textPart = fullContent.substring(0, separatorIndex).trim();
                
                // Extract media part (everything after separator + newline)
                const mediaStartIndex = separatorIndex + '[MEDIA_SEPARATOR]\n'.length;
                const mediaBytes = decryptedBytes.slice(mediaStartIndex);
                
                // Display text first
                const textDiv = document.createElement('div');
                textDiv.className = 'will-content';
                textDiv.style.marginBottom = '20px';
                textDiv.textContent = textPart;
                contentContainer.appendChild(textDiv);
                
                // Display media
                const mediaDiv = document.createElement('div');
                mediaDiv.className = 'media-content';
                
                const blob = new Blob([mediaBytes], { type: mimeType });
                const url = URL.createObjectURL(blob);
                
                if (contentType === 'image') {
                    const img = document.createElement('img');
                    img.src = url;
                    img.alt = displayDescription;
                    img.style.maxWidth = '100%';
                    
                    const downloadBtn = document.createElement('a');
                    downloadBtn.href = url;
                    downloadBtn.download = fileName;
                    downloadBtn.className = 'btn btn-success';
                    downloadBtn.style.marginTop = '15px';
                    downloadBtn.style.display = 'inline-block';
                    downloadBtn.textContent = '💾 Download Image';
                    
                    mediaDiv.appendChild(img);
                    mediaDiv.appendChild(document.createElement('br'));
                    mediaDiv.appendChild(downloadBtn);
                } else if (contentType === 'video') {
                    const video = document.createElement('video');
                    video.src = url;
                    video.controls = true;
                    video.style.maxWidth = '100%';
                    
                    const downloadBtn = document.createElement('a');
                    downloadBtn.href = url;
                    downloadBtn.download = fileName;
                    downloadBtn.className = 'btn btn-success';
                    downloadBtn.style.marginTop = '15px';
                    downloadBtn.style.display = 'inline-block';
                    downloadBtn.textContent = '💾 Download Video';
                    
                    mediaDiv.appendChild(video);
                    mediaDiv.appendChild(document.createElement('br'));
                    mediaDiv.appendChild(downloadBtn);
                }
                
                contentContainer.appendChild(mediaDiv);
            } else {
                // Fallback if separator not found
                contentContainer.className = 'will-content';
                contentContainer.textContent = 'Error: Could not parse combined content';
            }
        }
        
        showMessage('Will decrypted successfully!', 'success');
        showLoading(false);

        // Scroll to decrypted content
        document.getElementById('decryptSection').scrollIntoView({ behavior: 'smooth' });

    } catch (error) {
        console.error('Error decrypting will:', error);
        showMessage('Failed to decrypt will: ' + error.message, 'error');
        document.getElementById('decryptInfo').innerHTML = `
            <div style="background: rgba(244, 67, 54, 0.2); padding: 20px; border-radius: 10px;">
                <h3>Decryption Error</h3>
                <p><strong>Error:</strong> ${error.message}</p>
                <p>This can happen if:</p>
                <ul style="text-align: left; margin: 10px 0;">
                    <li>The drand network is temporarily slow</li>
                    <li>The decryption key for that round is not yet available</li>
                    <li>There was an error fetching from IPFS</li>
                    <li>The round number hasn't been reached yet</li>
                </ul>
                <p>Please try again in a few moments.</p>
            </div>
        `;
        showLoading(false);
    }
};

// ========== MANUAL DECRYPT BY WILL ID ==========

document.getElementById('manualDecryptBtn').addEventListener('click', async () => {
    const willIdInput = document.getElementById('manualWillId');
    const willId = parseInt(willIdInput.value);
    
    if (isNaN(willId) || willId < 0) {
        showMessage('Please enter a valid secret ID (0 or greater)', 'error');
        return;
    }
    
    try {
        showLoading(true);

        // --- FIX: Use a cache-less provider for an accurate check ---
        console.log(`Forcing data refresh for [Manual secret ${willId}] from RPC...`);
        const readProvider = new ethers.providers.JsonRpcProvider(SEPOLIA_RPC_URL);
        const readContract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, readProvider);
        // --- End of Fix ---
        
        // Check if will exists
        const totalWills = await readContract.getTotalWills(); // Use readContract
        if (willId >= totalWills.toNumber()) {
            showMessage(`secret ID ${willId} does not exist. Total secrets: ${totalWills.toString()}`, 'error');
            showLoading(false);
            return;
        }
        
        // CRITICAL: Check if user is subscribed before allowing decrypt
        const isSubscribed = await readContract.isSubscribed(willId, userAddress); // Use readContract
        
        if (!isSubscribed) {
            document.getElementById('decryptSection').classList.remove('hidden');
            document.getElementById('decryptInfo').innerHTML = `
                <div style="background: rgba(244, 67, 54, 0.2); padding: 20px; border-radius: 10px;">
                    <h3>Access Denied - Not Subscribed</h3>
                    <p><strong>You are not subscribed to secret ID ${willId}.</strong></p>
                    <p>Only subscribers can decrypt and view secret contents.</p>
                    <p style="margin-top: 15px;">To access this secret:</p>
                    <ol style="text-align: left; margin: 10px 0; padding-left: 20px;">
                        <li>Go to "Browse Public Secrets" section below</li>
                        <li>Find Secret ID ${willId}</li>
                        <li>Click the "Subscribe" button</li>
                        <li>Wait for the blockchain transaction to confirm</li>
                        <li>Come back here and try decrypting again</li>
                    </ol>
                    <p style="margin-top: 15px; opacity: 0.8;">
                        <em>Note: Subscription is stored on the blockchain and requires a transaction.</em>
                    </p>
                </div>
            `;
            document.getElementById('decryptSection').scrollIntoView({ behavior: 'smooth' });
            showMessage(`You must subscribe to secret ID ${willId} before you can decrypt it`, 'error');
            showLoading(false);
            return;
        }
        
        // Show decrypt section and call viewWill
        document.getElementById('decryptSection').classList.remove('hidden');
        document.getElementById('decryptSection').scrollIntoView({ behavior: 'smooth' });
        // viewWill also creates its own read-only provider, so this is safe
        await viewWill(willId); 
        showLoading(false);
    } catch (error) {
        console.error('Error:', error);
        showMessage('Error: ' + error.message, 'error');
        showLoading(false);
    }
});

// ========== HELPER FUNCTIONS ==========

function showLoading(show) {
    document.getElementById('loading').classList.toggle('hidden', !show);
}

function showMessage(message, type) {
    console.log(`${type.toUpperCase()}: ${message}`);
    const prefix = type === 'error' ? '❌' : type === 'success' ? '✅' : 'ℹ️';

    let messageBar = document.getElementById('temp-message-bar');
    if (!messageBar) {
        messageBar = document.createElement('div');
        messageBar.id = 'temp-message-bar';
        messageBar.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      padding: 10px;
      text-align: center;
      z-index: 9999;
      transition: top 0.5s;
    `;
        document.body.prepend(messageBar);
    }

    messageBar.textContent = `${prefix} ${message}`;
    messageBar.style.background = type === 'error' ? '#d9534f' : type === 'success' ? '#5cb85c' : '#5bc0de';
    messageBar.style.color = 'white';
    messageBar.style.top = '0';

    setTimeout(() => {
        messageBar.style.top = '-50px';
    }, 3000);
}

// ========== INITIALIZATION ==========
// console.log('🚀 VeriWill Subscriber App Loaded (FIXED VERSION)');
// console.log('📡 Network:', NETWORK_NAME);
// console.log('🔗 Chain ID:', SEPOLIA_CHAIN_ID);
// console.log('💡 Please connect your MetaMask wallet to begin');
// console.log('⚠️ Make sure you are on Sepolia testnet!');
// console.log('');
// console.log('✨ KEY CHANGES IN THIS VERSION:');
// console.log('   1. Direct encryption of will content with timelockEncrypt');
// console.log('   2. No manual AES encryption needed - tlock-js handles it internally');
// console.log('   3. Time-locked content stored directly on IPFS');
// console.log('   4. Simplified decryption with timelockDecrypt');
