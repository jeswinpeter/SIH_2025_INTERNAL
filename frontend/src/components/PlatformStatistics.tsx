import React, { useState, useEffect } from "react";
import adminService from "../services/admin.service";

interface PlatformStats {
  platform: {
    totalUsers: number;
    totalInstitutions: number;
    authorizedInstitutions: number;
    totalCredentials: number;
    activeUsers: number;
    recentLogins: number;
  };
  userTypes: Record<string, number>;
  growth: {
    users: Array<{ month: string; count: number }>;
    institutions: Array<{ month: string; count: number }>;
  };
  blockchain: {
    totalCredentials: number;
    authorizedIssuers: number;
    contractStatus: string;
  };
}

interface Props {
  className?: string;
}

const PlatformStatistics: React.FC<Props> = ({ className = "" }) => {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPlatformStats();
  }, []);

  const fetchPlatformStats = async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await adminService.getPlatformStats();
      setStats(data);
    } catch (err: any) {
      console.error("Error fetching platform statistics:", err);
      setError(err.message || "Failed to load platform statistics");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow-sm p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white rounded-lg shadow-sm p-6 ${className}`}>
        <div className="text-center text-red-600">
          <p className="font-semibold">Error Loading Statistics</p>
          <p className="text-sm mt-1">{error}</p>
          <button
            onClick={fetchPlatformStats}
            className="mt-3 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const calculateGrowthRate = (current: number, previous: number): number => {
    if (previous === 0) return 0;
    return ((current - previous) / previous) * 100;
  };

  // Calculate growth rates using the new data structure
  const institutionGrowthData = stats.growth.institutions;

  const institutionGrowthRate =
    institutionGrowthData.length >= 2
      ? calculateGrowthRate(
          institutionGrowthData[institutionGrowthData.length - 1]?.count || 0,
          institutionGrowthData[institutionGrowthData.length - 2]?.count || 0
        )
      : 0;

  const pendingInstitutions =
    stats.platform.totalInstitutions - stats.platform.authorizedInstitutions;

  return (
    <div className={`bg-white rounded-lg shadow-sm p-6 ${className}`}>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          Platform Statistics
        </h2>
        <button
          onClick={fetchPlatformStats}
          className="text-sm text-blue-600 hover:text-blue-800"
        >
          Refresh
        </button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-md">
              <svg
                className="w-6 h-6 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-blue-600">
                Total Institutions
              </p>
              <p className="text-2xl font-bold text-blue-900">
                {stats.platform.totalInstitutions}
              </p>
              <p className="text-xs text-blue-700">
                +{institutionGrowthRate.toFixed(1)}% from last month
              </p>
            </div>
          </div>
        </div>

        <div className="bg-green-50 p-4 rounded-lg">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-md">
              <svg
                className="w-6 h-6 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-green-600">
                Authorized Institutions
              </p>
              <p className="text-2xl font-bold text-green-900">
                {stats.platform.authorizedInstitutions}
              </p>
              <p className="text-xs text-green-700">
                {stats.platform.totalInstitutions > 0
                  ? (
                      (stats.platform.authorizedInstitutions /
                        stats.platform.totalInstitutions) *
                      100
                    ).toFixed(1)
                  : 0}
                % of total
              </p>
            </div>
          </div>
        </div>

        <div className="bg-purple-50 p-4 rounded-lg">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-md">
              <svg
                className="w-6 h-6 text-purple-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-purple-600">
                Total Credentials
              </p>
              <p className="text-2xl font-bold text-purple-900">
                {stats.platform.totalCredentials.toLocaleString()}
              </p>
              <p className="text-xs text-purple-700">
                On blockchain: {stats.blockchain.totalCredentials}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-orange-50 p-4 rounded-lg">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-md">
              <svg
                className="w-6 h-6 text-orange-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
                />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-orange-600">Total Users</p>
              <p className="text-2xl font-bold text-orange-900">
                {stats.platform.totalUsers.toLocaleString()}
              </p>
              <p className="text-xs text-orange-700">
                Active: {stats.platform.activeUsers}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            User Types
          </h3>
          <div className="space-y-3">
            {Object.entries(stats.userTypes).map(([type, count]) => (
              <div key={type} className="flex items-center justify-between">
                <span className="text-sm text-gray-600">{type}</span>
                <div className="flex items-center">
                  <div className="w-20 bg-gray-200 rounded-full h-2 mr-3">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{
                        width:
                          stats.platform.totalUsers > 0
                            ? `${(count / stats.platform.totalUsers) * 100}%`
                            : "0%",
                      }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {count}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            System Health
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-white rounded border">
              <div>
                <p className="font-medium text-gray-900">
                  Pending Institutions
                </p>
                <p className="text-sm text-gray-600">
                  {pendingInstitutions} awaiting review
                </p>
              </div>
              <div
                className={`px-3 py-1 rounded text-sm font-medium ${
                  pendingInstitutions > 10
                    ? "bg-yellow-100 text-yellow-800"
                    : "bg-green-100 text-green-800"
                }`}
              >
                {pendingInstitutions > 10 ? "Review Needed" : "Good"}
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-white rounded border">
              <div>
                <p className="font-medium text-gray-900">Recent Activity</p>
                <p className="text-sm text-gray-600">
                  {stats.platform.recentLogins} logins (30 days)
                </p>
              </div>
              <div className="px-3 py-1 bg-blue-100 text-blue-800 rounded text-sm font-medium">
                {stats.blockchain.contractStatus}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Growth Chart */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Growth Trend (Last 6 Months)
        </h3>
        <div className="overflow-x-auto">
          <div className="flex items-end space-x-4 h-40 mb-4">
            {institutionGrowthData.slice(-6).map((data, index) => {
              const maxInstitutions = Math.max(
                ...institutionGrowthData.slice(-6).map((d) => d.count)
              );
              const height =
                maxInstitutions > 0 ? (data.count / maxInstitutions) * 120 : 0;
              const month = new Date(data.month).toLocaleDateString("en-US", {
                month: "short",
              });

              return (
                <div key={index} className="flex flex-col items-center">
                  <div className="text-xs text-gray-600 mb-1">{data.count}</div>
                  <div
                    className="bg-blue-500 rounded-t w-8"
                    style={{ height: `${height}px`, minHeight: "4px" }}
                  ></div>
                  <div className="text-xs text-gray-600 mt-1">{month}</div>
                </div>
              );
            })}
          </div>
          <div className="text-center text-sm text-gray-600">
            Institution Growth by Month
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlatformStatistics;
