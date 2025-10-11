import React, { useState, useEffect } from "react";

const WalletDebugPage: React.FC = () => {
  const [walletState, setWalletState] = useState({
    hasMetaMask: false,
    isConnected: false,
    accounts: [] as string[],
    chainId: null as number | null,
    error: null as string | null,
  });

  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, `[${timestamp}] ${message}`]);
    console.log(message);
  };

  useEffect(() => {
    const checkWallet = async () => {
      addLog("🔍 Checking for MetaMask...");

      if (typeof window.ethereum !== "undefined") {
        addLog("✅ MetaMask detected");
        setWalletState((prev) => ({ ...prev, hasMetaMask: true }));

        try {
          // Check if already connected
          addLog("🔗 Checking existing connections...");
          const accounts = await window.ethereum.request({
            method: "eth_accounts",
          });
          addLog(`📋 Found ${accounts.length} connected accounts`);

          if (accounts.length > 0) {
            addLog(`🔗 Connected to: ${accounts[0]}`);
            const chainId = await window.ethereum.request({
              method: "eth_chainId",
            });
            addLog(
              `🌐 Chain ID: ${chainId} (decimal: ${parseInt(chainId, 16)})`
            );

            setWalletState((prev) => ({
              ...prev,
              isConnected: true,
              accounts,
              chainId: parseInt(chainId, 16),
            }));
          }
        } catch (error: any) {
          addLog(`❌ Error checking wallet: ${error.message}`);
          setWalletState((prev) => ({ ...prev, error: error.message }));
        }
      } else {
        addLog("❌ MetaMask not detected");
        setWalletState((prev) => ({ ...prev, hasMetaMask: false }));
      }
    };

    checkWallet();
  }, []);

  const connectWallet = async () => {
    addLog("🚀 Attempting to connect wallet...");

    try {
      if (!window.ethereum) {
        addLog("❌ window.ethereum not found");
        throw new Error("MetaMask not installed");
      }

      addLog("✅ MetaMask provider found");
      addLog("📝 Requesting account access...");

      // First check if MetaMask is unlocked
      try {
        const accounts = await window.ethereum.request({
          method: "eth_accounts",
        });
        addLog(`🔍 Existing accounts: ${accounts.length}`);
        if (accounts.length > 0) {
          addLog(`📍 Already connected to: ${accounts[0]}`);
        }
      } catch (error: any) {
        addLog(`⚠️ Error checking existing accounts: ${error.message}`);
      }

      // Request account access
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      addLog(`✅ Connected! Accounts: ${accounts.length}`);
      if (accounts.length === 0) {
        throw new Error("No accounts returned from MetaMask");
      }

      addLog(`📍 Active account: ${accounts[0]}`);

      const chainId = await window.ethereum.request({ method: "eth_chainId" });
      addLog(`🌐 Network: ${chainId} (${parseInt(chainId, 16)})`);

      // Test if the account is a valid Ethereum address
      if (!/^0x[a-fA-F0-9]{40}$/.test(accounts[0])) {
        addLog(`⚠️ Warning: Account format might be invalid: ${accounts[0]}`);
      } else {
        addLog(`✅ Account format is valid: ${accounts[0]}`);
      }

      setWalletState((prev) => ({
        ...prev,
        isConnected: true,
        accounts,
        chainId: parseInt(chainId, 16),
        error: null,
      }));
    } catch (error: any) {
      addLog(`❌ Connection failed: ${error.message}`);
      if (error.code) {
        addLog(`🔢 Error code: ${error.code}`);
      }
      setWalletState((prev) => ({ ...prev, error: error.message }));
    }
  };

  const testBackendConnection = async () => {
    if (walletState.accounts.length === 0) {
      addLog("❌ No wallet connected");
      return;
    }

    const account = walletState.accounts[0];
    addLog(`🔍 Testing backend with account: ${account}`);

    try {
      addLog("📡 Requesting nonce from backend...");
      addLog(`📍 Request URL: http://localhost:5001/api/auth/nonce/${account}`);

      const response = await fetch(
        `http://localhost:5001/api/auth/nonce/${account}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      addLog(`📊 Response status: ${response.status} ${response.statusText}`);

      if (!response.ok) {
        const errorText = await response.text();
        addLog(
          `❌ Response headers: ${
            response.headers.get("content-type") || "unknown"
          }`
        );
        addLog(`❌ Response body: ${errorText}`);
        throw new Error(
          `HTTP ${response.status}: ${response.statusText}\nBody: ${errorText}`
        );
      }

      const data = await response.json();
      addLog("✅ Backend response received");
      addLog(`� Response data: ${JSON.stringify(data, null, 2)}`);
      addLog(
        `�📜 Message to sign: ${data.data?.message?.substring(0, 100)}...`
      );

      // Test signing
      addLog("✍️ Attempting to sign message...");
      if (!window.ethereum) {
        throw new Error("MetaMask not available");
      }

      const signature = await window.ethereum.request({
        method: "personal_sign",
        params: [data.data.message, account],
      });

      addLog("✅ Message signed successfully");
      addLog(`🔐 Signature: ${signature.substring(0, 20)}...`);

      // Test login
      addLog("🔐 Testing login with backend...");
      const loginResponse = await fetch(
        "http://localhost:5001/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            walletAddress: account,
            signature: signature,
            message: data.data.message,
            timestamp: data.data.timestamp,
          }),
        }
      );

      if (loginResponse.ok) {
        const loginData = await loginResponse.json();
        addLog("🎉 Login successful!");
        addLog(`👤 User type: ${loginData.data?.user?.userType}`);
      } else {
        const errorData = await loginResponse.json();
        addLog(`❌ Login failed: ${errorData.message}`);
      }
    } catch (error: any) {
      addLog(`❌ Backend test failed: ${error.message}`);
    }
  };

  const switchToPolygonAmoy = async () => {
    addLog("🔄 Switching to Polygon Amoy testnet...");

    if (!window.ethereum) {
      addLog("❌ MetaMask not available");
      return;
    }

    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0x13882" }], // Polygon Amoy
      });
      addLog("✅ Switched to Polygon Amoy");
    } catch (error: any) {
      if (error.code === 4902) {
        addLog("➕ Network not found, adding Polygon Amoy...");
        try {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: "0x13882",
                chainName: "Polygon Amoy Testnet",
                nativeCurrency: {
                  name: "MATIC",
                  symbol: "MATIC",
                  decimals: 18,
                },
                rpcUrls: ["https://rpc-amoy.polygon.technology"],
                blockExplorerUrls: ["https://amoy.polygonscan.com/"],
              },
            ],
          });
          addLog("✅ Network added and switched");
        } catch (addError: any) {
          addLog(`❌ Failed to add network: ${addError.message}`);
        }
      } else {
        addLog(`❌ Failed to switch network: ${error.message}`);
      }
    }
  };

  const clearLogs = () => {
    setLogs([]);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          🔧 Wallet Connection Debug Tool
        </h1>

        {/* Troubleshooting Guide */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-yellow-800 mb-3">
            📋 MetaMask Connection Troubleshooting
          </h2>
          <div className="text-sm text-yellow-700 space-y-2">
            <p>
              <strong>If showing "No active account":</strong>
            </p>
            <ul className="list-disc ml-5 space-y-1">
              <li>Make sure MetaMask extension is installed and unlocked</li>
              <li>Try refreshing the page after unlocking MetaMask</li>
              <li>Click "Connect Wallet" to request permission</li>
              <li>
                Check if this site is connected in MetaMask → Connected Sites
              </li>
            </ul>
            <p className="mt-3">
              <strong>Common Issues:</strong>
            </p>
            <ul className="list-disc ml-5 space-y-1">
              <li>MetaMask is locked → Unlock with password</li>
              <li>No accounts in MetaMask → Create or import an account</li>
              <li>Browser blocking → Allow MetaMask popup</li>
              <li>Wrong network → Switch to Polygon Amoy testnet</li>
            </ul>
          </div>
        </div>

        {/* Wallet Status */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Wallet Status</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-sm text-gray-600">MetaMask Detected</div>
              <div
                className={`font-medium ${
                  walletState.hasMetaMask ? "text-green-600" : "text-red-600"
                }`}
              >
                {walletState.hasMetaMask ? "✅ Yes" : "❌ No"}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Connected</div>
              <div
                className={`font-medium ${
                  walletState.isConnected ? "text-green-600" : "text-red-600"
                }`}
              >
                {walletState.isConnected ? "✅ Yes" : "❌ No"}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Active Account</div>
              <div className="font-mono text-sm">
                {walletState.accounts[0] || "None"}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Chain ID</div>
              <div className="font-medium">
                {walletState.chainId || "Unknown"}
                {walletState.chainId === 80002 && " (Polygon Amoy) ✅"}
              </div>
            </div>
          </div>
          {walletState.error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded text-red-700">
              {walletState.error}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Actions</h2>
          <div className="space-y-3">
            <button
              onClick={async () => {
                addLog("🔍 Manual MetaMask Detection...");
                if (typeof window !== "undefined") {
                  addLog(`🌐 Window object: ${typeof window}`);
                  addLog(`🦊 Window.ethereum: ${typeof window.ethereum}`);
                  if (window.ethereum) {
                    addLog(`✅ MetaMask provider found`);
                    addLog(
                      `🔧 Provider methods: ${Object.keys(window.ethereum).join(
                        ", "
                      )}`
                    );
                    try {
                      const isMetaMask = window.ethereum.isMetaMask;
                      addLog(`🦊 Is MetaMask: ${isMetaMask}`);
                    } catch (e) {
                      addLog(`❌ Error checking isMetaMask: ${e}`);
                    }
                  } else {
                    addLog(`❌ No ethereum provider found`);
                  }
                } else {
                  addLog(`❌ Window object not available`);
                }
              }}
              className="w-full px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
            >
              🔍 Check MetaMask Detection
            </button>

            <button
              onClick={connectWallet}
              disabled={!walletState.hasMetaMask}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              Connect Wallet
            </button>

            <button
              onClick={switchToPolygonAmoy}
              disabled={!walletState.isConnected}
              className="w-full px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 disabled:opacity-50"
            >
              Switch to Polygon Amoy
            </button>

            <button
              onClick={testBackendConnection}
              disabled={!walletState.isConnected}
              className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
            >
              Test Full Authentication Flow
            </button>
          </div>
        </div>

        {/* Logs */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Debug Logs</h2>
            <button
              onClick={clearLogs}
              className="px-3 py-1 text-sm bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
            >
              Clear Logs
            </button>
          </div>
          <div className="bg-gray-900 text-green-400 p-4 rounded font-mono text-sm max-h-96 overflow-y-auto">
            {logs.length === 0 ? (
              <div className="text-gray-500">No logs yet...</div>
            ) : (
              logs.map((log, index) => (
                <div key={index} className="mb-1">
                  {log}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WalletDebugPage;
