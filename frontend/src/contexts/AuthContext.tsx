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
        if (authService.isAuthenticated()) {
          const userData = await authService.getProfile();
          setUser(userData);
        }
      } catch (error) {
        console.error("Auth check error:", error);
        authService.logout();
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
          const accounts = await window.ethereum.request({
            method: "eth_accounts",
          });
          const chainId = await window.ethereum.request({
            method: "eth_chainId",
          });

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

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      const chainId = await window.ethereum.request({ method: "eth_chainId" });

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
      await authService.logout();
      setUser(null);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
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
