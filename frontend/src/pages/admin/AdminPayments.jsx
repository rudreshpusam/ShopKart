import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import adminService from '../../services/adminService'
import { errorMessage } from '../../services/api'
import { StatCard } from '../../components/Admin/DashboardStats'
import StatusBadge, { prettyStatus } from '../../components/Common/StatusBadge'
import { formatCurrency, formatDateTime, formatPaymentMethod } from '../../utils/formatters'
import Loader from '../../components/Common/Loader'
import { FilterChips, PageHeader } from '../../components/ui'
import toast from 'react-hot-toast'

const AdminPayments = () => {
  const [payments, setPayments] = useState(null)
  const [status, setStatus] = useState('ALL')

  const load = () => adminService.getPayments()
    .then((list) => setPayments([...(list || [])].sort((a, b) => new Date(b.paymentDate || 0) - new Date(a.paymentDate || 0))))
    .catch((e) => { toast.error(errorMessage(e, 'Could not load payments')); setPayments([]) })

  useEffect(() => { load() }, [])

  const refund = async (p) => {
    if (!window.confirm(`Refund ${formatCurrency(p.amount)} for order ${p.orderNumber}? This is a simulated refund.`)) return
    try {
      await adminService.refundPayment(p.id)
      toast.success('Refund processed')
      load()
    } catch (error) {
      toast.error(errorMessage(error, 'Could not refund'))
    }
  }

  if (payments === null) return <Loader />
  const statuses = ['ALL', ...new Set(payments.map((p) => p.status))]
  const rows = payments.filter((p) => status === 'ALL' || p.status === status)
  const collected = payments.filter((p) => p.status === 'COMPLETED').reduce((s, p) => s + Number(p.amount || 0), 0)
  const refunded = payments.reduce((s, p) => s + Number(p.refundAmount || 0), 0)

  return (
    <div>
      <PageHeader title="Payments" />
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-5">
        <StatCard title="Transactions" value={payments.length} />
        <StatCard title="Collected" value={formatCurrency(collected)} />
        <StatCard title="Refunded" value={formatCurrency(refunded)} />
      </div>
      <div className="mb-4"><FilterChips label="Payment status" value={status} onChange={setStatus} options={statuses.map((s) => ({ value: s, label: s === 'ALL' ? 'All' : prettyStatus(s) }))} /></div>
      <div className="card overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr><th>Date</th><th>Order</th><th>Method</th><th>Transaction</th><th className="text-right">Amount</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {rows.length === 0 ? <tr><td colSpan={7} className="!py-14 text-center text-ink-500">No payments.</td></tr> : rows.map((p) => (
              <tr key={p.id}>
                <td className="whitespace-nowrap">{formatDateTime(p.paymentDate)}</td>
                <td><Link to={`/admin/orders?view=${p.orderId}`} className="font-mono link">{p.orderNumber}</Link></td>
                <td>{formatPaymentMethod(p.paymentMethod)}</td>
                <td className="font-mono text-xs">{p.transactionId || '—'}</td>
                <td className="text-right">{formatCurrency(p.amount)}{p.refundAmount && <div className="text-xs text-accent-700">-{formatCurrency(p.refundAmount)}</div>}</td>
                <td><StatusBadge status={p.status} /></td>
                <td className="text-right">{p.status === 'COMPLETED' && <button onClick={() => refund(p)} className="btn btn-danger-soft btn-sm">Refund</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AdminPayments
