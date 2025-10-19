import React, { useState } from 'react';
import { 
  CreditCardIcon, 
  LinkIcon, 
  QrCodeIcon,
  DevicePhoneMobileIcon,
  BanknotesIcon,
  CheckCircleIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';
import RazorpayQRCode from './RazorpayQRCode';
import PaymentLinkDisplay from './PaymentLinkDisplay';
import apiService from '../services/api';

interface PaymentLink {
  id: string;
  short_url: string;
  status: string;
  amount: number;
  currency: string;
  description: string;
  created_at: number;
  updated_at: number;
}

interface OrderData {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
}

interface PaymentResponse {
  paymentLink?: PaymentLink;
  id?: string;
  amount?: number;
  currency?: string;
  receipt?: string;
}

interface PaymentIntegrationProps {
  courseId: string;
  courseTitle: string;
  amount: number;
  currency: string;
  onPaymentComplete: () => void;
  onPaymentError: (error: string) => void;
}

const PaymentIntegration: React.FC<PaymentIntegrationProps> = ({
  courseId,
  courseTitle,
  amount,
  currency,
  onPaymentComplete,
  onPaymentError
}) => {
  const [selectedMethod, setSelectedMethod] = useState<'modal' | 'link' | 'qr' | null>(null);
  const [paymentData, setPaymentData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const paymentMethods = [
    {
      id: 'modal',
      name: 'Card Payment',
      description: 'Pay with Credit/Debit Card',
      icon: CreditCardIcon,
      color: 'blue',
      features: ['Instant payment', 'Secure checkout', 'All cards accepted'],
      popular: true
    },
    {
      id: 'link',
      name: 'Payment Link',
      description: 'Get a shareable payment link',
      icon: LinkIcon,
      color: 'green',
      features: ['Share via WhatsApp/SMS', 'Pay later', 'Email reminders'],
      popular: false
    },
    {
      id: 'qr',
      name: 'QR Code',
      description: 'Scan QR code with UPI/Razorpay',
      icon: QrCodeIcon,
      color: 'purple',
      features: ['UPI payments', 'Google Pay, PhonePe', 'Razorpay QR'],
      popular: true
    }
  ];

  const formatAmount = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const handlePaymentMethodSelect = async (method: 'modal' | 'link' | 'qr') => {
    try {
      setIsLoading(true);
      setSelectedMethod(method);

      // Create payment order via API
      const response = await createPaymentOrder(courseId, method);
      
      if (method === 'modal') {
        // Handle modal payment
        openRazorpayModal(response);
      } else if (method === 'link') {
        // Show payment link
        setPaymentData(response.paymentLink);
      } else if (method === 'qr') {
        // Show QR code
        setPaymentData(response);
      }
    } catch (error: any) {
      onPaymentError(error.message || 'Payment failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const createPaymentOrder = async (courseId: string, method: 'modal' | 'link' | 'qr'): Promise<PaymentResponse> => {
    try {
      if (courseId === 'registration') {
        // Handle registration fee payment
        const response = await apiService.createRegistrationOrderWithMethod(method);
        return response.data;
      } else {
        // Handle course payment
        const response = await apiService.createCourseOrderWithMethod(courseId, method);
        return response.data;
      }
    } catch (error: any) {
      console.error('Payment order creation failed:', error);
      throw new Error(error.response?.data?.message || 'Failed to create payment order');
    }
  };

  const openRazorpayModal = (orderData: any) => {
    const options = {
      key: process.env.REACT_APP_RAZORPAY_KEY_ID || '',
      amount: orderData.amount,
      currency: orderData.currency,
      name: 'Learning Platform',
      description: `Course: ${courseTitle}`,
      order_id: orderData.id,
      handler: function (response: any) {
        console.log('Payment successful:', response);
        onPaymentComplete();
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

  const resetPayment = () => {
    setSelectedMethod(null);
    setPaymentData(null);
  };

  if (selectedMethod === 'link' && paymentData) {
    return (
      <div className="max-w-2xl mx-auto">
        <PaymentLinkDisplay 
          paymentLink={paymentData}
          onPaymentComplete={onPaymentComplete}
        />
        <div className="mt-4 text-center">
          <button
            onClick={resetPayment}
            className="text-gray-600 hover:text-gray-800 text-sm"
          >
            ← Choose Different Payment Method
          </button>
        </div>
      </div>
    );
  }

  if (selectedMethod === 'qr' && paymentData) {
    return (
      <div className="max-w-md mx-auto">
        <RazorpayQRCode 
          orderData={paymentData}
              razorpayKey={process.env.REACT_APP_RAZORPAY_KEY_ID || ''}
          onPaymentComplete={onPaymentComplete}
        />
        <div className="mt-4 text-center">
          <button
            onClick={resetPayment}
            className="text-gray-600 hover:text-gray-800 text-sm"
          >
            ← Choose Different Payment Method
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Choose Payment Method</h3>
        <p className="text-gray-600">Amount: {formatAmount(amount, currency)}</p>
        <p className="text-sm text-gray-500">{courseTitle}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {paymentMethods.map((method) => {
          const Icon = method.icon;
          const isSelected = selectedMethod === method.id;
          
          return (
            <button
              key={method.id}
              onClick={() => handlePaymentMethodSelect(method.id as 'modal' | 'link' | 'qr')}
              disabled={isLoading}
              className={`relative p-6 rounded-lg border-2 transition-all duration-200 ${
                isSelected
                  ? `border-${method.color}-500 bg-${method.color}-50`
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {method.popular && (
                <div className="absolute -top-2 -right-2 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-full">
                  Popular
                </div>
              )}
              
              {isSelected && (
                <div className={`absolute top-2 right-2 w-6 h-6 bg-${method.color}-500 rounded-full flex items-center justify-center`}>
                  <CheckCircleIcon className="w-4 h-4 text-white" />
                </div>
              )}
              
              <div className="text-center">
                <div className={`mx-auto w-12 h-12 rounded-full bg-${method.color}-100 flex items-center justify-center mb-3`}>
                  <Icon className={`w-6 h-6 text-${method.color}-600`} />
                </div>
                
                <h4 className="font-medium text-gray-900 mb-1">{method.name}</h4>
                <p className="text-sm text-gray-600 mb-3">{method.description}</p>
                
                <ul className="text-xs text-gray-500 space-y-1">
                  {method.features.map((feature, index) => (
                    <li key={index} className="flex items-center justify-center">
                      <CheckCircleIcon className="w-3 h-3 text-green-500 mr-1" />
                      {feature}
                    </li>
                  ))}
                </ul>

                {isLoading && selectedMethod === method.id && (
                  <div className="mt-3">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 mx-auto"></div>
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center justify-center text-sm text-gray-600">
          <BanknotesIcon className="w-4 h-4 mr-2" />
          <span>All payments are secure and encrypted</span>
        </div>
      </div>

      {/* Payment Method Info */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-gray-500">
        <div className="text-center">
          <CreditCardIcon className="w-6 h-6 mx-auto mb-1" />
          <p>Card Payment</p>
          <p>Instant processing</p>
        </div>
        <div className="text-center">
          <LinkIcon className="w-6 h-6 mx-auto mb-1" />
          <p>Payment Link</p>
          <p>Share & pay later</p>
        </div>
        <div className="text-center">
          <QrCodeIcon className="w-6 h-6 mx-auto mb-1" />
          <p>QR Code</p>
          <p>UPI & mobile apps</p>
        </div>
      </div>
    </div>
  );
};

export default PaymentIntegration;
