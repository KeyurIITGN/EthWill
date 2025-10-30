// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.24;

/**
 * @title DigitalWillV3
 * @dev V2 logic + Dead Man's Switch (DMS)
 */
contract DigitalWillV2 {

    // --- DMS Constants (DEMO TIMERS) ---
    uint256 public constant CHECK_IN_PERIOD = 120; // 2 minutes
    uint256 public constant GRACE_PERIOD = 30;    // 30 seconds
    
    struct Will {
        uint256 id;
        string name;
        string willContentIpfsHash; // Stores the IPFS hash of the encrypted will manifest
        address[] beneficiaries;
        uint256 createdAt;
        bool exists;
        mapping(address => bool) hasUnlocked;
        
        // --- DMS Fields ---
        bool requiresCheckIn;
        uint256 lastCheckIn; // Timestamp of the last check-in
    }
    
    mapping(address => Will[]) public wills;
    address[] public allTestators;
    mapping(address => bool) private isTestator;

    event WillCreated(address indexed testator, uint256 indexed willId, string name);
    event WillUnlocked(address indexed testator, uint256 indexed willId, address indexed unlockedBy);
    event WillCheckedIn(address indexed testator, uint256 indexed willId, uint256 checkInTime);

    function createWill(string memory _name, string memory _ipfsHash, address[] memory _beneficiaries, bool _requiresCheckIn) public {
        require(_beneficiaries.length > 0, "At least one beneficiary is required.");
        require(bytes(_ipfsHash).length > 0, "IPFS hash cannot be empty.");
        require(bytes(_name).length > 0, "Will name cannot be empty.");
        
        if (!isTestator[msg.sender]) {
            isTestator[msg.sender] = true;
            allTestators.push(msg.sender);
        }

        uint256 willId = wills[msg.sender].length;
        
        wills[msg.sender].push();
        Will storage newWill = wills[msg.sender][willId];
        
        newWill.id = willId;
        newWill.name = _name;
        newWill.willContentIpfsHash = _ipfsHash;
        newWill.beneficiaries = _beneficiaries;
        newWill.createdAt = block.timestamp;
        newWill.exists = true;
        
        // Set DMS properties
        newWill.requiresCheckIn = _requiresCheckIn;
        if (_requiresCheckIn) {
            newWill.lastCheckIn = block.timestamp; // Start the clock
        }
        
        emit WillCreated(msg.sender, willId, _name);
    }
    
    /**
     * @dev Testator calls this to prove they are still active
     */
    function checkIn(uint256 _willId) public {
        require(_willId < wills[msg.sender].length, "Will ID is out of bounds.");
        Will storage will = wills[msg.sender][_willId];

        require(will.exists, "This will does not exist.");
        require(will.requiresCheckIn, "This will does not require check-in.");
        
        will.lastCheckIn = block.timestamp;
        emit WillCheckedIn(msg.sender, _willId, block.timestamp);
    }
    
    function unlockWill(address _testator, uint256 _willId) public {
        require(_willId < wills[_testator].length, "Will ID is out of bounds.");
        Will storage willToUnlock = wills[_testator][_willId];

        require(willToUnlock.exists, "This will does not exist.");
        require(!willToUnlock.hasUnlocked[msg.sender], "You have already unlocked this will.");

        // --- DMS Check ---
        if (willToUnlock.requiresCheckIn) {
            uint256 timeLimit = willToUnlock.lastCheckIn + CHECK_IN_PERIOD + GRACE_PERIOD;
            require(block.timestamp > timeLimit, "DMS: Testator is still active or in grace period.");
        }
        
        bool isBeneficiary = false;
        for (uint i = 0; i < willToUnlock.beneficiaries.length; i++) {
            if (willToUnlock.beneficiaries[i] == msg.sender) {
                isBeneficiary = true;
                break;
            }
        }
        require(isBeneficiary, "Only beneficiaries can unlock this will.");
        
        willToUnlock.hasUnlocked[msg.sender] = true;
        emit WillUnlocked(_testator, _willId, msg.sender);
    }
    
    function getWillIpfsHash(address _testator, uint256 _willId) public view returns (string memory) {
        require(_willId < wills[_testator].length, "Will ID out of bounds.");
        Will storage will = wills[_testator][_willId];
        require(will.exists, "Will does not exist.");
        require(will.hasUnlocked[msg.sender], "You have not unlocked this will yet.");
        
        return will.willContentIpfsHash;
    }
    
    // --- View Functions ---
    function getBeneficiaries(address _testator, uint256 _willId) public view returns (address[] memory) {
        require(_willId < wills[_testator].length && wills[_testator][_willId].exists, "Will does not exist.");
        return wills[_testator][_willId].beneficiaries;
    }

    function getAllTestators() public view returns (address[] memory) {
        return allTestators;
    }

    function getWillCount(address _testator) public view returns (uint256) {
        return wills[_testator].length;
    }
    
    /**
     * @dev Returns will info + DMS status
     */
    function getWillInfoForCaller(address _testator, uint256 _willId) public view returns (
        uint256 id, 
        string memory name, 
        uint256 createdAt, 
        uint256 beneficiaryCount, 
        bool exists, 
        bool callerHasUnlocked,
        bool requiresCheckIn,
        uint256 lastCheckInTime
    ) {
        require(_willId < wills[_testator].length, "Will ID is out of bounds.");
        Will storage will = wills[_testator][_willId];
        return (
            will.id, 
            will.name, 
            will.createdAt, 
            will.beneficiaries.length, 
            will.exists, 
            will.hasUnlocked[msg.sender],
            will.requiresCheckIn,
            will.lastCheckIn
        );
    }
}