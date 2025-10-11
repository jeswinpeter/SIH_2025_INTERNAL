import React, { useState, useEffect } from "react";
import adminService from "../services/admin.service";

interface Admin {
  id: string;
  walletAddress: string;
  email?: string;
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
  profile?: any;
  credentialsCount: number;
  isMainAdmin: boolean;
}

interface Props {
  className?: string;
}

const AdminManagement: React.FC<Props> = ({ className = "" }) => {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAdminAddress, setNewAdminAddress] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [isRemoving, setIsRemoving] = useState<string | null>(null);

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminService.getAdmins();
      setAdmins(response.admins);
    } catch (err: any) {
      console.error("Error fetching admins:", err);
      setError(err.message || "Failed to load admins");
    } finally {
      setLoading(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newAdminAddress.trim()) {
      setError("Wallet address is required");
      return;
    }

    // Validate wallet address format
    if (!/^0x[a-fA-F0-9]{40}$/.test(newAdminAddress.trim())) {
      setError("Invalid wallet address format");
      return;
    }

    try {
      setIsAdding(true);
      setError(null);

      await adminService.addAdmin(newAdminAddress.trim());

      // Reset form and refresh list
      setNewAdminAddress("");
      setShowAddForm(false);
      await fetchAdmins();

      // Show success message (you could use a toast library here)
      alert("Admin added successfully!");
    } catch (err: any) {
      console.error("Error adding admin:", err);
      setError(err.message || "Failed to add admin");
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemoveAdmin = async (walletAddress: string) => {
    if (
      !window.confirm(
        "Are you sure you want to remove admin privileges from this user?"
      )
    ) {
      return;
    }

    try {
      setIsRemoving(walletAddress);
      setError(null);

      await adminService.removeAdmin(walletAddress);

      // Refresh list
      await fetchAdmins();

      // Show success message
      alert("Admin removed successfully!");
    } catch (err: any) {
      console.error("Error removing admin:", err);
      setError(err.message || "Failed to remove admin");
    } finally {
      setIsRemoving(null);
    }
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Never";
    return new Date(dateString).toLocaleDateString();
  };

  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow-sm p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4"></div>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-sm p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          Admin Management
        </h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          {showAddForm ? "Cancel" : "Add Admin"}
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {/* Add Admin Form */}
      {showAddForm && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Add New Admin
          </h3>
          <form onSubmit={handleAddAdmin} className="space-y-4">
            <div>
              <label
                htmlFor="walletAddress"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Wallet Address
              </label>
              <input
                type="text"
                id="walletAddress"
                value={newAdminAddress}
                onChange={(e) => setNewAdminAddress(e.target.value)}
                placeholder="0x..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={isAdding}
              />
              <p className="mt-1 text-sm text-gray-500">
                Enter the wallet address of the user you want to promote to
                admin
              </p>
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={isAdding}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
              >
                {isAdding ? "Adding..." : "Add Admin"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setNewAdminAddress("");
                  setError(null);
                }}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Admins List */}
      <div className="space-y-4">
        {admins.length === 0 ? (
          <div className="text-center py-8 text-gray-500">No admins found</div>
        ) : (
          admins.map((admin) => (
            <div
              key={admin.id}
              className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <div>
                    <p className="font-medium text-gray-900">
                      {formatAddress(admin.walletAddress)}
                      {admin.isMainAdmin && (
                        <span className="ml-2 px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                          Main Admin
                        </span>
                      )}
                    </p>
                    <p className="text-sm text-gray-500">
                      {admin.email || "No email"}
                    </p>
                  </div>
                </div>
                <div className="mt-2 text-sm text-gray-500">
                  <span>Created: {formatDate(admin.createdAt)}</span>
                  <span className="mx-2">•</span>
                  <span>Last login: {formatDate(admin.lastLoginAt)}</span>
                  <span className="mx-2">•</span>
                  <span>Credentials: {admin.credentialsCount}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {/* Status Badge */}
                <span
                  className={`px-2 py-1 text-xs rounded-full ${
                    admin.isActive
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {admin.isActive ? "Active" : "Inactive"}
                </span>

                {/* Remove Button */}
                {!admin.isMainAdmin && (
                  <button
                    onClick={() => handleRemoveAdmin(admin.walletAddress)}
                    disabled={isRemoving === admin.walletAddress}
                    className="px-3 py-1 bg-red-100 text-red-800 rounded text-sm hover:bg-red-200 disabled:opacity-50 transition-colors"
                  >
                    {isRemoving === admin.walletAddress
                      ? "Removing..."
                      : "Remove Admin"}
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Refresh Button */}
      <div className="mt-6 text-center">
        <button
          onClick={fetchAdmins}
          className="text-sm text-blue-600 hover:text-blue-800"
        >
          Refresh List
        </button>
      </div>
    </div>
  );
};

export default AdminManagement;
