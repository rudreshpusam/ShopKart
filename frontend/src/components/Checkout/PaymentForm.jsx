import React, { useState } from 'react'
import { FiCreditCard, FiSmartphone, FiDollarSign, FiShield } from 'react-icons/fi'

const PaymentForm = ({ onSelectPayment, selectedPayment }) => {
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    cardHolder: '',
    expiry: '',
    cvv: ''
  })
  const [upiId, setUpiId] = useState('')

  const paymentMethods = [
    {
      id: 'UPI',
      name: 'UPI',
      icon: <FiSmartphone size={24} />,
      description: 'Pay using UPI apps like Google Pay, PhonePe',
      color: 'bg-purple-50 border-purple-500 text-purple-600'
    },
    {
      id: 'CREDIT_CARD',
      name: 'Credit Card',
      icon: <FiCreditCard size={24} />,
      description: 'Visa, Mastercard, American Express',
      color: 'bg-blue-50 border-blue-500 text-blue-600'
    },
    {
      id: 'DEBIT_CARD',
      name: 'Debit Card',
      icon: <FiCreditCard size={24} />,
      description: 'All major bank debit cards accepted',
      color: 'bg-green-50 border-green-500 text-green-600'
    },
    {
      id: 'NET_BANKING',
      name: 'Net Banking',
      icon: <FiDollarSign size={24} />,
      description: 'Pay directly from your bank account',
      color: 'bg-orange-50 border-orange-500 text-orange-600'
    },
    {
      id: 'CASH_ON_DELIVERY',
      name: 'Cash on Delivery',
      icon: <FiDollarSign size={24} />,
      description: 'Pay when you receive the product',
      color: 'bg-yellow-50 border-yellow-500 text-yellow-600'
    }
  ]

  const banks = [
    'State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank',
    'Punjab National Bank', 'Bank of Baroda', 'Kotak Mahindra Bank'
  ]

  const [selectedBank, setSelectedBank] = useState('')

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
    const matches = v.match(/\d{4,16}/g)
    const match = (matches && matches[0]) || ''
    const parts = []
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4))
    }
    if (parts.length) {
      return parts.join(' ')
    } else {
      return value
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-bold text-gray-800 mb-6">Payment Method</h3>

      {/* Payment Options */}
      <div className="space-y-3 mb-6">
        {paymentMethods.map((method) => (
          <div
            key={method.id}
            className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
              selectedPayment === method.id
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-blue-300'
            }`}
            onClick={() => onSelectPayment(method.id)}
          >
            <div className="flex items-center space-x-4">
              <div className={`p-2 rounded-lg ${method.color.split(' ')[0]}`}>
                <span className={method.color.split(' ')[2]}>{method.icon}</span>
              </div>
              <div>
                <p className="font-semibold text-gray-800">{method.name}</p>
                <p className="text-sm text-gray-500">{method.description}</p>
              </div>
              <div className="ml-auto">
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  selectedPayment === method.id ? 'border-blue-600' : 'border-gray-300'
                }`}>
                  {selectedPayment === method.id && (
                    <div className="w-3 h-3 rounded-full bg-blue-600"></div>
                  )}
                </div>
              </div>
            </div>

            {/* Card Details Form */}
            {selectedPayment === method.id && (method.id === 'CREDIT_CARD' || method.id === 'DEBIT_CARD') && (
              <div className="mt-4 pl-4 border-l-2 border-blue-200">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Card Number</label>
                    <input
                      type="text"
                      value={cardDetails.cardNumber}
                      onChange={(e) => setCardDetails({...cardDetails, cardNumber: formatCardNumber(e.target.value)})}
                      placeholder="1234 5678 9012 3456"
                      maxLength="19"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Card Holder Name</label>
                    <input
                      type="text"
                      value={cardDetails.cardHolder}
                      onChange={(e) => setCardDetails({...cardDetails, cardHolder: e.target.value})}
                      placeholder="John Doe"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
                    <input
                      type="text"
                      value={cardDetails.expiry}
                      onChange={(e) => setCardDetails({...cardDetails, expiry: e.target.value})}
                      placeholder="MM/YY"
                      maxLength="5"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">CVV</label>
                    <input
                      type="password"
                      value={cardDetails.cvv}
                      onChange={(e) => setCardDetails({...cardDetails, cvv: e.target.value})}
                      placeholder="123"
                      maxLength="4"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* UPI Form */}
            {selectedPayment === method.id && method.id === 'UPI' && (
              <div className="mt-4 pl-4 border-l-2 border-blue-200">
                <label className="block text-sm font-medium text-gray-700 mb-1">UPI ID</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="username@upi"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </div>
            )}

            {/* Net Banking Form */}
            {selectedPayment === method.id && method.id === 'NET_BANKING' && (
              <div className="mt-4 pl-4 border-l-2 border-blue-200">
                <label className="block text-sm font-medium text-gray-700 mb-1">Select Bank</label>
                <select
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                >
                  <option value="">Choose your bank</option>
                  {banks.map((bank) => (
                    <option key={bank} value={bank}>{bank}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Security Note */}
      <div className="flex items-center space-x-2 text-sm text-gray-500 bg-gray-50 p-3 rounded-lg">
        <FiShield className="text-green-600" />
        <span>Your payment information is secure. We use encryption to protect your data.</span>
      </div>
    </div>
  )
}

export default PaymentForm