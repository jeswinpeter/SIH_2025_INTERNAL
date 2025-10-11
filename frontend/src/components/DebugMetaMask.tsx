import React, { useState, useEffect } from "react";

const DebugMetaMask: React.FC = () => {
  const [metamaskStatus, setMetamaskStatus] = useState<string>("Checking...");
  const [walletAddress, setWalletAddress] = useState<string>("");
  const [chainId, setChainId] = useState<string>("");

  useEffect(() => {
    checkMetaMask();
  }, []);

  const checkMetaMask = async () => {
    try {
      if (typeof window.ethereum !== "undefined") {
        setMetamaskStatus("MetaMask is installed");

        // Get current accounts
        const accounts = await window.ethereum.request({
          method: "eth_accounts",
        });
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
        }

        // Get chain ID
        const chainId = await window.ethereum.request({
          method: "eth_chainId",
        });
        setChainId(chainId);
      } else {
        setMetamaskStatus("MetaMask not found");
      }
    } catch (error: any) {
      setMetamaskStatus(`Error: ${error.message}`);
    }
  };

  const connectWallet = async () => {
    try {
      if (window.ethereum) {
        const accounts = await window.ethereum.request({
          method: "eth_requestAccounts",
        });
        setWalletAddress(accounts[0]);
        console.log("Connected to wallet:", accounts[0]);
      }
    } catch (error) {
      console.error("Connection error:", error);
    }
  };

  const testSignMessage = async () => {
    try {
      if (!window.ethereum || !walletAddress) {
        console.log("No wallet connected");
        return;
      }

      const message = "Test message for signing";
      console.log("Requesting signature for:", message);

      const signature = await window.ethereum.request({
        method: "personal_sign",
        params: [message, walletAddress],
      });

      console.log("Signature received:", signature);
    } catch (error) {
      console.error("Signing error:", error);
    }
  };

  return (
    <div className="p-4 border border-gray-300 rounded-lg bg-gray-50 m-4">
      <h3 className="text-lg font-bold mb-4">MetaMask Debug Info</h3>
      <div className="space-y-2">
        <p>
          <strong>Status:</strong> {metamaskStatus}
        </p>
        <p>
          <strong>Connected Wallet:</strong> {walletAddress || "Not connected"}
        </p>
        <p>
          <strong>Chain ID:</strong> {chainId || "Unknown"}
        </p>

        <div className="space-x-2 mt-4">
          <button
            onClick={connectWallet}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Connect Wallet
          </button>
          <button
            onClick={testSignMessage}
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
            disabled={!walletAddress}
          >
            Test Sign Message
          </button>
          <button
            onClick={checkMetaMask}
            className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
          >
            Refresh Status
          </button>
        </div>
      </div>
    </div>
  );
};

export default DebugMetaMask;
