import React, { useState } from "react";
import { QRCodeSVG } from "qrcode.react";

/**
 * CredentialQRCode Component
 *
 * Generates QR codes for credential verification that can be scanned by mobile devices.
 * In development (localhost), uses network IP for mobile accessibility.
 * In production, uses the current domain.
 *
 * QR codes contain verification URLs like: http://10.0.0.18:3002/verify?hash=abc123
 */

interface CredentialQRCodeProps {
  credentialHash: string;
  credentialId: string;
  size?: number;
  level?: "L" | "M" | "Q" | "H";
  className?: string;
  showModal?: boolean;
}

const CredentialQRCode: React.FC<CredentialQRCodeProps> = ({
  credentialHash,
  credentialId,
  size = 128,
  level = "M",
  className = "",
  showModal = false,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Create verification URL with credential hash - use network host for mobile accessibility
  const getVerificationUrl = () => {
    const currentHost = window.location.hostname;
    const currentPort = window.location.port;
    const protocol = window.location.protocol;

    // Always use the current origin for now to avoid network binding issues
    // In production, this will be the actual domain
    const baseUrl = `${protocol}//${currentHost}:${currentPort}`;
    return `${baseUrl}/verify?hash=${credentialHash}`;
  };

  const verificationUrl = getVerificationUrl();

  // Debug: Log the generated URL
  console.log("QR Code URL:", verificationUrl);
  console.log("Environment Network Host:", process.env.REACT_APP_NETWORK_HOST);
  console.log("Current hostname:", window.location.hostname);
  console.log("Credential Hash:", credentialHash);

  const QRCodeElement = (
    <div className={`qr-code-container ${className}`}>
      <QRCodeSVG
        value={verificationUrl}
        size={size}
        level={level}
        includeMargin={true}
        className="border border-gray-200 rounded-lg"
      />
      <p className="text-xs text-gray-600 mt-2 text-center max-w-[128px]">
        Scan to verify credential
      </p>
    </div>
  );

  if (showModal) {
    return (
      <>
        {/* Small clickable QR code */}
        <div
          className="cursor-pointer hover:opacity-80 transition-opacity"
          onClick={() => setIsModalOpen(true)}
          title="Click to enlarge QR code"
        >
          <QRCodeSVG
            value={verificationUrl}
            size={64}
            level={level}
            includeMargin={true}
            className="border border-gray-200 rounded"
          />
          <p className="text-xs text-gray-500 text-center mt-1">
            Click to enlarge
          </p>
        </div>

        {/* Modal with large QR code */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-sm mx-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Verification QR Code</h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>

              <div className="text-center">
                <QRCodeSVG
                  value={verificationUrl}
                  size={256}
                  level="H"
                  includeMargin={true}
                  className="border border-gray-200 rounded-lg mx-auto"
                />

                {window.location.hostname === "localhost" ? (
                  <div className="mt-4">
                    <p className="text-sm text-amber-600 mb-2">
                      📱 <strong>For Mobile Verification:</strong>
                    </p>
                    <p className="text-xs text-gray-600 mb-3">
                      1. Copy the link below
                      <br />
                      2. Send it to your phone (text/email)
                      <br />
                      3. Open the link on your phone's browser
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-gray-600 mt-4">
                    Scan with any QR code reader to verify this credential
                  </p>
                )}

                <div className="mt-4 p-3 bg-gray-50 rounded text-xs break-all text-gray-500">
                  {verificationUrl}
                </div>

                <button
                  onClick={() => navigator.clipboard.writeText(verificationUrl)}
                  className="mt-3 text-blue-600 hover:text-blue-800 text-sm"
                >
                  📋 Copy Verification Link
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  return QRCodeElement;
};

export default CredentialQRCode;
