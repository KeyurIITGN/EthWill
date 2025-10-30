async function main() {
  console.log("Starting deployment of DigitalWillV2...");
  
  const DigitalWillV2 = await hre.ethers.getContractFactory("DigitalWillV2");
  
  console.log("Deploying contract...");
  const contract = await DigitalWillV2.deploy();

  await contract.waitForDeployment();

  const contractAddress = await contract.getAddress();
  console.log("✅ DigitalWillV2 deployed successfully!");
  console.log("📝 Contract Address:", contractAddress);
  console.log("\n⚠️  IMPORTANT: Copy this address to your app-v2.js file!");
}

main().catch((error) => {
  console.error("❌ Deployment failed:", error);
  process.exitCode = 1;
});
