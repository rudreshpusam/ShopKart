import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import paymentService from '../services/paymentService'
import { errorMessage } from '../services/api'
import StatusBadge from '../components/Common/StatusBadge'
import Loader from '../components/Common/Loader'
import { formatCurrency, formatDateTime } from '../utils/formatters'
import { FiCreditCard } from 'react-icons/fi'

const PaymentsPage = () => {
  const [payments, setPayments] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    paymentService.getUserPayments()
      .then((list) => setPayments([...(list || [])].sort((a, b) => new Date(b.paymentDate || 0) - new Date(a.paymentDate || 0))))
      .catch((err) => { setError(errorMessage(err, 'Could not load payments')); setPayments([]) })
  }, [])

  if (payments === null) return <div className="container mx-auto px-4 py-8"><Loader /></div>

  return (
    <div className="container mx-auto px-4 py-8">
      <h2 className="text-3xl font-bold mb-6 flex items-center gap-3"><FiCreditCard className="text-blue-600" /> My Payments</h2>
      {error && <div className="bg-red-50 text-red-700 rounded-lg p-4 mb-4">{error}</div>}
      {payments.length === 0 ? (
        <p className="text-gray-500 bg-white rounded-lg shadow-md p-8 text-center">No payments yet.</p>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-500">
              <tr>
                <th className="p-3">Date</th><th className="p-3">Order</th><th className="p-3">Method</th>
                <th className="p-3">Transaction</th><th className="p-3 text-right">Amount</th><th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="p-3 whitespace-nowrap">{formatDateTime(p.paymentDate)}</td>
                  <td className="p-3"><Link to={`/order/${p.orderId}`} className="text-blue-600 hover:underline">{p.orderNumber}</Link></td>
                  <td className="p-3">{p.paymentMethod?.replace(/_/g, ' ')}</td>
                  <td className="p-3 font-mono text-xs">{p.transactionId || '—'}</td>
                  <td className="p-3 text-right font-semibold">
                    {formatCurrency(p.amount)}
                    {p.refundAmount && <div className="text-xs text-green-600 font-normal">Refunded {formatCurrency(p.refundAmount)}</div>}
                  </td>
                  <td className="p-3"><StatusBadge status={p.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default PaymentsPage
