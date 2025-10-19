import React, { useState, useEffect } from 'react';
import { CheckCircleIcon, XMarkIcon, CreditCardIcon } from '@heroicons/react/24/outline';
import apiService from '../services/api';
import { RegistrationFee, RegistrationFeeStatus } from '../types';

interface RegistrationFeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPaymentSuccess: () => void;
}

const RegistrationFeeModal: React.FC<RegistrationFeeModalProps> = ({
  isOpen,
  onClose,
  onPaymentSuccess
}) => {
  const [registrationFee, setRegistrationFee] = useState<RegistrationFee | null>(null);
  const [loading, setLoading] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('card');

  useEffect(() => {
    if (isOpen) {
      fetchRegistrationFeeInfo();
    }
  }, [isOpen]);

  const fetchRegistrationFeeInfo = async () => {
    try {
      setLoading(true);
      const response = await apiService.getRegistrationFeeInfo();
      setRegistrationFee(response.data);
    } catch (err: any) {
      console.error('Error fetching registration fee info:', err);
      setError('Failed to load registration fee information');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!registrationFee) return;

    try {
      setPaymentLoading(true);
      setError('');

      const response = await apiService.payRegistrationFee({
        paymentMethod: selectedPaymentMethod,
        amount: registrationFee.amount
      });

      console.log('Registration fee payment successful:', response.data);
      onPaymentSuccess();
      onClose();
    } catch (err: any) {
      console.error('Registration fee payment error:', err);
      setError(err.response?.data?.message || 'Payment failed. Please try again.');
    } finally {
      setPaymentLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-2xl font-bold text-gray-900">Platform Registration</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-gray-600">Loading registration information...</p>
            </div>
          ) : registrationFee ? (
            <div className="space-y-6">
              {/* Registration Fee Info */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <div className="text-center">
                  <h4 className="text-xl font-semibold text-blue-900 mb-2">
                    {registrationFee.description}
                  </h4>
                  <div className="text-3xl font-bold text-blue-600 mb-2">
                    ₹{registrationFee.amount.toFixed(2)} {registrationFee.currency}
                  </div>
                  <p className="text-blue-700">
                    One-time payment • Lifetime access
                  </p>
                </div>
              </div>

              {/* Features */}
              <div>
                <h5 className="text-lg font-semibold text-gray-900 mb-3">What you get:</h5>
                <ul className="space-y-2">
                  {registrationFee.features.map((feature, index) => (
                    <li key={index} className="flex items-center">
                      <CheckCircleIcon className="h-5 w-5 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Payment Method Selection */}
              <div>
                <h5 className="text-lg font-semibold text-gray-900 mb-3">Payment Method</h5>
                <div className="space-y-2">
                  <label className="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="card"
                      checked={selectedPaymentMethod === 'card'}
                      onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                      className="mr-3"
                    />
                    <CreditCardIcon className="h-5 w-5 text-gray-400 mr-3" />
                    <span className="text-gray-700">Credit/Debit Card</span>
                  </label>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md">
                  {error}
                </div>
              )}

              {/* Payment Button */}
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  onClick={onClose}
                  className="px-6 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handlePayment}
                  disabled={paymentLoading}
                  className="px-6 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {paymentLoading ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Processing...
                    </div>
                  ) : (
                    `Pay ₹${registrationFee.amount.toFixed(2)}`
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-red-600">Failed to load registration information</p>
              <button
                onClick={onClose}
                className="mt-4 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RegistrationFeeModal;
