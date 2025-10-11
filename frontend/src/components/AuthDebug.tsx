import React from "react";
import { useAuth } from "../contexts/AuthContext";

const AuthDebug: React.FC = () => {
  const { user, wallet } = useAuth();
  const token = localStorage.getItem("accessToken");

  return (
    <div className="fixed top-4 right-4 bg-white border border-gray-300 rounded-lg p-4 shadow-lg z-50 max-w-sm">
      <h3 className="font-bold text-sm mb-2">Auth Debug</h3>
      <div className="text-xs space-y-1">
        <div>
          <strong>User:</strong> {user ? `${user.id.slice(0, 8)}...` : "None"}
        </div>
        <div>
          <strong>Wallet:</strong>{" "}
          {wallet.isConnected
            ? `${wallet.address?.slice(0, 8)}...`
            : "Disconnected"}
        </div>
        <div>
          <strong>Token:</strong> {token ? `${token.slice(0, 20)}...` : "None"}
        </div>
        <div>
          <strong>Authenticated:</strong> {token && user ? "Yes" : "No"}
        </div>
      </div>
    </div>
  );
};

export default AuthDebug;
