import React from "react";
import { useAuth } from "../contexts/AuthContext";
import { Navigate } from "react-router-dom";
import { Award, Users, Building2, TrendingUp } from "lucide-react";

const DashboardPage: React.FC = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const stats = [
    {
      name: "Total Credentials",
      value: "0",
      icon: Award,
      color: "bg-blue-500",
    },
    {
      name: "Active Students",
      value: "0",
      icon: Users,
      color: "bg-green-500",
    },
    {
      name: "Institutions",
      value: "1",
      icon: Building2,
      color: "bg-purple-500",
    },
    {
      name: "Verification Rate",
      value: "100%",
      icon: TrendingUp,
      color: "bg-orange-500",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user.profile?.firstName || "User"}!
          </h1>
          <p className="text-gray-600 mt-2">
            Here's what's happening with your credentials today.
          </p>
        </div>

        {/* User Info Card */}
        <div className="bg-white overflow-hidden shadow rounded-lg mb-8">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-20 w-20 rounded-full bg-primary-100 flex items-center justify-center">
                  <span className="text-2xl font-semibold text-primary-600">
                    {user.profile?.firstName
                      ? user.profile.firstName[0]
                      : user.walletAddress[2]}
                  </span>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    User Type
                  </dt>
                  <dd className="text-lg font-medium text-gray-900 capitalize">
                    {user.userType.toLowerCase()}
                  </dd>
                </dl>
                <dl className="mt-2">
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Wallet Address
                  </dt>
                  <dd className="text-sm text-gray-900 font-mono">
                    {user.walletAddress}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          {stats.map((stat) => (
            <div
              key={stat.name}
              className="bg-white overflow-hidden shadow rounded-lg"
            >
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div
                      className={`h-8 w-8 rounded-md ${stat.color} flex items-center justify-center`}
                    >
                      <stat.icon className="h-5 w-5 text-white" />
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        {stat.name}
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {stat.value}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
              Quick Actions
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {user.userType === "STUDENT" && (
                <>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-primary-500 transition-colors cursor-pointer">
                    <Award className="h-8 w-8 text-gray-400 mb-2" />
                    <h4 className="text-sm font-medium text-gray-900">
                      View Credentials
                    </h4>
                    <p className="text-sm text-gray-500">
                      See all your earned credentials
                    </p>
                  </div>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-primary-500 transition-colors cursor-pointer">
                    <Users className="h-8 w-8 text-gray-400 mb-2" />
                    <h4 className="text-sm font-medium text-gray-900">
                      Verify Credential
                    </h4>
                    <p className="text-sm text-gray-500">
                      Verify someone else's credential
                    </p>
                  </div>
                </>
              )}

              {user.userType === "ISSUER" && (
                <>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-primary-500 transition-colors cursor-pointer">
                    <Award className="h-8 w-8 text-gray-400 mb-2" />
                    <h4 className="text-sm font-medium text-gray-900">
                      Issue Credential
                    </h4>
                    <p className="text-sm text-gray-500">
                      Create a new credential for a student
                    </p>
                  </div>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-primary-500 transition-colors cursor-pointer">
                    <Building2 className="h-8 w-8 text-gray-400 mb-2" />
                    <h4 className="text-sm font-medium text-gray-900">
                      Institution Profile
                    </h4>
                    <p className="text-sm text-gray-500">
                      Manage your institution settings
                    </p>
                  </div>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-primary-500 transition-colors cursor-pointer">
                    <TrendingUp className="h-8 w-8 text-gray-400 mb-2" />
                    <h4 className="text-sm font-medium text-gray-900">
                      Analytics
                    </h4>
                    <p className="text-sm text-gray-500">
                      View credential issuance statistics
                    </p>
                  </div>
                </>
              )}

              {user.userType === "ADMIN" && (
                <>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-primary-500 transition-colors cursor-pointer">
                    <Building2 className="h-8 w-8 text-gray-400 mb-2" />
                    <h4 className="text-sm font-medium text-gray-900">
                      Manage Institutions
                    </h4>
                    <p className="text-sm text-gray-500">
                      Authorize and manage institutions
                    </p>
                  </div>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-primary-500 transition-colors cursor-pointer">
                    <Users className="h-8 w-8 text-gray-400 mb-2" />
                    <h4 className="text-sm font-medium text-gray-900">
                      User Management
                    </h4>
                    <p className="text-sm text-gray-500">
                      Manage platform users
                    </p>
                  </div>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-primary-500 transition-colors cursor-pointer">
                    <TrendingUp className="h-8 w-8 text-gray-400 mb-2" />
                    <h4 className="text-sm font-medium text-gray-900">
                      Platform Stats
                    </h4>
                    <p className="text-sm text-gray-500">
                      View platform-wide statistics
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
