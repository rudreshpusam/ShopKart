import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import paymentService from '../services/paymentService'
import { errorMessage } from '../services/api'
import StatusBadge from '../components/Common/StatusBadge'
import Loader from '../components/Common/Loader'
import { Alert, Button, EmptyState, PageHeader } from '../components/ui'
import { formatCurrency, formatDateTime, formatPaymentMethod } from '../utils/formatters'
import { FiCreditCard } from 'react-icons/fi'

const PaymentsPage = () => {
  const [payments, setPayments] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    paymentService.getUserPayments()
      .then((list) => setPayments([...(list || [])].sort((a, b) => new Date(b.paymentDate || 0) - new Date(a.paymentDate || 0))))
      .catch((err) => { setError(errorMessage(err, 'Could not load payments')); setPayments([]) })
  }, [])

  if (payments === null) return <Loader />

  return (
    <div className="container py-8 sm:py-10">
      <PageHeader title="My payments" subtitle="Every payment and refund on your orders." />
      {error && <Alert className="mb-5">{error}</Alert>}
      {payments.length === 0 ? (
        <EmptyState icon={<FiCreditCard />} title="No payments yet" text="Payments show up here after you place an order."><Button to="/products">Start shopping</Button></EmptyState>
      ) : (
        <div className="card overflow-x-auto">
          <table className="data-table">
            <thead><tr><th>Date</th><th>Order</th><th>Method</th><th>Transaction</th><th className="text-right">Amount</th><th>Status</th></tr></thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="whitespace-nowrap">{formatDateTime(p.paymentDate)}</td>
                  <td><Link to={`/order/${p.orderId}`} className="link">{p.orderNumber}</Link></td>
                  <td>{formatPaymentMethod(p.paymentMethod)}</td>
                  <td className="font-mono text-xs">{p.transactionId || '—'}</td>
                  <td className="text-right font-semibold text-ink-900">
                    {formatCurrency(p.amount)}
                    {p.refundAmount && <div className="text-xs font-normal text-emerald-700">Refunded {formatCurrency(p.refundAmount)}</div>}
                  </td>
                  <td><StatusBadge status={p.status} /></td>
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
