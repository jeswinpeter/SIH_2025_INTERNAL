import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import credentialService from "../services/credential.service";
import { Credential } from "../types";
import Button from "../components/Button";
import LoadingSpinner from "../components/LoadingSpinner";
import CredentialQRCode from "../components/CredentialQRCode";
import { FileText, Download, Shield, Calendar, User, Hash } from "lucide-react";

const MyCredentialsPage: React.FC = () => {
  const { user } = useAuth();
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCredential, setSelectedCredential] =
    useState<Credential | null>(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const fetchCredentials = async () => {
      if (!user?.walletAddress) {
        console.log("No user or wallet address available");
        return;
      }

      try {
        setLoading(true);
        setError(null);
        console.log("User object:", user);
        console.log("Making credentials request...");
        const response = await credentialService.getUserCredentials();
        console.log("Credentials response:", response);
        setCredentials(response.credentials || []);
      } catch (error: any) {
        console.error("Error fetching credentials:", error);
        setError(error.message || "Failed to fetch credentials");
      } finally {
        setLoading(false);
      }
    };

    fetchCredentials();
  }, [user]);

  const fetchMyCredentials = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await credentialService.getUserCredentials();
      setCredentials(response.credentials || []);
    } catch (error: any) {
      setError(error.message || "Failed to fetch credentials");
      console.error("Error fetching credentials:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCredential = async (credentialId: string) => {
    try {
      // TODO: Implement download functionality when available in credential service
      console.log("Download requested for credential:", credentialId);
      setError("Download functionality coming soon");
    } catch (error: any) {
      setError(error.message || "Failed to download credential");
      console.error("Error downloading credential:", error);
    }
  };

  const handleViewCredential = (credential: Credential) => {
    setSelectedCredential(credential);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedCredential(null);
  };

  const filteredCredentials = credentials.filter(
    (credential: Credential) =>
      credential.metadata.course
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      credential.metadata.institution
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      credential.metadata.credentialType
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      credential.metadata.studentName
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase())
  );

  if (!user?.walletAddress) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Authentication Required
          </h2>
          <p className="text-gray-600 mb-6">
            Please log in with your wallet to view your credentials.
          </p>
          <div className="space-y-3">
            <Button
              variant="primary"
              onClick={() => (window.location.href = "/login")}
            >
              Login with MetaMask
            </Button>
            <div className="text-sm text-gray-500">
              Note: Tokens expire after 24 hours. If you were previously logged
              in, please login again.
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          My Credentials
        </h1>
        <p className="text-gray-600">
          View and manage your blockchain-verified credentials
        </p>
      </div>

      {/* Search and Filters */}
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search credentials by course, institution, or type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <Button
            variant="secondary"
            onClick={fetchMyCredentials}
            disabled={loading}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-12">
          <LoadingSpinner />
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg
                className="h-5 w-5 text-red-400"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">
                Error loading credentials
              </h3>
              <p className="text-sm text-red-700 mt-1">{error}</p>
              {error.includes("401") ||
              error.includes("token") ||
              error.includes("authentication") ? (
                <div className="mt-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => (window.location.href = "/login")}
                  >
                    Go to Login
                  </Button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* Credentials Grid */}
      {!loading && !error && (
        <>
          {filteredCredentials.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                {searchTerm
                  ? "No matching credentials found"
                  : "No credentials yet"}
              </h3>
              <p className="text-gray-600 mb-6">
                {searchTerm
                  ? "Try adjusting your search terms"
                  : "Your verified credentials will appear here once you earn them."}
              </p>
              {searchTerm && (
                <Button variant="secondary" onClick={() => setSearchTerm("")}>
                  Clear Search
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCredentials.map((credential: Credential) => (
                <div
                  key={credential.id}
                  className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-800 mb-2">
                          {credential.metadata.course || "Certificate"}
                        </h3>
                        <p className="text-sm text-gray-600 mb-2">
                          <User className="w-4 h-4 inline mr-1" />
                          {credential.metadata.institution ||
                            "Unknown Institution"}
                        </p>
                        <p className="text-sm text-gray-500">
                          <Calendar className="w-4 h-4 inline mr-1" />
                          Issued:{" "}
                          {credential.metadata.completionDate
                            ? new Date(
                                credential.metadata.completionDate
                              ).toLocaleDateString()
                            : new Date(
                                credential.createdAt
                              ).toLocaleDateString()}
                        </p>
                      </div>
                      {credential.blockchainTxHash && (
                        <div className="flex-shrink-0 ml-4">
                          <div
                            className="w-3 h-3 bg-green-500 rounded-full"
                            title="Blockchain Verified"
                          />
                        </div>
                      )}
                    </div>

                    {credential.metadata.description && (
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                        {credential.metadata.description}
                      </p>
                    )}

                    {credential.metadata.skills &&
                      credential.metadata.skills.length > 0 && (
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1">
                            {credential.metadata.skills
                              .slice(0, 3)
                              .map((skill, index) => (
                                <span
                                  key={index}
                                  className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full"
                                >
                                  {skill}
                                </span>
                              ))}
                            {credential.metadata.skills.length > 3 && (
                              <span className="inline-block bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">
                                +{credential.metadata.skills.length - 3} more
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                    <div className="flex space-x-2">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleViewCredential(credential)}
                        className="flex-1"
                      >
                        <FileText className="w-4 h-4 mr-1" />
                        View Details
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleDownloadCredential(credential.id)}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>

                    {/* QR Code for verification */}
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <CredentialQRCode
                        credentialHash={
                          credential.blockchainTxHash || credential.id
                        }
                        credentialId={credential.id}
                        size={64}
                        showModal={true}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Credential Detail Modal */}
      {showModal && selectedCredential && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-2xl font-bold text-gray-800">
                  {selectedCredential.metadata.course || "Certificate"}
                </h2>
                <button
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                    Description
                  </h3>
                  <p className="text-gray-800 mt-1">
                    {selectedCredential.metadata.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                      Institution
                    </h3>
                    <p className="text-gray-800 mt-1">
                      {selectedCredential.metadata.institution || "N/A"}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                      Student
                    </h3>
                    <p className="text-gray-800 mt-1">
                      {selectedCredential.metadata.studentName || "N/A"}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                      Completion Date
                    </h3>
                    <p className="text-gray-800 mt-1">
                      {selectedCredential.metadata.completionDate
                        ? new Date(
                            selectedCredential.metadata.completionDate
                          ).toLocaleDateString()
                        : new Date(
                            selectedCredential.createdAt
                          ).toLocaleDateString()}
                    </p>
                  </div>
                  {selectedCredential.metadata.credentialType && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                        Type
                      </h3>
                      <p className="text-gray-800 mt-1">
                        {selectedCredential.metadata.credentialType}
                      </p>
                    </div>
                  )}
                  {selectedCredential.metadata.grade && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                        Grade
                      </h3>
                      <p className="text-gray-800 mt-1">
                        {selectedCredential.metadata.grade}
                      </p>
                    </div>
                  )}
                  {selectedCredential.metadata.credits && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                        Credits
                      </h3>
                      <p className="text-gray-800 mt-1">
                        {selectedCredential.metadata.credits}
                      </p>
                    </div>
                  )}
                </div>

                {selectedCredential.metadata.skills &&
                  selectedCredential.metadata.skills.length > 0 && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-2">
                        Skills
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {selectedCredential.metadata.skills.map(
                          (skill, index) => (
                            <span
                              key={index}
                              className="inline-block bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full"
                            >
                              {skill}
                            </span>
                          )
                        )}
                      </div>
                    </div>
                  )}

                {selectedCredential.blockchainTxHash && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                      Blockchain Verification
                    </h3>
                    <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center mb-2">
                        <Shield className="w-5 h-5 text-green-600 mr-2" />
                        <span className="text-green-800 font-medium">
                          Verified on Blockchain
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center text-sm">
                          <Hash className="w-4 h-4 text-gray-500 mr-2" />
                          <span className="text-gray-600">Transaction:</span>
                          <code className="ml-2 text-xs bg-gray-100 px-2 py-1 rounded font-mono">
                            {selectedCredential.blockchainTxHash}
                          </code>
                          <button
                            onClick={() =>
                              navigator.clipboard.writeText(
                                selectedCredential.blockchainTxHash || ""
                              )
                            }
                            className="ml-2 text-xs text-blue-600 hover:text-blue-800 underline"
                            title="Copy for verification"
                          >
                            Copy
                          </button>
                        </div>
                        <div className="flex items-center text-sm">
                          <Hash className="w-4 h-4 text-gray-500 mr-2" />
                          <span className="text-gray-600">Credential ID:</span>
                          <code className="ml-2 text-xs bg-gray-100 px-2 py-1 rounded font-mono">
                            {selectedCredential.id}
                          </code>
                          <button
                            onClick={() =>
                              navigator.clipboard.writeText(
                                selectedCredential.id || ""
                              )
                            }
                            className="ml-2 text-xs text-blue-600 hover:text-blue-800 underline"
                            title="Copy for verification"
                          >
                            Copy
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* QR Code for verification */}
                <div>
                  <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-3">
                    QR Code Verification
                  </h3>
                  <div className="flex flex-col sm:flex-row gap-4 items-start">
                    <CredentialQRCode
                      credentialHash={
                        selectedCredential.blockchainTxHash ||
                        selectedCredential.id
                      }
                      credentialId={selectedCredential.id}
                      size={128}
                      className="self-center sm:self-start"
                    />
                    <div className="flex-1">
                      <p className="text-sm text-gray-600 mb-2">
                        Scan this QR code with any QR code reader to instantly
                        verify this credential.
                      </p>
                      <p className="text-xs text-gray-500">
                        The QR code contains a verification link that will open
                        in a browser and automatically validate this credential
                        on the blockchain.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex space-x-3 mt-8">
                <Button
                  variant="primary"
                  onClick={() =>
                    handleDownloadCredential(selectedCredential.id)
                  }
                  className="flex-1"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download Credential
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    // Navigate to verify page with pre-filled hash
                    window.open(
                      `/verify?hash=${
                        selectedCredential.blockchainTxHash ||
                        selectedCredential.id
                      }`,
                      "_blank"
                    );
                  }}
                >
                  <Shield className="w-4 h-4 mr-2" />
                  Verify
                </Button>
                <Button variant="secondary" onClick={closeModal}>
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyCredentialsPage;
