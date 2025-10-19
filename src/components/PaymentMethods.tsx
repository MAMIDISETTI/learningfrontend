import React, { useState } from 'react';
import { 
  CreditCardIcon, 
  LinkIcon, 
  QrCodeIcon,
  DevicePhoneMobileIcon,
  BanknotesIcon
} from '@heroicons/react/24/outline';

interface PaymentMethodsProps {
  onPaymentMethodSelect: (method: 'modal' | 'link' | 'qr') => void;
  selectedMethod: 'modal' | 'link' | 'qr';
  amount: number;
  currency: string;
  description: string;
}

const PaymentMethods: React.FC<PaymentMethodsProps> = ({
  onPaymentMethodSelect,
  selectedMethod,
  amount,
  currency,
  description
}) => {
  const paymentOptions = [
    {
      id: 'modal',
      name: 'Card Payment',
      description: 'Pay with Credit/Debit Card',
      icon: CreditCardIcon,
      color: 'blue',
      features: ['Instant payment', 'Secure checkout', 'All cards accepted']
    },
    {
      id: 'link',
      name: 'Payment Link',
      description: 'Get a shareable payment link',
      icon: LinkIcon,
      color: 'green',
      features: ['Share via WhatsApp/SMS', 'Pay later', 'Email reminders']
    },
    {
      id: 'qr',
      name: 'UPI QR Code',
      description: 'Scan QR code with UPI app',
      icon: QrCodeIcon,
      color: 'purple',
      features: ['Pay with UPI', 'Google Pay, PhonePe', 'Instant transfer']
    }
  ];

  const formatAmount = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Choose Payment Method</h3>
        <p className="text-gray-600">Amount: {formatAmount(amount, currency)}</p>
        <p className="text-sm text-gray-500">{description}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {paymentOptions.map((option) => {
          const Icon = option.icon;
          const isSelected = selectedMethod === option.id;
          
          return (
            <button
              key={option.id}
              onClick={() => onPaymentMethodSelect(option.id as 'modal' | 'link' | 'qr')}
              className={`relative p-4 rounded-lg border-2 transition-all duration-200 ${
                isSelected
                  ? `border-${option.color}-500 bg-${option.color}-50`
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              {isSelected && (
                <div className={`absolute top-2 right-2 w-6 h-6 bg-${option.color}-500 rounded-full flex items-center justify-center`}>
                  <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
              
              <div className="text-center">
                <div className={`mx-auto w-12 h-12 rounded-full bg-${option.color}-100 flex items-center justify-center mb-3`}>
                  <Icon className={`w-6 h-6 text-${option.color}-600`} />
                </div>
                
                <h4 className="font-medium text-gray-900 mb-1">{option.name}</h4>
                <p className="text-sm text-gray-600 mb-3">{option.description}</p>
                
                <ul className="text-xs text-gray-500 space-y-1">
                  {option.features.map((feature, index) => (
                    <li key={index} className="flex items-center justify-center">
                      <svg className="w-3 h-3 text-green-500 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center text-sm text-gray-600">
          <BanknotesIcon className="w-4 h-4 mr-2" />
          <span>All payments are secure and encrypted</span>
        </div>
      </div>
    </div>
  );
};

export default PaymentMethods;
