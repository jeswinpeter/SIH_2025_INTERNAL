import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { User, WalletState } from "../types";
import authService from "../services/auth.service";

interface AuthContextType {
  user: User | null;
  wallet: WalletState;
  isLoading: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  connectWallet: () => Promise<void>;
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [wallet, setWallet] = useState<WalletState>({
    isConnected: false,
    address: null,
    chainId: null,
    isCorrectNetwork: false,
  });
  const [isLoading, setIsLoading] = useState(true);

  // Check if user is authenticated on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        console.log("AuthContext: Starting auth check...");

        // Priority 1: Check for testing mode
        const isTestingMode = localStorage.getItem("testing_mode") === "true";

        if (isTestingMode) {
          console.log("AuthContext: Testing mode detected");
          const testUserData = localStorage.getItem("user_data");
          const authToken =
            localStorage.getItem("auth_token") ||
            localStorage.getItem("accessToken");

          if (testUserData && authToken) {
            try {
              const userData = JSON.parse(testUserData);
              console.log("AuthContext: Loading test user:", userData);
              setUser(userData);
              setIsLoading(false);
              return;
            } catch (e) {
              console.error("AuthContext: Error parsing test user data:", e);
            }
          } else {
            console.log("AuthContext: Testing mode but missing data");
          }
        }

        // Priority 2: Check normal authentication
        if (authService.isAuthenticated()) {
          console.log("AuthContext: User is authenticated, getting profile...");
          const userData = await authService.getProfile();
          console.log("AuthContext: Got user data:", userData);
          setUser(userData);
        } else {
          console.log("AuthContext: User is not authenticated");
          setUser(null);
        }
      } catch (error) {
        console.error("AuthContext: Auth check error:", error);
        const isTestingMode = localStorage.getItem("testing_mode") === "true";
        if (!isTestingMode) {
          authService.logout();
        }
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Check wallet connection on mount
  useEffect(() => {
    const checkWallet = async () => {
      if (window.ethereum) {
        try {
          const accounts = (await Promise.race([
            window.ethereum.request({
              method: "eth_accounts",
            }),
            new Promise((_, reject) =>
              setTimeout(
                () => reject(new Error("Initial wallet check timeout")),
                5000
              )
            ),
          ])) as string[];

          const chainId = (await Promise.race([
            window.ethereum.request({
              method: "eth_chainId",
            }),
            new Promise((_, reject) =>
              setTimeout(
                () => reject(new Error("Initial chain check timeout")),
                5000
              )
            ),
          ])) as string;

          setWallet({
            isConnected: accounts.length > 0,
            address: accounts[0] || null,
            chainId: parseInt(chainId, 16),
            isCorrectNetwork: parseInt(chainId, 16) === 80002, // Polygon Amoy testnet
          });
        } catch (error) {
          console.error("Wallet check error:", error);
        }
      }
    };

    checkWallet();

    // Listen for account changes
    if (window.ethereum) {
      const handleAccountsChanged = (accounts: string[]) => {
        setWallet((prev) => ({
          ...prev,
          isConnected: accounts.length > 0,
          address: accounts[0] || null,
        }));

        // If user disconnects wallet, logout
        if (accounts.length === 0) {
          logout();
        }
      };

      const handleChainChanged = (chainId: string) => {
        setWallet((prev) => ({
          ...prev,
          chainId: parseInt(chainId, 16),
          isCorrectNetwork: parseInt(chainId, 16) === 80002,
        }));
      };

      window.ethereum.on("accountsChanged", handleAccountsChanged);
      window.ethereum.on("chainChanged", handleChainChanged);

      return () => {
        window.ethereum?.removeListener(
          "accountsChanged",
          handleAccountsChanged
        );
        window.ethereum?.removeListener("chainChanged", handleChainChanged);
      };
    }
  }, []);

  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        throw new Error("MetaMask is not installed");
      }

      const accounts = (await Promise.race([
        window.ethereum.request({
          method: "eth_requestAccounts",
        }),
        new Promise((_, reject) =>
          setTimeout(
            () =>
              reject(
                new Error(
                  "MetaMask connection timeout - please check if MetaMask is unlocked"
                )
              ),
            10000
          )
        ),
      ])) as string[];

      const chainId = (await Promise.race([
        window.ethereum.request({ method: "eth_chainId" }),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error("Network check timeout")), 5000)
        ),
      ])) as string;

      setWallet({
        isConnected: accounts.length > 0,
        address: accounts[0] || null,
        chainId: parseInt(chainId, 16),
        isCorrectNetwork: parseInt(chainId, 16) === 80002,
      });
    } catch (error) {
      console.error("Connect wallet error:", error);
      throw error;
    }
  };

  const login = async () => {
    try {
      console.log("AuthContext: Starting login process...");
      setIsLoading(true);
      const userData = await authService.loginWithMetaMask();
      console.log(
        "AuthContext: Login successful, setting user data:",
        userData
      );
      setUser(userData);
    } catch (error) {
      console.error("AuthContext: Login error:", error);
      throw error;
    } finally {
      console.log(
        "AuthContext: Login process finished, setting loading to false"
      );
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      console.log("AuthContext: Logging out...");
      const isTestingMode = localStorage.getItem("testing_mode") === "true";

      if (isTestingMode) {
        console.log("AuthContext: Clearing testing mode data");
        localStorage.removeItem("testing_mode");
        localStorage.removeItem("auth_token");
        localStorage.removeItem("user_data");
        localStorage.removeItem("accessToken");
      } else {
        await authService.logout();
      }

      setUser(null);
    } catch (error) {
      console.error("AuthContext: Logout error:", error);
      setUser(null);
    }
  };

  const updateUser = (updatedUser: User) => {
    console.log("AuthContext: updateUser called with:", updatedUser);
    setUser(updatedUser);
    setIsLoading(false); // Ensure loading is false when user is set
  };

  const value: AuthContextType = {
    user,
    wallet,
    isLoading,
    login,
    logout,
    connectWallet,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
