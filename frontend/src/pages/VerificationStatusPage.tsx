import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle,
  Clock,
  XCircle,
  AlertCircle,
  FileText,
  Upload,
  Eye,
  RefreshCw,
  ArrowLeft,
  Info,
} from "lucide-react";
import institutionService from "../services/institution.service";
import { toast } from "react-hot-toast";

interface VerificationDocument {
  id: string;
  type: string;
  name: string;
  uploadedAt: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason?: string;
}

interface VerificationStatus {
  status: string; // unverified, pending, documents_submitted, under_review, approved, rejected
  documents: VerificationDocument[];
  submittedAt?: string;
  reviewedAt?: string;
  notes?: string;
  rejectionCount?: number;
  nextSteps?: string[];
}

const VERIFICATION_STATUS_CONFIG = {
  unverified: {
    color: "bg-gray-100 text-gray-800",
    icon: AlertCircle,
    title: "Not Started",
    description: "Verification process has not been initiated",
  },
  pending: {
    color: "bg-yellow-100 text-yellow-800",
    icon: Clock,
    title: "Pending",
    description: "Waiting for documents to be submitted",
  },
  documents_submitted: {
    color: "bg-blue-100 text-blue-800",
    icon: FileText,
    title: "Documents Submitted",
    description: "Documents uploaded and awaiting review",
  },
  under_review: {
    color: "bg-purple-100 text-purple-800",
    icon: Eye,
    title: "Under Review",
    description: "Our team is reviewing your application",
  },
  approved: {
    color: "bg-green-100 text-green-800",
    icon: CheckCircle,
    title: "Approved",
    description: "Institution verified and authorized",
  },
  rejected: {
    color: "bg-red-100 text-red-800",
    icon: XCircle,
    title: "Rejected",
    description: "Application rejected - see notes below",
  },
};

