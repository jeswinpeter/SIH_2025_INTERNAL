import { ethers } from "ethers";
import hre from "hardhat";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

async function checkDeploymentReadiness() {
  console.log("🔍 Checking Mumbai deployment readiness...\n");

  // Check environment variables
  console.log("📋 Environment Variables:");
  console.log("✓ PRIVATE_KEY:", process.env.PRIVATE_KEY ? "Set (length: " + process.env.PRIVATE_KEY.length + ")" : "❌ Not set");
  console.log("✓ POLYGONSCAN_API_KEY:", process.env.POLYGONSCAN_API_KEY ? "Set" : "⚠️  Not set (optional for deployment, required for verification)");
  console.log("✓ MUMBAI_RPC_URL:", process.env.MUMBAI_RPC_URL || "Using default");

  if (!process.env.PRIVATE_KEY) {
    console.log("\n❌ ERROR: PRIVATE_KEY is required!");
    console.log("Please add your private key to .env file");
    console.log("Get it from MetaMask → Account Details → Export Private Key");
    return false;
  }

  try {
    // Test network connection
    console.log("\n🌐 Testing Mumbai network connection...");
    const provider = new ethers.JsonRpcProvider(
      process.env.MUMBAI_RPC_URL || "https://rpc-mumbai.maticvigil.com"
    );
    
    const network = await provider.getNetwork();
    console.log("✓ Connected to network:", network.name, "Chain ID:", network.chainId.toString());

    // Check wallet setup
    console.log("\n💼 Checking wallet...");
    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
    console.log("✓ Wallet address:", wallet.address);

    // Check balance
    const balance = await provider.getBalance(wallet.address);
    const balanceEth = ethers.formatEther(balance);
    console.log("✓ Balance:", balanceEth, "MATIC");

    if (parseFloat(balanceEth) < 0.01) {
      console.log("⚠️  LOW BALANCE WARNING: You have less than 0.01 MATIC");
      console.log("   Get test MATIC from: https://faucet.polygon.technology/");
      console.log("   Recommended minimum: 0.1 MATIC for deployment");
    }

    // Estimate deployment cost
    console.log("\n💰 Estimating deployment cost...");
    const gasPrice = await provider.getFeeData();
    console.log("✓ Current gas price:", ethers.formatUnits(gasPrice.gasPrice || 0, "gwei"), "Gwei");
    
    // Rough estimate for contract deployment (actual cost will vary)
    const estimatedGas = 1500000n;
    const estimatedCost = (gasPrice.gasPrice || 0n) * estimatedGas;
    console.log("✓ Estimated deployment cost:", ethers.formatEther(estimatedCost), "MATIC");

    console.log("\n🎉 All checks passed! Ready for deployment.");
    console.log("Run: npm run deploy:mumbai");
    
    return true;

  } catch (error) {
    console.log("\n❌ Error during checks:", error);
    return false;
  }
}

checkDeploymentReadiness()
  .then((ready) => {
    if (!ready) {
      console.log("\n🔧 Please fix the issues above before deploying.");
      process.exit(1);
    }
  })
  .catch((error) => {
    console.error("❌ Check failed:", error);
    process.exit(1);
  });