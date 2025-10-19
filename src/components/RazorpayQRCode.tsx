import React, { useState, useEffect } from 'react';
import { 
  QrCodeIcon, 
  DevicePhoneMobileIcon, 
  CreditCardIcon,
  BanknotesIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

interface RazorpayQRCodeProps {
  orderData: {
    id: string;
    amount: number;
    currency: string;
    receipt: string;
  };
  razorpayKey: string;
  onPaymentComplete?: () => void;
}

const RazorpayQRCode: React.FC<RazorpayQRCodeProps> = ({ 
  orderData, 
  razorpayKey, 
  onPaymentComplete 
}) => {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'razorpay'>('upi');

  useEffect(() => {
    generateQRCode();
  }, [orderData, paymentMethod]);

  const generateQRCode = async () => {
    try {
      setIsGenerating(true);
      
      if (paymentMethod === 'upi') {
        // Generate UPI QR code
        const upiId = process.env.REACT_APP_UPI_ID || 'your-merchant@paytm';
        const merchantName = process.env.REACT_APP_MERCHANT_NAME || 'Learning Platform';
        const amount = orderData.amount / 100; // Convert from paise to rupees
        
        const upiUrl = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(merchantName)}&am=${amount}&cu=${orderData.currency}&tr=${orderData.id}&tn=${encodeURIComponent('Course Payment')}`;
        
        // Use QR code API service
        const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=${encodeURIComponent(upiUrl)}`;
        setQrCodeUrl(qrCodeUrl);
      } else {
        // Generate Razorpay QR code using their API
        const razorpayQRUrl = `https://api.razorpay.com/v1/qr_codes`;
        
        // For demo purposes, we'll use a generic QR code
        // In production, you'd call Razorpay's QR code API
        const qrData = `razorpay://payment?order_id=${orderData.id}&amount=${orderData.amount}&currency=${orderData.currency}`;
        const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=${encodeURIComponent(qrData)}`;
        setQrCodeUrl(qrCodeUrl);
      }
    } catch (error) {
      console.error('Error generating QR code:', error);
      setQrCodeUrl('data:image/svg+xml;base64,' + btoa(`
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

  const formatAmount = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency
    }).format(amount / 100);
  };

  const openRazorpayModal = () => {
    const options = {
      key: razorpayKey,
      amount: orderData.amount,
      currency: orderData.currency,
      name: 'Learning Platform',
      description: 'Course Payment',
      order_id: orderData.id,
      handler: function (response: any) {
        console.log('Payment successful:', response);
        if (onPaymentComplete) {
          onPaymentComplete();
        }
      },
      modal: {
        ondismiss: function() {
          console.log('Payment modal closed');
        }
      },
      theme: {
        color: '#3399cc'
      }
    };

    const rzp = new (window as any).Razorpay(options);
    rzp.open();
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-md mx-auto">
      <div className="text-center">
        <div className="mb-6">
          <QrCodeIcon className="w-12 h-12 text-purple-600 mx-auto mb-2" />
          <h3 className="text-lg font-semibold text-gray-900">Pay with QR Code</h3>
          <p className="text-sm text-gray-600">Choose your preferred payment method</p>
        </div>

        {/* Payment Method Selection */}
        <div className="mb-6">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setPaymentMethod('upi')}
              className={`p-3 rounded-lg border-2 transition-colors ${
                paymentMethod === 'upi'
                  ? 'border-purple-500 bg-purple-50 text-purple-700'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <BanknotesIcon className="w-6 h-6 mx-auto mb-1" />
              <span className="text-xs font-medium">UPI</span>
            </button>
            <button
              onClick={() => setPaymentMethod('razorpay')}
              className={`p-3 rounded-lg border-2 transition-colors ${
                paymentMethod === 'razorpay'
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <CreditCardIcon className="w-6 h-6 mx-auto mb-1" />
              <span className="text-xs font-medium">Razorpay</span>
            </button>
          </div>
        </div>

        {/* Payment Details */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-1">Amount</p>
            <p className="text-2xl font-bold text-gray-900">
              {formatAmount(orderData.amount, orderData.currency)}
            </p>
            <p className="text-xs text-gray-500 mt-1">Order ID: {orderData.receipt}</p>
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
                src={qrCodeUrl} 
                alt="Payment QR Code" 
                className="w-60 h-60"
                onError={(e) => {
                  e.currentTarget.src = 'data:image/svg+xml;base64,' + btoa(`
                    <svg width="256" height="256" xmlns="http://www.w3.org/2000/svg">
                      <rect width="256" height="256" fill="white"/>
                      <text x="128" y="128" text-anchor="middle" font-family="monospace" font-size="12" fill="black">
                        QR Code Error
                      </text>
                    </svg>
                  `);
                }}
              />
            </div>
          )}
        </div>

        {/* Payment Instructions */}
        <div className="mb-6">
          {paymentMethod === 'upi' ? (
            <div className="bg-purple-50 rounded-lg p-4">
              <h4 className="font-medium text-purple-900 mb-2">UPI Payment Instructions:</h4>
              <ol className="text-sm text-purple-800 space-y-1">
                <li>1. Open your UPI app (Google Pay, PhonePe, Paytm)</li>
                <li>2. Tap "Scan QR Code" or "Scan & Pay"</li>
                <li>3. Scan the QR code above</li>
                <li>4. Enter your UPI PIN to complete payment</li>
              </ol>
            </div>
          ) : (
            <div className="bg-blue-50 rounded-lg p-4">
              <h4 className="font-medium text-blue-900 mb-2">Razorpay Payment Instructions:</h4>
              <ol className="text-sm text-blue-800 space-y-1">
                <li>1. Scan the QR code with Razorpay app</li>
                <li>2. Or use the "Pay with Card" button below</li>
                <li>3. Complete payment using any method</li>
                <li>4. Payment will be verified automatically</li>
              </ol>
            </div>
          )}
        </div>

        {/* Alternative Payment Button */}
        <div className="space-y-3">
          <button
            onClick={openRazorpayModal}
            className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center"
          >
            <CreditCardIcon className="w-5 h-5 mr-2" />
            Pay with Card
          </button>
          
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-gray-100 text-gray-700 px-6 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors"
          >
            Refresh QR Code
          </button>
        </div>

        {/* Payment Status */}
        <div className="mt-6 flex items-center justify-center text-sm text-gray-600">
          <DevicePhoneMobileIcon className="w-4 h-4 mr-2" />
          <span>Payment will be verified automatically</span>
        </div>
      </div>
    </div>
  );
};

export default RazorpayQRCode;