const VerificationStatusPage: React.FC = () => {
  const navigate = useNavigate();
  const [verificationStatus, setVerificationStatus] =
    useState<VerificationStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadVerificationStatus();
  }, []);

  const loadVerificationStatus = async () => {
    try {
      setLoading(true);
      const status = await institutionService.getVerificationStatus();
      setVerificationStatus(status);
    } catch (error: any) {
      console.error("Failed to load verification status:", error);
      toast.error("Failed to load verification status");
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadVerificationStatus();
    setRefreshing(false);
    toast.success("Status refreshed");
  };

  const getDocumentStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircle className="h-3 w-3 mr-1" />
            Approved
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
            <XCircle className="h-3 w-3 mr-1" />
            Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </span>
        );
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!verificationStatus) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No verification data found
          </h3>
          <p className="text-gray-600 mb-4">
            Unable to load verification status
          </p>
          <button
            onClick={handleRefresh}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const statusConfig =
    VERIFICATION_STATUS_CONFIG[
      verificationStatus.status as keyof typeof VERIFICATION_STATUS_CONFIG
    ];
  const StatusIcon = statusConfig?.icon || AlertCircle;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate("/institution/dashboard")}
            className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Dashboard
          </button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Verification Status
              </h1>
              <p className="text-gray-600">
                Track your institution verification progress
              </p>
            </div>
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
          </div>
        </div>

        {/* Current Status */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-center">
            <div
              className={`rounded-full p-3 ${
                statusConfig?.color || "bg-gray-100 text-gray-800"
              }`}
            >
              <StatusIcon className="h-6 w-6" />
            </div>
            <div className="ml-4 flex-1">
              <h2 className="text-xl font-semibold text-gray-900">
                {statusConfig?.title || "Unknown Status"}
              </h2>
              <p className="text-gray-600">{statusConfig?.description}</p>
              {verificationStatus.submittedAt && (
                <p className="text-sm text-gray-500 mt-1">
                  Submitted on {formatDate(verificationStatus.submittedAt)}
                </p>
              )}
              {verificationStatus.reviewedAt && (
                <p className="text-sm text-gray-500 mt-1">
                  Reviewed on {formatDate(verificationStatus.reviewedAt)}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Next Steps */}
        {verificationStatus.status !== "approved" && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
            <div className="flex">
              <Info className="h-5 w-5 text-blue-400 mr-2 mt-0.5" />
              <div>
                <h3 className="text-sm font-medium text-blue-800 mb-2">
                  What's Next?
                </h3>
                <ul className="text-sm text-blue-700 space-y-1">
                  {verificationStatus.status === "unverified" && (
                    <>
                      <li>• Complete the institution registration process</li>
                      <li>• Upload all required verification documents</li>
                      <li>• Submit your application for review</li>
                    </>
                  )}
                  {verificationStatus.status === "pending" && (
                    <>
                      <li>• Upload all required verification documents</li>
                      <li>• Ensure documents are clear and legible</li>
                      <li>• Submit your application for review</li>
                    </>
                  )}
                  {verificationStatus.status === "documents_submitted" && (
                    <>
                      <li>• Our team will review your documents</li>
                      <li>• Review typically takes 3-5 business days</li>
                      <li>• We may contact you for additional information</li>
                    </>
                  )}
                  {verificationStatus.status === "under_review" && (
                    <>
                      <li>• Your application is currently being reviewed</li>
                      <li>• Please be patient as we verify your documents</li>
                      <li>• We'll notify you once the review is complete</li>
                    </>
                  )}
                  {verificationStatus.status === "rejected" && (
                    <>
                      <li>• Review the rejection notes below</li>
                      <li>• Address any issues mentioned in the notes</li>
                      <li>• Re-submit your application when ready</li>
                    </>
                  )}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Admin Notes */}
        {verificationStatus.notes && (
          <div
            className={`rounded-lg p-6 mb-6 ${
              verificationStatus.status === "rejected"
                ? "bg-red-50 border border-red-200"
                : "bg-gray-50 border border-gray-200"
            }`}
          >
            <h3
              className={`text-sm font-medium mb-2 ${
                verificationStatus.status === "rejected"
                  ? "text-red-800"
                  : "text-gray-800"
              }`}
            >
              {verificationStatus.status === "rejected"
                ? "Rejection Notes"
                : "Review Notes"}
            </h3>
            <p
              className={`text-sm ${
                verificationStatus.status === "rejected"
                  ? "text-red-700"
                  : "text-gray-700"
              }`}
            >
              {verificationStatus.notes}
            </p>
          </div>
        )}

        {/* Document Status */}
        {verificationStatus.documents &&
          verificationStatus.documents.length > 0 && (
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Document Status
              </h3>
              <div className="space-y-4">
                {verificationStatus.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between border border-gray-200 rounded-lg p-4"
                  >
                    <div className="flex items-center flex-1">
                      <FileText className="h-5 w-5 text-gray-400 mr-3" />
                      <div>
                        <h4 className="text-sm font-medium text-gray-900">
                          {doc.name}
                        </h4>
                        <p className="text-xs text-gray-500">
                          Uploaded on {formatDate(doc.uploadedAt)}
                        </p>
                        {doc.rejectionReason && (
                          <p className="text-xs text-red-600 mt-1">
                            <strong>Reason:</strong> {doc.rejectionReason}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      {getDocumentStatusBadge(doc.status)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        {/* Action Buttons */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            {verificationStatus.status === "unverified" && (
              <button
                onClick={() => navigate("/institution/register")}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              >
                Start Verification Process
              </button>
            )}

            {verificationStatus.status === "rejected" && (
              <button
                onClick={() => navigate("/institution/register")}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              >
                <Upload className="h-4 w-4 mr-2" />
                Re-submit Application
              </button>
            )}

            {verificationStatus.status === "approved" && (
              <button
                onClick={() => navigate("/institution/dashboard")}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Go to Dashboard
              </button>
            )}

            <button
              onClick={() => navigate("/institution/dashboard")}
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              Back to Dashboard
            </button>
          </div>
        </div>

        {/* Help Section */}
        <div className="mt-6 bg-gray-50 rounded-lg p-6">
          <h3 className="text-sm font-medium text-gray-900 mb-2">Need Help?</h3>
          <p className="text-sm text-gray-600 mb-3">
            If you have questions about the verification process or need
            assistance, please contact our support team.
          </p>
          <div className="flex flex-col sm:flex-row gap-2 text-sm">
            <a
              href="mailto:support@blockmaash.com"
              className="text-blue-600 hover:text-blue-800"
            >
              Email: support@blockmaash.com
            </a>
            <span className="hidden sm:inline text-gray-400">|</span>
            <span className="text-gray-600">
              Response time: 1-2 business days
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerificationStatusPage;
