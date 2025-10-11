import React, { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import Button from "../components/Button";
import {
  Wallet,
  AlertCircle,
  CheckCircle,
  ExternalLink,
  RefreshCw,
  Shield,
  Building2,
  User,
  TestTube,
} from "lucide-react";

const LoginPage: React.FC = () => {
  const { user, wallet, login, connectWallet } = useAuth();
  const navigate = useNavigate();
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [showTestingMode, setShowTestingMode] = useState(
    process.env.NODE_ENV === "development"
  );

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

      // Check if it's a backend connectivity issue
      if (
        errorMessage.includes("429") ||
        errorMessage.includes("Too Many Requests") ||
        errorMessage.includes("Network Error") ||
        errorMessage.includes("timeout") ||
        errorMessage.includes("ERR_NETWORK") ||
        errorMessage.includes("ECONNREFUSED")
      ) {
        errorMessage =
          "Backend server is not available. Please use the Testing Mode buttons below or start the backend server.";
      } else if (errorMessage.includes("timed out")) {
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

  // Testing functions for development
  const loginAsTestUser = async (userType: "ADMIN" | "ISSUER" | "STUDENT") => {
    setError(null);
    setStatusMessage("");
    setIsLoggingIn(true);

    try {
      const testUsers = {
        ADMIN: {
          walletAddress: "0x2a8acff1384a2428a40fc96bf5b6051b12086ec0",
          userType: "ADMIN",
          dashboardPath: "/admin",
        },
        ISSUER: {
          walletAddress: "0x1234567890123456789012345678901234567890",
          userType: "ISSUER",
          dashboardPath: "/institution/dashboard",
        },
        STUDENT: {
          walletAddress: "0x9876543210987654321098765432109876543210",
          userType: "STUDENT",
          dashboardPath: "/dashboard",
        },
      };

      const testUser = testUsers[userType];
      setStatusMessage(`Logging in as ${userType}...`);

      // Create complete user object
      const userData = {
        id: `test-${userType.toLowerCase()}-id`,
        walletAddress: testUser.walletAddress,
        userType: testUser.userType as "ADMIN" | "ISSUER" | "STUDENT",
        email: `test-${userType.toLowerCase()}@skillmaash.com`,
        isActive: true,
        createdAt: new Date(),
        lastLoginAt: new Date(),
        profile: {
          id: `profile-${userType.toLowerCase()}-id`,
          userId: `test-${userType.toLowerCase()}-id`,
          firstName: `Test ${userType}`,
          lastName: "User",
          bio: `Sample ${userType} user for testing`,
          isPublic: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      };

      // Clear any existing auth data first
      localStorage.clear();

      // Set up testing mode with all required data
      localStorage.setItem("testing_mode", "true");
      localStorage.setItem("auth_token", "test-token-" + Date.now());
      localStorage.setItem("accessToken", "test-token-" + Date.now()); // For API service
      localStorage.setItem("user_data", JSON.stringify(userData));

      console.log("Test login: Setup complete, navigating immediately...");

      // Navigate immediately and let the page handle authentication
      navigate(testUser.dashboardPath);

      // Force a page reload to ensure clean state
      setTimeout(() => {
        window.location.reload();
      }, 100);
    } catch (err: any) {
      console.error("Test login failed:", err);
      setError(`Failed to login as ${userType}: ${err.message}`);
      setStatusMessage("");
    } finally {
      setIsLoggingIn(false);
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

          {/* Development Testing Mode */}
          {showTestingMode && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              {/* Backend Status Notice */}
              <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="flex items-center">
                  <AlertCircle className="h-4 w-4 text-amber-600 mr-2" />
                  <div className="text-xs text-amber-800">
                    <div className="font-medium">
                      Backend Server Required for Normal Login
                    </div>
                    <div className="mt-1">
                      If you're getting connection errors above, use Testing
                      Mode below to explore all features without a backend
                      server.
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-center mb-4">
                <div className="flex items-center justify-center mb-2">
                  <TestTube className="h-5 w-5 text-purple-600 mr-2" />
                  <h3 className="text-sm font-medium text-purple-800">
                    Development Testing Mode
                  </h3>
                </div>
                <p className="text-xs text-gray-500">
                  Quick login with sample data for testing all features
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3">
                <button
                  onClick={() => loginAsTestUser("ADMIN")}
                  disabled={isLoggingIn}
                  className="flex items-center justify-center px-4 py-3 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
                >
                  <Shield className="h-5 w-5 text-red-600 mr-2" />
                  <div className="text-left">
                    <div className="text-sm font-medium text-red-800">
                      Admin Dashboard
                    </div>
                    <div className="text-xs text-red-600">
                      Manage users, institutions & platform
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => loginAsTestUser("ISSUER")}
                  disabled={isLoggingIn}
                  className="flex items-center justify-center px-4 py-3 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors disabled:opacity-50"
                >
                  <Building2 className="h-5 w-5 text-blue-600 mr-2" />
                  <div className="text-left">
                    <div className="text-sm font-medium text-blue-800">
                      Institution Dashboard
                    </div>
                    <div className="text-xs text-blue-600">
                      Issue credentials & manage students
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => loginAsTestUser("STUDENT")}
                  disabled={isLoggingIn}
                  className="flex items-center justify-center px-4 py-3 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors disabled:opacity-50"
                >
                  <User className="h-5 w-5 text-green-600 mr-2" />
                  <div className="text-left">
                    <div className="text-sm font-medium text-green-800">
                      Student Dashboard
                    </div>
                    <div className="text-xs text-green-600">
                      View & manage your credentials
                    </div>
                  </div>
                </button>
              </div>

              <div className="mt-4 text-center">
                <button
                  onClick={() => setShowTestingMode(false)}
                  className="text-xs text-gray-400 hover:text-gray-600 underline"
                >
                  Hide testing mode
                </button>
              </div>
            </div>
          )}

          {/* Show testing mode toggle for development */}
          {process.env.NODE_ENV === "development" && !showTestingMode && (
            <div className="mt-6 pt-6 border-t border-gray-200 text-center">
              {error && error.includes("Backend server is not available") ? (
                <div className="mb-3 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                  <div className="text-sm text-purple-800 font-medium mb-1">
                    Try Testing Mode Instead
                  </div>
                  <div className="text-xs text-purple-600">
                    Explore all features without needing the backend server
                  </div>
                </div>
              ) : null}
              <button
                onClick={() => setShowTestingMode(true)}
                className={`text-xs hover:underline flex items-center justify-center mx-auto ${
                  error && error.includes("Backend server is not available")
                    ? "text-purple-700 font-medium"
                    : "text-purple-600 hover:text-purple-700"
                }`}
              >
                <TestTube className="h-4 w-4 mr-1" />
                Enable testing mode
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
