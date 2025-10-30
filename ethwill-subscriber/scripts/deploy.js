async function main() {
  console.log("Starting deployment of DigitalWillSubscriber to Sepolia...");
  
  const DigitalWillSubscriber = await hre.ethers.getContractFactory("DigitalWillSubscriber");
  
  console.log("Deploying contract...");
  const contract = await DigitalWillSubscriber.deploy();

  await contract.waitForDeployment();

  const contractAddress = await contract.getAddress();
  console.log("✅ DigitalWillSubscriber deployed successfully to Sepolia!");
  console.log("📝 Contract Address:", contractAddress);
  console.log("\n⚠️  IMPORTANT: Copy this address to your app-subscriber.js file!");
  console.log("\n🔗 View on Etherscan:");
  console.log(`https://sepolia.etherscan.io/address/${contractAddress}`);
  
  // Save the address to a file
  const fs = require('fs');
  const deploymentInfo = {
    network: "sepolia",
    contractAddress: contractAddress,
    deploymentTime: new Date().toISOString(),
    deployer: (await hre.ethers.getSigners())[0].address
  };
  
  fs.writeFileSync(
    'deployment-info.json',
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log("\n📄 Deployment info saved to deployment-info.json");
}

main().catch((error) => {
  console.error("❌ Deployment failed:", error);
  process.exitCode = 1;
});