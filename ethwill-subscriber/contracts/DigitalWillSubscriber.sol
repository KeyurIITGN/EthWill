// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract DigitalWillSubscriber {
    struct PublicWill {
        address testator;
        string description;
        string ipfsHash;
        bytes timeLockedKey;
        uint256 unlockRound;
        bool isActive;
    }

    PublicWill[] public publicWills;
    mapping(uint256 => address[]) public subscribers;
    mapping(uint256 => mapping(address => bool)) public hasSubscribed;

    event PublicWillCreated(uint256 indexed willId, address indexed testator, uint256 unlockRound);
    event UnlockTimeUpdated(uint256 indexed willId, uint256 newUnlockRound);
    event Subscribed(uint256 indexed willId, address indexed subscriber);

    // Create a new public will
    function createPublicWill(
        string memory _description,
        string memory _ipfsHash,
        bytes memory _timeLockedKey,
        uint256 _unlockRound
    ) public returns (uint256) {
        PublicWill memory newWill = PublicWill({
            testator: msg.sender,
            description: _description,
            ipfsHash: _ipfsHash,
            timeLockedKey: _timeLockedKey,
            unlockRound: _unlockRound,
            isActive: true
        });

        publicWills.push(newWill);
        uint256 willId = publicWills.length - 1;

        emit PublicWillCreated(willId, msg.sender, _unlockRound);
        return willId;
    }

    // Edit unlock time (only by testator)
    function editUnlockTime(
        uint256 _willId,
        uint256 _newUnlockRound,
        bytes memory _newTimeLockedKey,
        string memory _newIpfsHash
    ) public {
        require(_willId < publicWills.length, "Invalid will ID");
        require(publicWills[_willId].testator == msg.sender, "Only testator can edit");
        require(publicWills[_willId].isActive, "Will is not active");

        publicWills[_willId].unlockRound = _newUnlockRound;
        publicWills[_willId].timeLockedKey = _newTimeLockedKey;
        publicWills[_willId].ipfsHash = _newIpfsHash;

        emit UnlockTimeUpdated(_willId, _newUnlockRound);
    }

    // Subscribe to a public will
    function subscribeToWill(uint256 _willId) public {
        require(_willId < publicWills.length, "Invalid will ID");
        require(publicWills[_willId].isActive, "Will is not active");
        require(!hasSubscribed[_willId][msg.sender], "Already subscribed");

        subscribers[_willId].push(msg.sender);
        hasSubscribed[_willId][msg.sender] = true;

        emit Subscribed(_willId, msg.sender);
    }

    // Get public will details
    function getPublicWill(uint256 _willId) public view returns (
        address testator,
        string memory description,
        string memory ipfsHash,
        bytes memory timeLockedKey,
        uint256 unlockRound,
        bool isActive
    ) {
        require(_willId < publicWills.length, "Invalid will ID");
        PublicWill memory will = publicWills[_willId];
        
        return (
            will.testator,
            will.description,
            will.ipfsHash,
            will.timeLockedKey,
            will.unlockRound,
            will.isActive
        );
    }

    // Get total number of wills
    function getTotalWills() public view returns (uint256) {
        return publicWills.length;
    }

    // Get subscriber count for a will
    function getSubscriberCount(uint256 _willId) public view returns (uint256) {
        require(_willId < publicWills.length, "Invalid will ID");
        return subscribers[_willId].length;
    }

    // Get all wills created by an address
    function getWillsByTestator(address _testator) public view returns (uint256[] memory) {
        uint256 count = 0;
        for (uint256 i = 0; i < publicWills.length; i++) {
            if (publicWills[i].testator == _testator) {
                count++;
            }
        }

        uint256[] memory testatorWills = new uint256[](count);
        uint256 index = 0;
        for (uint256 i = 0; i < publicWills.length; i++) {
            if (publicWills[i].testator == _testator) {
                testatorWills[index] = i;
                index++;
            }
        }

        return testatorWills;
    }

    // Check if user is subscribed to a will
    function isSubscribed(uint256 _willId, address _user) public view returns (bool) {
        return hasSubscribed[_willId][_user];
    }
}
