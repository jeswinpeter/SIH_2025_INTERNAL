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
  TestTube,
  UserPlus,
} from "lucide-react";
import institutionService from "../services/institution.service";
import { Institution, InstitutionAnalytics } from "../types";
import { toast } from "react-hot-toast";
import DashboardHeader from "../components/DashboardHeader";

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

  // Testing mode state
  const [isTestingMode, setIsTestingMode] = useState(false);
  const [showStudentForm, setShowStudentForm] = useState(false);
  const [issuingCredential, setIssuingCredential] = useState(false);
  const [studentFormData, setStudentFormData] = useState({
    studentName: "",
    walletAddress: "",
    course: "",
    grade: "",
    gpa: "",
    credits: "",
    skills: "",
    description: "",
  });

  useEffect(() => {
    loadDashboardData();
    // Check if we're in testing mode
    setIsTestingMode(localStorage.getItem("testing_mode") === "true");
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

  // Testing mode functions
  const handleStudentFormChange = (field: string, value: string) => {
    setStudentFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const generateSampleCredential = async () => {
    if (
      !studentFormData.studentName ||
      !studentFormData.walletAddress ||
      !studentFormData.course
    ) {
      toast.error(
        "Please fill in the required fields (Student Name, Wallet Address, Course)"
      );
      return;
    }

    setIssuingCredential(true);
    try {
      // Create a sample credential with the provided data
      const credentialData = {
        holderAddress: studentFormData.walletAddress,
        metadata: {
          course: studentFormData.course,
          institution: institution?.name || "Sample University",
          studentName: studentFormData.studentName,
          completionDate: new Date().toISOString().split("T")[0],
          certificateId: `CERT-${Date.now()}`,
          grade: studentFormData.grade || "A",
          gpa: parseFloat(studentFormData.gpa) || 4.0,
          credits: parseInt(studentFormData.credits) || 3,
          skills: studentFormData.skills
            ? studentFormData.skills.split(",").map((s) => s.trim())
            : [],
          description:
            studentFormData.description ||
            `Certificate for completion of ${studentFormData.course}`,
          courseDescription: `Course completion certificate for ${studentFormData.course}`,
          instructorName: "Test Instructor",
          credentialType: "Course Certificate",
        },
      };

      // Store in localStorage for testing (simulating blockchain storage)
      const existingCredentials = JSON.parse(
        localStorage.getItem("test_credentials") || "[]"
      );
      existingCredentials.push(credentialData);
      localStorage.setItem(
        "test_credentials",
        JSON.stringify(existingCredentials)
      );

      toast.success(
        `Credential generated successfully for ${studentFormData.studentName}!`
      );

      // Reset form
      setStudentFormData({
        studentName: "",
        walletAddress: "",
        course: "",
        grade: "",
        gpa: "",
        credits: "",
        skills: "",
        description: "",
      });
      setShowStudentForm(false);

      // Refresh analytics to show updated numbers
      loadDashboardData();
    } catch (error) {
      console.error("Error generating credential:", error);
      toast.error("Failed to generate credential");
    } finally {
      setIssuingCredential(false);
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
      <DashboardHeader
        title={institution?.name || "Institution Dashboard"}
        subtitle="Manage your credentials and view analytics"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Action Buttons */}
        <div className="flex justify-end space-x-3 mb-6">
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

        {/* Testing Mode - Sample Student Data Entry */}
        {isTestingMode && (
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg shadow p-6 mb-8 border border-purple-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <TestTube className="h-6 w-6 text-purple-600 mr-3" />
                <div>
                  <h3 className="text-lg font-medium text-purple-900">
                    Testing Mode - Generate Sample Credentials
                  </h3>
                  <p className="text-sm text-purple-700">
                    Enter student data to generate sample credentials for
                    testing
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowStudentForm(!showStudentForm)}
                className="inline-flex items-center px-4 py-2 border border-purple-300 rounded-md shadow-sm text-sm font-medium text-purple-700 bg-white hover:bg-purple-50"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                {showStudentForm ? "Hide Form" : "Add Student"}
              </button>
            </div>

            {showStudentForm && (
              <div className="bg-white rounded-lg p-6 border border-purple-200">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Student Name *
                    </label>
                    <input
                      type="text"
                      value={studentFormData.studentName}
                      onChange={(e) =>
                        handleStudentFormChange("studentName", e.target.value)
                      }
                      placeholder="e.g., John Doe"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Student Wallet Address *
                    </label>
                    <input
                      type="text"
                      value={studentFormData.walletAddress}
                      onChange={(e) =>
                        handleStudentFormChange("walletAddress", e.target.value)
                      }
                      placeholder="0x..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Course Name *
                    </label>
                    <input
                      type="text"
                      value={studentFormData.course}
                      onChange={(e) =>
                        handleStudentFormChange("course", e.target.value)
                      }
                      placeholder="e.g., Web3 Development Bootcamp"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Grade
                    </label>
                    <select
                      value={studentFormData.grade}
                      onChange={(e) =>
                        handleStudentFormChange("grade", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="">Select Grade</option>
                      <option value="A+">A+</option>
                      <option value="A">A</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B">B</option>
                      <option value="B-">B-</option>
                      <option value="C+">C+</option>
                      <option value="C">C</option>
                      <option value="Pass">Pass</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      GPA
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="4"
                      value={studentFormData.gpa}
                      onChange={(e) =>
                        handleStudentFormChange("gpa", e.target.value)
                      }
                      placeholder="e.g., 3.8"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Credits
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={studentFormData.credits}
                      onChange={(e) =>
                        handleStudentFormChange("credits", e.target.value)
                      }
                      placeholder="e.g., 3"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Skills (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={studentFormData.skills}
                      onChange={(e) =>
                        handleStudentFormChange("skills", e.target.value)
                      }
                      placeholder="e.g., React, Blockchain, Solidity"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <textarea
                      value={studentFormData.description}
                      onChange={(e) =>
                        handleStudentFormChange("description", e.target.value)
                      }
                      placeholder="Brief description of the course and achievements..."
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    onClick={() => setShowStudentForm(false)}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={generateSampleCredential}
                    disabled={issuingCredential}
                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {issuingCredential ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Generating...
                      </>
                    ) : (
                      <>
                        <Award className="h-4 w-4 mr-2" />
                        Generate Credential
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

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
