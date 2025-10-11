import React, { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import Button from "../components/Button";
import {
  Wallet,
  AlertCircle,
  CheckCircle,
  ExternalLink,
  RefreshCw,
} from "lucide-react";

const LoginPage: React.FC = () => {
  const { user, wallet, login, connectWallet } = useAuth();
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>("");

  // Redirect if already logged in
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleConnectWallet = async () => {
    setError(null);
    try {
      await connectWallet();
    } catch (err: any) {
      setError(err.message || "Failed to connect wallet");
    }
  };

  const handleLogin = async () => {
    setError(null);
    setStatusMessage("");
    setIsLoggingIn(true);

    try {
      console.log("LoginPage: Starting login...");
      setStatusMessage("Connecting to MetaMask...");

      // Add a small delay to ensure the status message is shown
      await new Promise((resolve) => setTimeout(resolve, 100));

      await login();
      console.log("LoginPage: Login completed successfully");
      setStatusMessage("Login successful! Redirecting...");
    } catch (err: any) {
      console.error("LoginPage: Login failed:", err);
      setStatusMessage("");

      let errorMessage = err.message || err.toString() || "Login failed";

      // Provide helpful error messages
      if (errorMessage.includes("timed out")) {
        errorMessage +=
          " Make sure MetaMask is unlocked and check for any popup windows.";
      } else if (errorMessage.includes("rejected")) {
        errorMessage =
          "Signature was rejected. Please try again and approve the signature request in MetaMask.";
      } else if (errorMessage.includes("User denied")) {
        errorMessage =
          "Connection rejected. Please try again and approve the connection request in MetaMask.";
      }

      setError(errorMessage);
    } finally {
      console.log("LoginPage: Setting isLoggingIn to false");
      setIsLoggingIn(false);
    }
  };

  const switchToPolygonAmoy = async () => {
    try {
      await window.ethereum?.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0x13882" }], // Polygon Amoy testnet
      });
    } catch (error: any) {
      // If the chain is not added, add it
      if (error.code === 4902) {
        try {
          await window.ethereum?.request({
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
        } catch (addError) {
          console.error("Failed to add network:", addError);
        }
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          <Wallet className="mx-auto h-12 w-12 text-primary-600" />
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Connect Your Wallet
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Sign in to SkillMaash using your MetaMask wallet
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          {/* Status Message */}
          {statusMessage && (
            <div className="mb-6 rounded-md bg-blue-50 p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <RefreshCw className="h-5 w-5 text-blue-400 animate-spin" />
                </div>
                <div className="ml-3">
                  <div className="text-sm text-blue-700">{statusMessage}</div>
                  {isLoggingIn && (
                    <div className="mt-2 text-xs text-blue-600">
                      🦊 Check MetaMask for popups or notifications. You may
                      need to click the MetaMask icon in your browser.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="mb-6 rounded-md bg-red-50 p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <AlertCircle className="h-5 w-5 text-red-400" />
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">
                    Connection Error
                  </h3>
                  <div className="mt-2 text-sm text-red-700">{error}</div>
                </div>
              </div>
            </div>
          )}

          {/* MetaMask Not Detected */}
          {!window.ethereum && (
            <div className="mb-6 rounded-md bg-yellow-50 p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <AlertCircle className="h-5 w-5 text-yellow-400" />
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-yellow-800">
                    MetaMask Required
                  </h3>
                  <div className="mt-2 text-sm text-yellow-700">
                    <p>Please install MetaMask to continue.</p>
                    <a
                      href="https://metamask.io/download/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center mt-2 text-yellow-800 hover:text-yellow-900"
                    >
                      Download MetaMask
                      <ExternalLink className="ml-1 h-4 w-4" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Wallet Status */}
          <div className="space-y-4">
            {/* Connection Status */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center">
                <div
                  className={`h-3 w-3 rounded-full mr-3 ${
                    wallet.isConnected ? "bg-green-500" : "bg-gray-300"
                  }`}
                />
                <span className="text-sm font-medium text-gray-900">
                  Wallet Connection
                </span>
              </div>
              <div className="flex items-center">
                {wallet.isConnected ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-gray-400" />
                )}
              </div>
            </div>

            {/* Network Status */}
            {wallet.isConnected && (
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div
                    className={`h-3 w-3 rounded-full mr-3 ${
                      wallet.isCorrectNetwork ? "bg-green-500" : "bg-yellow-500"
                    }`}
                  />
                  <span className="text-sm font-medium text-gray-900">
                    Network
                  </span>
                </div>
                <div className="flex items-center">
                  {wallet.isCorrectNetwork ? (
                    <span className="text-sm text-green-600">Polygon Amoy</span>
                  ) : (
                    <span className="text-sm text-yellow-600">
                      Wrong Network
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Wallet Address */}
            {wallet.address && (
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="text-sm font-medium text-gray-900 mb-1">
                  Connected Address
                </div>
                <div className="text-sm text-gray-600 font-mono">
                  {wallet.address.slice(0, 6)}...{wallet.address.slice(-4)}
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="mt-6 space-y-4">
            {!wallet.isConnected ? (
              <Button
                onClick={handleConnectWallet}
                className="w-full"
                leftIcon={<Wallet className="h-5 w-5" />}
                disabled={!window.ethereum}
              >
                Connect MetaMask
              </Button>
            ) : !wallet.isCorrectNetwork ? (
              <Button
                onClick={switchToPolygonAmoy}
                className="w-full"
                variant="outline"
                leftIcon={<RefreshCw className="h-5 w-5" />}
              >
                Switch to Polygon Amoy
              </Button>
            ) : (
              <Button
                onClick={handleLogin}
                className="w-full"
                isLoading={isLoggingIn}
                leftIcon={
                  !isLoggingIn ? <CheckCircle className="h-5 w-5" /> : undefined
                }
              >
                {isLoggingIn ? "Signing Message..." : "Sign In with Wallet"}
              </Button>
            )}
          </div>

          {/* Instructions */}
          <div className="mt-6">
            <div className="text-center">
              <p className="text-sm text-gray-500">
                By connecting your wallet, you agree to our{" "}
                <button className="text-primary-600 hover:text-primary-500 underline">
                  Terms of Service
                </button>{" "}
                and{" "}
                <button className="text-primary-600 hover:text-primary-500 underline">
                  Privacy Policy
                </button>
              </p>
            </div>
          </div>

          {/* Help Section */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="text-center">
              <p className="text-sm text-gray-500 mb-3">
                Need help getting started?
              </p>
              <div className="space-y-2">
                <a
                  href="https://metamask.io/faqs/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-sm text-primary-600 hover:text-primary-500"
                >
                  MetaMask Setup Guide
                </a>
                <button className="block text-sm text-primary-600 hover:text-primary-500 underline">
                  How to Get Testnet MATIC
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
