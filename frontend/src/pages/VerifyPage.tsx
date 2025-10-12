import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import credentialService from "../services/credential.service";
import { Credential } from "../types";
import Button from "../components/Button";
import LoadingSpinner from "../components/LoadingSpinner";
import {
  Search,
  Shield,
  CheckCircle,
  XCircle,
  Upload,
  Hash,
  Building2,
  Calendar,
  User,
} from "lucide-react";

const VerifyPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [credentialHash, setCredentialHash] = useState("");
  const [verificationResult, setVerificationResult] = useState<{
    credential: Credential | null;
    isValid: boolean;
    message: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check for pre-filled hash from URL parameters and auto-verify
  useEffect(() => {
    const hashParam = searchParams.get("hash");
    if (hashParam) {
      setCredentialHash(hashParam);
      // Auto-verify when hash comes from QR code
      setTimeout(() => {
        handleVerifyCredentialWithHash(hashParam);
      }, 100);
    }
  }, [searchParams]);

  const handleVerifyCredentialWithHash = async (hash: string) => {
    if (!hash.trim()) {
      setError("Please enter a credential hash");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setVerificationResult(null);

      const result = await credentialService.verifyCredential(hash.trim());

      setVerificationResult({
        credential: result.credential,
        isValid: result.isValid,
        message: "Credential verification completed",
      });
    } catch (error: any) {
      setError(error.message || "Failed to verify credential");
      console.error("Verification error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCredential = async () => {
    await handleVerifyCredentialWithHash(credentialHash);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          // Try to parse as JSON to extract hash
          const parsed = JSON.parse(content);
          if (parsed.credentialHash) {
            setCredentialHash(parsed.credentialHash);
          } else if (parsed.hash) {
            setCredentialHash(parsed.hash);
          } else {
            setError("No credential hash found in the uploaded file");
          }
        } catch {
          // If not JSON, treat as plain text hash
          const content = e.target?.result as string;
          setCredentialHash(content.trim());
        }
      };
      reader.readAsText(file);
    }
  };

  const resetVerification = () => {
    setCredentialHash("");
    setVerificationResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center justify-center">
            <Shield className="h-8 w-8 text-primary-600 mr-3" />
            Verify Credential
          </h1>
          <p className="mt-2 text-gray-600">
            Verify the authenticity of blockchain-based credentials
          </p>
        </div>

        {/* Verification Form */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Credential Hash
              </label>
              <div className="flex gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <input
                      type="text"
                      placeholder="Enter credential hash (0x...)"
                      value={credentialHash}
                      onChange={(e) => setCredentialHash(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                </div>
                <Button
                  onClick={handleVerifyCredential}
                  disabled={loading || !credentialHash.trim()}
                  leftIcon={
                    loading ? (
                      <LoadingSpinner size="sm" />
                    ) : (
                      <Search className="h-4 w-4" />
                    )
                  }
                >
                  {loading ? "Verifying..." : "Verify"}
                </Button>
              </div>
            </div>

            {/* File Upload Option */}
            <div className="border-t border-gray-200 pt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Or upload credential file
              </label>
              <div className="flex items-center justify-center w-full">
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="w-8 h-8 mb-4 text-gray-500" />
                    <p className="mb-2 text-sm text-gray-500">
                      <span className="font-semibold">Click to upload</span>{" "}
                      credential file
                    </p>
                    <p className="text-xs text-gray-500">JSON or text files</p>
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    accept=".json,.txt"
                    onChange={handleFileUpload}
                  />
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
            <div className="flex">
              <XCircle className="h-5 w-5 text-red-400 mr-2 mt-0.5" />
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Verification Result */}
        {verificationResult && (
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-center mb-6">
              {verificationResult.isValid ? (
                <div className="text-green-600">
                  <CheckCircle className="h-16 w-16 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold">Credential Verified</h2>
                  <p className="text-gray-600 mt-2">
                    {verificationResult.message}
                  </p>
                </div>
              ) : (
                <div className="text-red-600">
                  <XCircle className="h-16 w-16 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold">Verification Failed</h2>
                  <p className="text-gray-600 mt-2">
                    {verificationResult.message}
                  </p>
                </div>
              )}
            </div>

            {/* Credential Details */}
            {verificationResult.credential && (
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Credential Details
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Course/Title
                      </label>
                      <p className="mt-1 text-sm text-gray-900">
                        {verificationResult.credential.metadata?.course ||
                          "Not specified"}
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Institution
                      </label>
                      <div className="flex items-center mt-1">
                        <Building2 className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-sm text-gray-900">
                          {verificationResult.credential.metadata
                            ?.institution || "Not specified"}
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Student Name
                      </label>
                      <div className="flex items-center mt-1">
                        <User className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-sm text-gray-900">
                          {verificationResult.credential.metadata
                            ?.studentName || "Not specified"}
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Completion Date
                      </label>
                      <div className="flex items-center mt-1">
                        <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-sm text-gray-900">
                          {verificationResult.credential.metadata
                            ?.completionDate ||
                            new Date(
                              verificationResult.credential.createdAt
                            ).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Status
                      </label>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-1 ${
                          verificationResult.credential.isRevoked
                            ? "bg-red-100 text-red-800"
                            : "bg-green-100 text-green-800"
                        }`}
                      >
                        {verificationResult.credential.isRevoked
                          ? "Revoked"
                          : "Active"}
                      </span>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Grade/GPA
                      </label>
                      <p className="mt-1 text-sm text-gray-900">
                        {verificationResult.credential.metadata?.grade ||
                          verificationResult.credential.metadata?.gpa ||
                          "Not specified"}
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Credits
                      </label>
                      <p className="mt-1 text-sm text-gray-900">
                        {verificationResult.credential.metadata?.credits ||
                          "Not specified"}
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Certificate ID
                      </label>
                      <p className="mt-1 text-sm text-gray-900 font-mono text-xs">
                        {verificationResult.credential.metadata
                          ?.certificateId || verificationResult.credential.id}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Skills */}
                {verificationResult.credential.metadata?.skills &&
                  verificationResult.credential.metadata.skills.length > 0 && (
                    <div className="mt-6">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Skills Acquired
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {verificationResult.credential.metadata.skills.map(
                          (skill: string, index: number) => (
                            <span
                              key={index}
                              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                            >
                              {skill}
                            </span>
                          )
                        )}
                      </div>
                    </div>
                  )}

                {/* Description */}
                {verificationResult.credential.metadata?.description && (
                  <div className="mt-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <p className="text-sm text-gray-600">
                      {verificationResult.credential.metadata.description}
                    </p>
                  </div>
                )}

                {/* Blockchain Info */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">
                    Blockchain Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block text-gray-500">
                        Credential Hash
                      </label>
                      <p className="font-mono text-gray-900 break-all">
                        {verificationResult.credential.credentialHash}
                      </p>
                    </div>
                    <div>
                      <label className="block text-gray-500">
                        Holder Address
                      </label>
                      <p className="font-mono text-gray-900 break-all">
                        {verificationResult.credential.holderAddress}
                      </p>
                    </div>
                    <div>
                      <label className="block text-gray-500">
                        Issuer Address
                      </label>
                      <p className="font-mono text-gray-900 break-all">
                        {verificationResult.credential.issuerAddress}
                      </p>
                    </div>
                    {verificationResult.credential.blockchainTxHash && (
                      <div>
                        <label className="block text-gray-500">
                          Transaction Hash
                        </label>
                        <p className="font-mono text-gray-900 break-all">
                          {verificationResult.credential.blockchainTxHash}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="mt-6 pt-6 border-t border-gray-200 flex justify-center">
              <Button variant="outline" onClick={resetVerification}>
                Verify Another Credential
              </Button>
            </div>
          </div>
        )}

        {/* Information Section */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-md p-6">
          <h3 className="text-lg font-medium text-blue-900 mb-3">
            How Credential Verification Works
          </h3>
          <div className="text-sm text-blue-700 space-y-2">
            <p>
              • <strong>Blockchain Security:</strong> All credentials are stored
              on the Polygon blockchain for immutable verification
            </p>
            <p>
              • <strong>Cryptographic Proof:</strong> Each credential has a
              unique hash that proves its authenticity
            </p>
            <p>
              • <strong>Instant Verification:</strong> Verification happens in
              real-time against the blockchain
            </p>
            <p>
              • <strong>Tamper-Proof:</strong> Any modification to the
              credential will result in verification failure
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyPage;
