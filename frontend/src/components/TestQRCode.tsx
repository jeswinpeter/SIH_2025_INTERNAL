import React from 'react';
import { QRCodeSVG } from 'qrcode.react';

const TestQRCode: React.FC = () => {
  const testUrl = "https://google.com";
  
  console.log('Test QR Code rendering for URL:', testUrl);
  
  return (
    <div style={{ padding: '20px', border: '1px solid red' }}>
      <h3>Test QR Code</h3>
      <QRCodeSVG
        value={testUrl}
        size={128}
        level="M"
        includeMargin={true}
      />
      <p>QR Code should appear above</p>
      <p>URL: {testUrl}</p>
    </div>
  );
};

export default TestQRCode;