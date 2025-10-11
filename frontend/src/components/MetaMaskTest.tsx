import React, { useState } from "react";

const MetaMaskTest: React.FC = () => {
  const [result, setResult] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const testConnection = async () => {
    setLoading(true);
    setResult("");
    try {
      if (!window.ethereum) {
        setResult("❌ MetaMask not found");
        return;
      }

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      setResult(`✅ Connected: ${accounts[0]}`);
    } catch (error: any) {
      setResult(`❌ Connection failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testSimpleSign = async () => {
    setLoading(true);
    setResult("");
    try {
      if (!window.ethereum) {
        setResult("❌ MetaMask not found");
        return;
      }

      const accounts = await window.ethereum.request({
        method: "eth_accounts",
      });

      if (!accounts.length) {
        setResult("❌ No accounts connected");
        return;
      }

      console.log("Requesting signature for simple test message...");
      const signature = await window.ethereum.request({
        method: "personal_sign",
        params: ["Test message for debugging", accounts[0]],
      });

      setResult(`✅ Signature: ${signature.substring(0, 20)}...`);
    } catch (error: any) {
      setResult(`❌ Signature failed: ${error.message} (Code: ${error.code})`);
    } finally {
      setLoading(false);
    }
  };

  const checkMetaMaskInfo = async () => {
    setLoading(true);
    setResult("");
    try {
      if (!window.ethereum) {
        setResult("❌ MetaMask not found");
        return;
      }

      const chainId = await window.ethereum.request({ method: "eth_chainId" });
      const accounts = await window.ethereum.request({
        method: "eth_accounts",
      });

      setResult(
        `📊 Chain: ${chainId} (${parseInt(chainId, 16)}), Accounts: ${
          accounts.length
        }`
      );
    } catch (error: any) {
      setResult(`❌ Info check failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 border border-gray-300 rounded-lg bg-gray-50 m-4">
      <h3 className="text-lg font-bold mb-4">🔧 MetaMask Debug Test</h3>

      <div className="space-y-3">
        <div className="flex gap-2">
          <button
            onClick={testConnection}
            disabled={loading}
            className="px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
          >
            Test Connection
          </button>

          <button
            onClick={checkMetaMaskInfo}
            disabled={loading}
            className="px-3 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 disabled:opacity-50"
          >
            Check Info
          </button>

          <button
            onClick={testSimpleSign}
            disabled={loading}
            className="px-3 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
          >
            Test Simple Sign
          </button>
        </div>

        {loading && (
          <div className="text-blue-600">
            ⏳ Testing... (Check MetaMask popup!)
          </div>
        )}

        {result && (
          <div className="text-sm font-mono bg-white p-2 rounded border">
            {result}
          </div>
        )}
      </div>
    </div>
  );
};

export default MetaMaskTest;
