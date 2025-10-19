import React, { useEffect, useState, useRef } from 'react';
import { QrCodeIcon, DevicePhoneMobileIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

interface QRCodeDisplayProps {
  qrData: {
    upiUrl: string;
    upiId: string;
    merchantName: string;
    amount: number;
    currency: string;
    transactionId: string;
    description: string;
  };
  onPaymentComplete?: () => void;
}

const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({ qrData, onPaymentComplete }) => {
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    generateQRCode();
  }, [qrData]);

  const generateQRCode = async () => {
    try {
      setIsGenerating(true);
      
      // Use a simple QR code generation approach
      const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=${encodeURIComponent(qrData.upiUrl)}`;
      setQrCodeDataUrl(qrCodeUrl);
    } catch (error) {
      console.error('Error generating QR code:', error);
      // Fallback: create a simple text-based QR representation
      setQrCodeDataUrl('data:image/svg+xml;base64,' + btoa(`
        <svg width="256" height="256" xmlns="http://www.w3.org/2000/svg">
          <rect width="256" height="256" fill="white"/>
          <text x="128" y="128" text-anchor="middle" font-family="monospace" font-size="12" fill="black">
            QR Code Error
          </text>
        </svg>
      `));
    } finally {
      setIsGenerating(false);
    }
  };

  const copyUPIUrl = () => {
    navigator.clipboard.writeText(qrData.upiUrl);
    // You can add a toast notification here
  };

  const formatAmount = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-md mx-auto">
      <div className="text-center">
        <div className="mb-4">
          <QrCodeIcon className="w-12 h-12 text-purple-600 mx-auto mb-2" />
          <h3 className="text-lg font-semibold text-gray-900">Scan QR Code to Pay</h3>
          <p className="text-sm text-gray-600">Use any UPI app to scan and pay</p>
        </div>

        <div className="mb-6">
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <p className="text-sm text-gray-600 mb-1">Amount</p>
            <p className="text-2xl font-bold text-gray-900">
              {formatAmount(qrData.amount, qrData.currency)}
            </p>
          </div>

          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <p className="text-sm text-gray-600 mb-1">Merchant</p>
            <p className="font-medium text-gray-900">{qrData.merchantName}</p>
            <p className="text-sm text-gray-500">{qrData.upiId}</p>
          </div>

          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <p className="text-sm text-gray-600 mb-1">Description</p>
            <p className="font-medium text-gray-900">{qrData.description}</p>
          </div>
        </div>

        {/* QR Code Display */}
        <div className="mb-6">
          {isGenerating ? (
            <div className="w-64 h-64 bg-gray-100 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-2"></div>
                <p className="text-sm text-gray-600">Generating QR Code...</p>
              </div>
            </div>
          ) : (
            <div className="w-64 h-64 bg-white rounded-lg border-2 border-gray-200 flex items-center justify-center">
              <img 
                src={qrCodeDataUrl} 
                alt="UPI QR Code" 
                className="w-60 h-60"
              />
            </div>
          )}
        </div>

        {/* UPI URL */}
        <div className="mb-6">
          <p className="text-sm text-gray-600 mb-2">Or copy UPI link:</p>
          <div className="flex items-center bg-gray-50 rounded-lg p-3">
            <input
              type="text"
              value={qrData.upiUrl}
              readOnly
              className="flex-1 bg-transparent text-sm text-gray-700 outline-none"
            />
            <button
              onClick={copyUPIUrl}
              className="ml-2 text-purple-600 hover:text-purple-700"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </button>
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-blue-50 rounded-lg p-4 mb-6">
          <h4 className="font-medium text-blue-900 mb-2">How to pay:</h4>
          <ol className="text-sm text-blue-800 space-y-1">
            <li>1. Open your UPI app (Google Pay, PhonePe, Paytm, etc.)</li>
            <li>2. Tap "Scan QR Code" or "Scan & Pay"</li>
            <li>3. Scan the QR code above</li>
            <li>4. Enter your UPI PIN to complete payment</li>
          </ol>
        </div>

        {/* Payment Status */}
        <div className="flex items-center justify-center text-sm text-gray-600">
          <DevicePhoneMobileIcon className="w-4 h-4 mr-2" />
          <span>Payment will be verified automatically</span>
        </div>

        {/* Transaction ID */}
        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-xs text-gray-500">Transaction ID: {qrData.transactionId}</p>
        </div>
      </div>
    </div>
  );
};

export default QRCodeDisplay;
