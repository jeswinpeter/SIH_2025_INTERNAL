import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3,
  Users,
  Award,
  AlertCircle,
  CheckCircle,
  Clock,
  Plus,
  Settings,
  FileText,
  TrendingUp,
  Eye,
  Building,
} from "lucide-react";
import institutionService from "../services/institution.service";
import { Institution, InstitutionAnalytics } from "../types";
import { toast } from "react-hot-toast";

interface AuthorizationStatus {
  isAuthorized: boolean;
  blockchainAuthorized: boolean;
  authorizationRequestedAt?: Date;
  authorizedAt?: Date;
}

const InstitutionDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [institution, setInstitution] = useState<Institution | null>(null);
  const [analytics, setAnalytics] = useState<InstitutionAnalytics | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthorizationStatus | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [requestingAuth, setRequestingAuth] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [profileData, analyticsData, authStatusData] = await Promise.all([
        institutionService.getProfile(),
        institutionService.getAnalytics(),
        institutionService.getAuthorizationStatus(),
      ]);

      setInstitution(profileData);
      setAnalytics(analyticsData);
      setAuthStatus(authStatusData);
    } catch (error: any) {
      console.error("Failed to load dashboard data:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const handleRequestAuthorization = async () => {
    try {
      setRequestingAuth(true);
      await institutionService.requestAuthorization();
      toast.success("Authorization requested successfully!");

      // Reload auth status
      const newAuthStatus = await institutionService.getAuthorizationStatus();
      setAuthStatus(newAuthStatus);
    } catch (error: any) {
      console.error("Failed to request authorization:", error);
      toast.error("Failed to request authorization");
    } finally {
      setRequestingAuth(false);
    }
  };

  const getAuthStatusColor = () => {
    if (!authStatus) return "bg-gray-100 text-gray-800";
    if (authStatus.isAuthorized) return "bg-green-100 text-green-800";
    if (authStatus.authorizationRequestedAt)
      return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  const getAuthStatusText = () => {
    if (!authStatus) return "Unknown";
    if (authStatus.isAuthorized) return "Authorized";
    if (authStatus.authorizationRequestedAt) return "Pending";
    return "Not Requested";
  };

  const getAuthStatusIcon = () => {
    if (!authStatus) return <AlertCircle className="h-5 w-5" />;
    if (authStatus.isAuthorized) return <CheckCircle className="h-5 w-5" />;
    if (authStatus.authorizationRequestedAt)
      return <Clock className="h-5 w-5" />;
    return <AlertCircle className="h-5 w-5" />;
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
              <Building className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {institution?.name || "Institution Dashboard"}
                </h1>
                <p className="text-gray-600">
                  Manage your credentials and view analytics
                </p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => navigate("/institution/profile")}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </button>
              {authStatus?.isAuthorized ? (
                <button
                  onClick={() => navigate("/institution/issue-credential")}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Issue Credential
                </button>
              ) : (
                <button
                  onClick={handleRequestAuthorization}
                  disabled={
                    requestingAuth || !!authStatus?.authorizationRequestedAt
                  }
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {requestingAuth ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  ) : (
                    <CheckCircle className="h-4 w-4 mr-2" />
                  )}
                  {authStatus?.authorizationRequestedAt
                    ? "Authorization Pending"
                    : "Request Authorization"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Authorization Status Banner */}
        {!authStatus?.isAuthorized && (
          <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-md p-4">
            <div className="flex">
              <AlertCircle className="h-5 w-5 text-yellow-400 mr-2" />
              <div>
                <h3 className="text-sm font-medium text-yellow-800">
                  Authorization Required
                </h3>
                <p className="mt-1 text-sm text-yellow-700">
                  You need to be authorized before you can issue credentials.
                  {!authStatus?.authorizationRequestedAt &&
                    ' Click the "Request Authorization" button above to get started.'}
                  {authStatus?.authorizationRequestedAt &&
                    " Your authorization request is pending review."}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Authorization Status */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className={`rounded-md p-3 ${getAuthStatusColor()}`}>
                {getAuthStatusIcon()}
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">
                  Authorization Status
                </p>
                <p className="text-2xl font-semibold text-gray-900">
                  {getAuthStatusText()}
                </p>
              </div>
            </div>
          </div>

          {/* Total Credentials Issued */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="rounded-md bg-blue-100 p-3">
                <Award className="h-5 w-5 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">
                  Total Credentials
                </p>
                <p className="text-2xl font-semibold text-gray-900">
                  {analytics?.totalCredentialsIssued || 0}
                </p>
              </div>
            </div>
          </div>

          {/* Students Served */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="rounded-md bg-green-100 p-3">
                <Users className="h-5 w-5 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">
                  Students Served
                </p>
                <p className="text-2xl font-semibold text-gray-900">
                  {analytics?.studentsServed || 0}
                </p>
              </div>
            </div>
          </div>

          {/* Recent Issuances */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="rounded-md bg-purple-100 p-3">
                <TrendingUp className="h-5 w-5 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">
                  Recent Issuances
                </p>
                <p className="text-2xl font-semibold text-gray-900">
                  {analytics?.recentIssuances || 0}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium text-gray-900">
                  Issue New Credential
                </h3>
                <p className="text-sm text-gray-500">
                  Create and issue a new digital credential
                </p>
              </div>
              <button
                onClick={() => navigate("/institution/issue-credential")}
                disabled={!authStatus?.isAuthorized}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus className="h-4 w-4 mr-2" />
                Issue
              </button>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium text-gray-900">
                  View Issued Credentials
                </h3>
                <p className="text-sm text-gray-500">
                  See all credentials you've issued
                </p>
              </div>
              <button
                onClick={() => navigate("/institution/issued-credentials")}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <Eye className="h-4 w-4 mr-2" />
                View
              </button>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium text-gray-900">
                  Analytics & Reports
                </h3>
                <p className="text-sm text-gray-500">
                  View detailed analytics and reports
                </p>
              </div>
              <button
                onClick={() => navigate("/institution/analytics")}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <BarChart3 className="h-4 w-4 mr-2" />
                View
              </button>
            </div>
          </div>
        </div>

        {/* Credentials by Type */}
        {analytics?.credentialsByType &&
          Object.keys(analytics.credentialsByType).length > 0 && (
            <div className="bg-white rounded-lg shadow p-6 mb-8">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Credentials by Type
              </h3>
              <div className="space-y-3">
                {Object.entries(analytics.credentialsByType).map(
                  ([type, count]) => (
                    <div
                      key={type}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center">
                        <FileText className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-sm font-medium text-gray-900">
                          {type}
                        </span>
                      </div>
                      <span className="text-sm text-gray-500">
                        {count} credentials
                      </span>
                    </div>
                  )
                )}
              </div>
            </div>
          )}

        {/* Institution Info */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Institution Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Name</p>
              <p className="text-sm text-gray-900">{institution?.name}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Email</p>
              <p className="text-sm text-gray-900">{institution?.email}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">
                Contact Person
              </p>
              <p className="text-sm text-gray-900">
                {institution?.contactPerson}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">
                Registration Date
              </p>
              <p className="text-sm text-gray-900">
                {institution?.createdAt
                  ? new Date(institution.createdAt).toLocaleDateString()
                  : "N/A"}
              </p>
            </div>
            {institution?.website && (
              <div>
                <p className="text-sm font-medium text-gray-500">Website</p>
                <a
                  href={institution.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  {institution.website}
                </a>
              </div>
            )}
            {institution?.address && (
              <div>
                <p className="text-sm font-medium text-gray-500">Address</p>
                <p className="text-sm text-gray-900">{institution.address}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstitutionDashboard;
