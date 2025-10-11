import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  FileCheck,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Eye,
  Shield,
  BarChart3,
} from "lucide-react";
import adminService from "../services/admin.service";
import PlatformStatistics from "../components/PlatformStatistics";
import AdminManagement from "../components/AdminManagement";
import { toast } from "react-hot-toast";

interface AdminStats {
  totalInstitutions: number;
  pendingVerifications: number;
  approvedInstitutions: number;
  rejectedApplications: number;
  totalCredentialsIssued: number;
  activeUsers: number;
}

interface PendingInstitution {
  id: string;
  name: string;
  email: string;
  contactPerson: string;
  submittedAt: string;
  verificationStatus: string;
  documentsCount?: number;
}

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<
    "overview" | "admins" | "analytics"
  >("overview");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [pendingInstitutions, setPendingInstitutions] = useState<
    PendingInstitution[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      // Load admin stats and pending institutions
      const [statsData, institutionsData] = await Promise.all([
        adminService.getDashboardStats(),
        adminService.getPendingInstitutions(),
      ]);

      setStats(statsData);
      setPendingInstitutions(institutionsData);
    } catch (error: any) {
      console.error("Failed to load admin dashboard data:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const handleViewInstitution = (institutionId: string) => {
    navigate(`/admin/institutions/${institutionId}`);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusBadge = (status: string) => {
    const statusStyles = {
      pending: "bg-yellow-100 text-yellow-800",
      approved: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
      under_review: "bg-blue-100 text-blue-800",
    };

    const icons = {
      pending: <Clock className="h-4 w-4" />,
      approved: <CheckCircle className="h-4 w-4" />,
      rejected: <XCircle className="h-4 w-4" />,
      under_review: <Eye className="h-4 w-4" />,
    };

    const style =
      statusStyles[status as keyof typeof statusStyles] ||
      "bg-gray-100 text-gray-800";
    const icon = icons[status as keyof typeof icons] || (
      <AlertTriangle className="h-4 w-4" />
    );

    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${style}`}
      >
        {icon}
        <span className="ml-1 capitalize">{status.replace("_", " ")}</span>
      </span>
    );
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <>
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      Total Institutions
                    </p>
                    <p className="text-3xl font-bold text-blue-600">
                      {stats?.totalInstitutions || 0}
                    </p>
                  </div>
                  <Building2 className="h-8 w-8 text-blue-600" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      Pending Verifications
                    </p>
                    <p className="text-3xl font-bold text-orange-600">
                      {stats?.pendingVerifications || 0}
                    </p>
                  </div>
                  <Clock className="h-8 w-8 text-orange-600" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      Approved Institutions
                    </p>
                    <p className="text-3xl font-bold text-green-600">
                      {stats?.approvedInstitutions || 0}
                    </p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      Credentials Issued
                    </p>
                    <p className="text-3xl font-bold text-purple-600">
                      {stats?.totalCredentialsIssued || 0}
                    </p>
                  </div>
                  <FileCheck className="h-8 w-8 text-purple-600" />
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <button
                onClick={() => navigate("/admin/institutions")}
                className="bg-white rounded-lg shadow p-6 text-left hover:shadow-md transition-shadow"
              >
                <Building2 className="h-8 w-8 text-blue-600 mb-3" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Manage Institutions
                </h3>
                <p className="text-gray-600">
                  Review applications, authorize institutions, and manage
                  verifications
                </p>
              </button>

              <button
                onClick={() => setActiveTab("admins")}
                className="bg-white rounded-lg shadow p-6 text-left hover:shadow-md transition-shadow"
              >
                <Shield className="h-8 w-8 text-green-600 mb-3" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Admin Management
                </h3>
                <p className="text-gray-600">
                  Manage admin users and access permissions
                </p>
              </button>

              <button
                onClick={() => setActiveTab("analytics")}
                className="bg-white rounded-lg shadow p-6 text-left hover:shadow-md transition-shadow"
              >
                <BarChart3 className="h-8 w-8 text-purple-600 mb-3" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Platform Analytics
                </h3>
                <p className="text-gray-600">
                  View detailed platform statistics and trends
                </p>
              </button>
            </div>

            {/* Pending Institutions */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-medium text-gray-900">
                    Recent Institution Applications
                  </h2>
                  <button
                    onClick={() => navigate("/admin/institutions")}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    View all
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                {pendingInstitutions.length > 0 ? (
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Institution
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Contact Person
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Submitted
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Documents
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {pendingInstitutions.map((institution) => (
                        <tr key={institution.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {institution.name}
                              </div>
                              <div className="text-sm text-gray-500">
                                {institution.email}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {institution.contactPerson}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatDate(institution.submittedAt)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {getStatusBadge(institution.verificationStatus)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {institution.documentsCount || 0} files
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <button
                              onClick={() =>
                                handleViewInstitution(institution.id)
                              }
                              className="text-blue-600 hover:text-blue-900"
                            >
                              Review
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="px-6 py-12 text-center">
                    <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No pending applications
                    </h3>
                    <p className="text-gray-600">
                      All institution applications have been processed.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </>
        );
      case "admins":
        return <AdminManagement />;
      case "analytics":
        return <PlatformStatistics />;
      default:
        return null;
    }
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
          <div className="py-6">
            <h1 className="text-3xl font-bold text-gray-900">
              Admin Dashboard
            </h1>
            <p className="mt-2 text-gray-600">
              Manage institutions, users, and platform settings
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tab Navigation */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="-mb-px flex space-x-8" aria-label="Tabs">
            <button
              onClick={() => setActiveTab("overview")}
              className={`${
                activeTab === "overview"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              } whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200`}
            >
              <Building2 className="h-5 w-5 inline mr-2" />
              Overview
            </button>
            <button
              onClick={() => setActiveTab("admins")}
              className={`${
                activeTab === "admins"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              } whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200`}
            >
              <Shield className="h-5 w-5 inline mr-2" />
              Admin Management
            </button>
            <button
              onClick={() => setActiveTab("analytics")}
              className={`${
                activeTab === "analytics"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              } whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200`}
            >
              <BarChart3 className="h-5 w-5 inline mr-2" />
              Platform Analytics
            </button>
          </nav>
        </div>

        {/* Tab Content */}
        {renderTabContent()}
      </div>
    </div>
  );
};

export default AdminDashboard;
