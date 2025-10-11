import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  Mail,
  Globe,
  MapPin,
  User,
  FileText,
  Download,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  AlertTriangle,
} from "lucide-react";
import adminService from "../services/admin.service";
import { toast } from "react-hot-toast";

interface InstitutionDocument {
  id: string;
  type: string;
  name: string;
  url: string;
  uploadedAt: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason?: string;
}

interface InstitutionDetails {
  id: string;
  name: string;
  email: string;
  contactPerson: string;
  walletAddress: string;
  website?: string;
  description?: string;
  address?: string;
  accreditationBody?: string;
  accreditationNumber?: string;
  registrationNumber?: string;
  taxId?: string;
  verificationStatus: string;
  isAuthorized: boolean;
  submittedAt: string;
  documents: InstitutionDocument[];
  verificationNotes?: string;
}

const InstitutionDetailPage: React.FC = () => {
  const { institutionId } = useParams<{ institutionId: string }>();
  const navigate = useNavigate();
  const [institution, setInstitution] = useState<InstitutionDetails | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [verificationNotes, setVerificationNotes] = useState("");
  const [selectedDocument, setSelectedDocument] = useState<string | null>(null);
  const [documentReviewModal, setDocumentReviewModal] = useState(false);
  const [reviewAction, setReviewAction] = useState<"approve" | "reject" | null>(
    null
  );
  const [rejectionReason, setRejectionReason] = useState("");

  useEffect(() => {
    if (institutionId) {
      loadInstitutionDetails();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [institutionId]);

  const loadInstitutionDetails = async () => {
    try {
      setLoading(true);
      const details = await adminService.getInstitutionDetails(institutionId!);
      setInstitution(details);
      setVerificationNotes(details.verificationNotes || "");
    } catch (error: any) {
      console.error("Failed to load institution details:", error);
      toast.error("Failed to load institution details");
      navigate("/admin/institutions");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateVerificationStatus = async (status: string) => {
    if (!institution) return;

    try {
      setUpdating(true);
      await adminService.updateVerificationStatus(
        institution.id,
        status,
        verificationNotes
      );
      toast.success("Verification status updated successfully");
      loadInstitutionDetails();
    } catch (error: any) {
      console.error("Failed to update verification status:", error);
      toast.error("Failed to update verification status");
    } finally {
      setUpdating(false);
    }
  };

  const handleDocumentReview = async () => {
    if (!selectedDocument || !reviewAction) return;

    try {
      await adminService.reviewDocument({
        documentId: selectedDocument,
        status: reviewAction === "approve" ? "approved" : "rejected",
        rejectionReason:
          reviewAction === "reject" ? rejectionReason : undefined,
      });

      toast.success(`Document ${reviewAction}d successfully`);
      setDocumentReviewModal(false);
      setSelectedDocument(null);
      setReviewAction(null);
      setRejectionReason("");
      loadInstitutionDetails();
    } catch (error: any) {
      console.error("Failed to review document:", error);
      toast.error("Failed to review document");
    }
  };

  const handleAuthorization = async (action: "authorize" | "revoke") => {
    if (!institution) return;

    try {
      setUpdating(true);
      await adminService.manageInstitutionAuthorization({
        institutionId: institution.id,
        action,
      });

      toast.success(`Institution ${action}d successfully`);
      loadInstitutionDetails();
    } catch (error: any) {
      console.error(`Failed to ${action} institution:`, error);
      toast.error(`Failed to ${action} institution`);
    } finally {
      setUpdating(false);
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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
            <Clock className="h-4 w-4 mr-1" />
            Pending
          </span>
        );
      case "under_review":
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
            <Eye className="h-4 w-4 mr-1" />
            Under Review
          </span>
        );
      case "approved":
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
            <CheckCircle className="h-4 w-4 mr-1" />
            Approved
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
            <XCircle className="h-4 w-4 mr-1" />
            Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
            Unverified
          </span>
        );
    }
  };

  const getDocumentStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case "rejected":
        return <XCircle className="h-5 w-5 text-red-600" />;
      default:
        return <Clock className="h-5 w-5 text-yellow-600" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!institution) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Institution not found
          </h3>
          <button
            onClick={() => navigate("/admin/institutions")}
            className="text-blue-600 hover:text-blue-800"
          >
            Back to institutions
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate("/admin/institutions")}
            className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Institution Management
          </button>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Building2 className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {institution.name}
                </h1>
                <p className="text-gray-600">Institution Review & Management</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              {getStatusBadge(institution.verificationStatus)}
              {institution.isAuthorized ? (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Authorized
                </span>
              ) : (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
                  Not Authorized
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Institution Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Information */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">
                Basic Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-3">
                  <Building2 className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Institution Name</p>
                    <p className="font-medium">{institution.name}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Mail className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="font-medium">{institution.email}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <User className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Contact Person</p>
                    <p className="font-medium">{institution.contactPerson}</p>
                  </div>
                </div>
                {institution.website && (
                  <div className="flex items-center space-x-3">
                    <Globe className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Website</p>
                      <a
                        href={institution.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-blue-600 hover:text-blue-800"
                      >
                        {institution.website}
                      </a>
                    </div>
                  </div>
                )}
                {institution.address && (
                  <div className="flex items-center space-x-3">
                    <MapPin className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Address</p>
                      <p className="font-medium">{institution.address}</p>
                    </div>
                  </div>
                )}
                <div className="flex items-start space-x-3 md:col-span-2">
                  <FileText className="h-5 w-5 text-gray-400 mt-1" />
                  <div>
                    <p className="text-sm text-gray-500">Wallet Address</p>
                    <p className="font-medium font-mono text-sm break-all">
                      {institution.walletAddress}
                    </p>
                  </div>
                </div>
              </div>
              {institution.description && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-500 mb-2">Description</p>
                  <p className="text-gray-900">{institution.description}</p>
                </div>
              )}
            </div>

            {/* Verification Details */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">
                Verification Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {institution.accreditationBody && (
                  <div>
                    <p className="text-sm text-gray-500">Accreditation Body</p>
                    <p className="font-medium">
                      {institution.accreditationBody}
                    </p>
                  </div>
                )}
                {institution.accreditationNumber && (
                  <div>
                    <p className="text-sm text-gray-500">
                      Accreditation Number
                    </p>
                    <p className="font-medium">
                      {institution.accreditationNumber}
                    </p>
                  </div>
                )}
                {institution.registrationNumber && (
                  <div>
                    <p className="text-sm text-gray-500">Registration Number</p>
                    <p className="font-medium">
                      {institution.registrationNumber}
                    </p>
                  </div>
                )}
                {institution.taxId && (
                  <div>
                    <p className="text-sm text-gray-500">Tax ID</p>
                    <p className="font-medium">{institution.taxId}</p>
                  </div>
                )}
              </div>
              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-500">Submitted At</p>
                <p className="font-medium">
                  {formatDate(institution.submittedAt)}
                </p>
              </div>
            </div>

            {/* Documents */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">
                Uploaded Documents ({institution.documents.length})
              </h2>
              {institution.documents.length > 0 ? (
                <div className="space-y-3">
                  {institution.documents.map((document) => (
                    <div
                      key={document.id}
                      className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
                    >
                      <div className="flex items-center space-x-3">
                        {getDocumentStatusIcon(document.status)}
                        <div>
                          <p className="font-medium text-gray-900">
                            {document.name}
                          </p>
                          <p className="text-sm text-gray-500">
                            {document.type} • Uploaded{" "}
                            {formatDate(document.uploadedAt)}
                          </p>
                          {document.status === "rejected" &&
                            document.rejectionReason && (
                              <p className="text-sm text-red-600 mt-1">
                                Rejected: {document.rejectionReason}
                              </p>
                            )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <a
                          href={document.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Download className="h-4 w-4" />
                        </a>
                        {document.status === "pending" && (
                          <>
                            <button
                              onClick={() => {
                                setSelectedDocument(document.id);
                                setReviewAction("approve");
                                setDocumentReviewModal(true);
                              }}
                              className="text-green-600 hover:text-green-800"
                            >
                              <CheckCircle className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => {
                                setSelectedDocument(document.id);
                                setReviewAction("reject");
                                setDocumentReviewModal(true);
                              }}
                              className="text-red-600 hover:text-red-800"
                            >
                              <XCircle className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">
                  No documents uploaded
                </p>
              )}
            </div>
          </div>

          {/* Actions Panel */}
          <div className="space-y-6">
            {/* Verification Status Actions */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Verification Actions
              </h3>

              {/* Notes */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Verification Notes
                </label>
                <textarea
                  value={verificationNotes}
                  onChange={(e) => setVerificationNotes(e.target.value)}
                  rows={3}
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Add notes about the verification process..."
                />
              </div>

              {/* Status Update Buttons */}
              <div className="space-y-2">
                {institution.verificationStatus !== "under_review" && (
                  <button
                    onClick={() =>
                      handleUpdateVerificationStatus("under_review")
                    }
                    disabled={updating}
                    className="w-full px-4 py-2 text-sm font-medium text-blue-700 bg-blue-100 border border-blue-300 rounded-md hover:bg-blue-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Mark Under Review
                  </button>
                )}

                {institution.verificationStatus !== "approved" && (
                  <button
                    onClick={() => handleUpdateVerificationStatus("approved")}
                    disabled={updating}
                    className="w-full px-4 py-2 text-sm font-medium text-green-700 bg-green-100 border border-green-300 rounded-md hover:bg-green-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Approve Verification
                  </button>
                )}

                {institution.verificationStatus !== "rejected" && (
                  <button
                    onClick={() => handleUpdateVerificationStatus("rejected")}
                    disabled={updating}
                    className="w-full px-4 py-2 text-sm font-medium text-red-700 bg-red-100 border border-red-300 rounded-md hover:bg-red-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Reject Verification
                  </button>
                )}
              </div>
            </div>

            {/* Authorization Actions */}
            {institution.verificationStatus === "approved" && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Authorization Actions
                </h3>

                {!institution.isAuthorized ? (
                  <button
                    onClick={() => handleAuthorization("authorize")}
                    disabled={updating}
                    className="w-full px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Authorize Institution
                  </button>
                ) : (
                  <div className="space-y-2">
                    <p className="text-sm text-green-600 mb-2">
                      ✓ Institution is authorized
                    </p>
                    <button
                      onClick={() => handleAuthorization("revoke")}
                      disabled={updating}
                      className="w-full px-4 py-2 text-sm font-medium text-red-700 bg-red-100 border border-red-300 rounded-md hover:bg-red-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Revoke Authorization
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Institution Stats */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Quick Stats
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">
                    Documents Uploaded
                  </span>
                  <span className="font-medium">
                    {institution.documents.length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">
                    Pending Documents
                  </span>
                  <span className="font-medium">
                    {
                      institution.documents.filter(
                        (d) => d.status === "pending"
                      ).length
                    }
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">
                    Approved Documents
                  </span>
                  <span className="font-medium text-green-600">
                    {
                      institution.documents.filter(
                        (d) => d.status === "approved"
                      ).length
                    }
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">
                    Rejected Documents
                  </span>
                  <span className="font-medium text-red-600">
                    {
                      institution.documents.filter(
                        (d) => d.status === "rejected"
                      ).length
                    }
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Document Review Modal */}
        {documentReviewModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  {reviewAction === "approve" ? "Approve" : "Reject"} Document
                </h3>

                {reviewAction === "reject" && (
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rejection Reason
                    </label>
                    <textarea
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      rows={3}
                      className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      placeholder="Please provide a reason for rejection..."
                      required
                    />
                  </div>
                )}

                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => {
                      setDocumentReviewModal(false);
                      setSelectedDocument(null);
                      setReviewAction(null);
                      setRejectionReason("");
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDocumentReview}
                    disabled={
                      reviewAction === "reject" && !rejectionReason.trim()
                    }
                    className={`px-4 py-2 text-sm font-medium text-white border border-transparent rounded-md disabled:opacity-50 disabled:cursor-not-allowed ${
                      reviewAction === "approve"
                        ? "bg-green-600 hover:bg-green-700"
                        : "bg-red-600 hover:bg-red-700"
                    }`}
                  >
                    {reviewAction === "approve" ? "Approve" : "Reject"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InstitutionDetailPage;
