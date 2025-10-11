import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Award,
  Eye,
  ExternalLink,
  Calendar,
  User,
  Mail,
  BookOpen,
  Filter,
  Search,
  RefreshCw,
  Plus,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";
import institutionService from "../services/institution.service";
import { toast } from "react-hot-toast";

interface IssuedCredential {
  id: string;
  credentialHash: string;
  holderAddress: string;
  metadata: any;
  blockchainTxHash?: string;
  isRevoked: boolean;
  createdAt: string;
  holder?: {
    walletAddress: string;
    profile?: {
      firstName?: string;
      lastName?: string;
    };
  };
}

const IssuedCredentialsPage: React.FC = () => {
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState<IssuedCredential[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCredentials, setTotalCredentials] = useState(0);

  useEffect(() => {
    loadCredentials();
  }, [currentPage, filterType]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadCredentials = async () => {
    try {
      setLoading(true);
      const response = await institutionService.getIssuedCredentials({
        page: currentPage,
        limit: 10,
        credentialType: filterType || undefined,
      });

      setCredentials(response.credentials);
      setTotalPages(response.pagination?.totalPages || 1);
      setTotalCredentials(response.pagination?.total || 0);
    } catch (error: any) {
      console.error("Failed to load credentials:", error);
      toast.error("Failed to load credentials");
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadCredentials();
    setRefreshing(false);
    toast.success("Credentials refreshed");
  };

  const filteredCredentials = credentials.filter((credential) => {
    const searchLower = searchTerm.toLowerCase();
    const studentName = credential.metadata?.student?.name?.toLowerCase() || "";
    const credentialTitle = credential.metadata?.title?.toLowerCase() || "";
    const courseName = credential.metadata?.course?.name?.toLowerCase() || "";

    return (
      studentName.includes(searchLower) ||
      credentialTitle.includes(searchLower) ||
      courseName.includes(searchLower) ||
      credential.holderAddress.toLowerCase().includes(searchLower)
    );
  });

  const getStatusBadge = (credential: IssuedCredential) => {
    if (credential.isRevoked) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
          <XCircle className="h-3 w-3 mr-1" />
          Revoked
        </span>
      );
    }

    if (credential.blockchainTxHash) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
          <CheckCircle className="h-3 w-3 mr-1" />
          On Blockchain
        </span>
      );
    }

    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
        <Clock className="h-3 w-3 mr-1" />
        Pending
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const handleViewCredential = (credential: IssuedCredential) => {
    // Navigate to credential detail view or open modal
    navigate(`/credentials/${credential.id}`);
  };

  const handleViewOnBlockchain = (txHash: string) => {
    // Open blockchain explorer in new tab
    const explorerUrl = `https://etherscan.io/tx/${txHash}`;
    window.open(explorerUrl, "_blank");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <Award className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Issued Credentials
                </h1>
                <p className="text-gray-600">
                  {totalCredentials} credentials issued
                </p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`}
                />
                Refresh
              </button>
              <button
                onClick={() => navigate("/institution/issue-credential")}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Issue New
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by student name, credential title, or wallet address..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            <div className="sm:w-48">
              <div className="relative">
                <Filter className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <select
                  value={filterType}
                  onChange={(e) => {
                    setFilterType(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">All Types</option>
                  <option value="degree">Degree</option>
                  <option value="diploma">Diploma</option>
                  <option value="certificate">Certificate</option>
                  <option value="skill">Skill</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Credentials List */}
        {filteredCredentials.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <Award className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No credentials found
            </h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || filterType
                ? "No credentials match your search criteria."
                : "You haven't issued any credentials yet."}
            </p>
            {!searchTerm && !filterType && (
              <button
                onClick={() => navigate("/institution/issue-credential")}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Issue Your First Credential
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredCredentials.map((credential) => (
              <div
                key={credential.id}
                className="bg-white rounded-lg shadow p-6"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      <h3 className="text-lg font-medium text-gray-900">
                        {credential.metadata?.title || "Untitled Credential"}
                      </h3>
                      {getStatusBadge(credential)}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm text-gray-600">
                      <div className="flex items-center">
                        <User className="h-4 w-4 mr-2 text-gray-400" />
                        <span>
                          {credential.metadata?.student?.name ||
                            credential.holder?.profile?.firstName +
                              " " +
                              credential.holder?.profile?.lastName ||
                            "Unknown Student"}
                        </span>
                      </div>

                      {credential.metadata?.student?.email && (
                        <div className="flex items-center">
                          <Mail className="h-4 w-4 mr-2 text-gray-400" />
                          <span>{credential.metadata.student.email}</span>
                        </div>
                      )}

                      {credential.metadata?.course?.name && (
                        <div className="flex items-center">
                          <BookOpen className="h-4 w-4 mr-2 text-gray-400" />
                          <span>{credential.metadata.course.name}</span>
                        </div>
                      )}

                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                        <span>Issued {formatDate(credential.createdAt)}</span>
                      </div>

                      <div className="flex items-center md:col-span-2">
                        <User className="h-4 w-4 mr-2 text-gray-400" />
                        <span className="font-mono text-xs">
                          {credential.holderAddress.slice(0, 6)}...
                          {credential.holderAddress.slice(-4)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex space-x-2 ml-4">
                    <button
                      onClick={() => handleViewCredential(credential)}
                      className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </button>

                    {credential.blockchainTxHash && (
                      <button
                        onClick={() =>
                          handleViewOnBlockchain(credential.blockchainTxHash!)
                        }
                        className="inline-flex items-center px-3 py-2 border border-blue-300 rounded-md shadow-sm text-sm font-medium text-blue-700 bg-blue-50 hover:bg-blue-100"
                      >
                        <ExternalLink className="h-4 w-4 mr-1" />
                        Blockchain
                      </button>
                    )}
                  </div>
                </div>

                {credential.metadata?.description && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <p className="text-sm text-gray-600">
                      {credential.metadata.description}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white rounded-lg shadow p-4 mt-6">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Showing page {currentPage} of {totalPages}
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default IssuedCredentialsPage;
