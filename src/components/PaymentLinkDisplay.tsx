import React, { useState } from 'react';
import { 
  LinkIcon, 
  ShareIcon, 
  ClipboardDocumentIcon,
  CheckCircleIcon,
  ClockIcon,
  EnvelopeIcon
} from '@heroicons/react/24/outline';

interface PaymentLinkDisplayProps {
  paymentLink: {
    id: string;
    short_url: string;
    status: string;
    amount: number;
    currency: string;
    description: string;
    created_at: number;
    updated_at: number;
  };
  onPaymentComplete?: () => void;
}

const PaymentLinkDisplay: React.FC<PaymentLinkDisplayProps> = ({ paymentLink, onPaymentComplete }) => {
  const [copied, setCopied] = useState(false);
  const [shareMethod, setShareMethod] = useState<'whatsapp' | 'email' | 'sms' | null>(null);

  const formatAmount = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency
    }).format(amount / 100); // Convert from paise
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(paymentLink.short_url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const shareViaWhatsApp = () => {
    const message = `Pay ${formatAmount(paymentLink.amount, paymentLink.currency)} for ${paymentLink.description}\n\nPayment Link: ${paymentLink.short_url}`;
    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const shareViaEmail = () => {
    const subject = `Payment Link - ${paymentLink.description}`;
    const body = `Please pay ${formatAmount(paymentLink.amount, paymentLink.currency)} for ${paymentLink.description}\n\nPayment Link: ${paymentLink.short_url}\n\nThank you!`;
    const url = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(url);
  };

  const shareViaSMS = () => {
    const message = `Pay ${formatAmount(paymentLink.amount, paymentLink.currency)} for ${paymentLink.description}. Link: ${paymentLink.short_url}`;
    const url = `sms:?body=${encodeURIComponent(message)}`;
    window.open(url);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'text-green-600 bg-green-100';
      case 'expired':
        return 'text-red-600 bg-red-100';
      case 'cancelled':
        return 'text-gray-600 bg-gray-100';
      default:
        return 'text-blue-600 bg-blue-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircleIcon className="w-4 h-4" />;
      case 'expired':
        return <ClockIcon className="w-4 h-4" />;
      default:
        return <ClockIcon className="w-4 h-4" />;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-2xl mx-auto">
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <LinkIcon className="w-8 h-8 text-green-600" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Payment Link Created</h3>
        <p className="text-gray-600">Share this link to receive payment</p>
      </div>

      {/* Payment Details */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600 mb-1">Amount</p>
            <p className="text-2xl font-bold text-gray-900">
              {formatAmount(paymentLink.amount, paymentLink.currency)}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Status</p>
            <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(paymentLink.status)}`}>
              {getStatusIcon(paymentLink.status)}
              <span className="ml-1 capitalize">{paymentLink.status}</span>
            </div>
          </div>
        </div>
        
        <div className="mt-4">
          <p className="text-sm text-gray-600 mb-1">Description</p>
          <p className="font-medium text-gray-900">{paymentLink.description}</p>
        </div>
      </div>

      {/* Payment Link */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Payment Link
        </label>
        <div className="flex items-center bg-gray-50 rounded-lg p-3">
          <input
            type="text"
            value={paymentLink.short_url}
            readOnly
            className="flex-1 bg-transparent text-sm text-gray-700 outline-none"
          />
          <button
            onClick={copyToClipboard}
            className="ml-2 p-2 text-gray-600 hover:text-gray-700 transition-colors"
          >
            {copied ? (
              <CheckCircleIcon className="w-5 h-5 text-green-600" />
            ) : (
              <ClipboardDocumentIcon className="w-5 h-5" />
            )}
          </button>
        </div>
        {copied && (
          <p className="text-sm text-green-600 mt-1">Link copied to clipboard!</p>
        )}
      </div>

      {/* Share Options */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-gray-700 mb-3">Share Payment Link</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            onClick={shareViaWhatsApp}
            className="flex items-center justify-center p-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
            </svg>
            WhatsApp
          </button>
          
          <button
            onClick={shareViaEmail}
            className="flex items-center justify-center p-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
          >
            <EnvelopeIcon className="w-5 h-5 mr-2" />
            Email
          </button>
          
          <button
            onClick={shareViaSMS}
            className="flex items-center justify-center p-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/>
            </svg>
            SMS
          </button>
        </div>
      </div>

      {/* Link Details */}
      <div className="bg-gray-50 rounded-lg p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
          <div>
            <p className="font-medium text-gray-700">Created</p>
            <p>{formatDate(paymentLink.created_at)}</p>
          </div>
          <div>
            <p className="font-medium text-gray-700">Link ID</p>
            <p className="font-mono text-xs">{paymentLink.id}</p>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="mt-6 bg-blue-50 rounded-lg p-4">
        <h4 className="font-medium text-blue-900 mb-2">How it works:</h4>
        <ol className="text-sm text-blue-800 space-y-1">
          <li>1. Share the payment link with the payer</li>
          <li>2. They can pay using any payment method</li>
          <li>3. You'll receive notification when payment is completed</li>
          <li>4. Payment will be automatically verified</li>
        </ol>
      </div>
    </div>
  );
};

export default PaymentLinkDisplay;
