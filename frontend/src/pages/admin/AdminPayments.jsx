import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import adminService from '../../services/adminService'
import { errorMessage } from '../../services/api'
import StatusBadge, { prettyStatus } from '../../components/Common/StatusBadge'
import { formatCurrency, formatDateTime } from '../../utils/formatters'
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

  if (payments === null) return <p className="text-gray-400">Loading…</p>
  const statuses = ['ALL', ...new Set(payments.map((p) => p.status))]
  const rows = payments.filter((p) => status === 'ALL' || p.status === status)
  const collected = payments.filter((p) => p.status === 'COMPLETED').reduce((s, p) => s + Number(p.amount || 0), 0)
  const refunded = payments.reduce((s, p) => s + Number(p.refundAmount || 0), 0)

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Payments</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-md p-4"><p className="text-sm text-gray-500">Transactions</p><p className="text-2xl font-bold">{payments.length}</p></div>
        <div className="bg-white rounded-lg shadow-md p-4"><p className="text-sm text-gray-500">Collected</p><p className="text-2xl font-bold text-green-600">{formatCurrency(collected)}</p></div>
        <div className="bg-white rounded-lg shadow-md p-4"><p className="text-sm text-gray-500">Refunded</p><p className="text-2xl font-bold text-orange-600">{formatCurrency(refunded)}</p></div>
      </div>
      <div className="flex flex-wrap gap-2 mb-4">
        {statuses.map((s) => (
          <button key={s} onClick={() => setStatus(s)} className={`px-3 py-1 rounded-full text-sm border ${status === s ? 'bg-blue-600 text-white border-blue-600' : 'bg-white'}`}>
            {s === 'ALL' ? 'All' : prettyStatus(s)}
          </button>
        ))}
      </div>
      <div className="bg-white rounded-lg shadow-md overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-500">
            <tr><th className="p-3">Date</th><th className="p-3">Order</th><th className="p-3">Method</th><th className="p-3">Transaction</th><th className="p-3 text-right">Amount</th><th className="p-3">Status</th><th className="p-3"></th></tr>
          </thead>
          <tbody className="divide-y">
            {rows.length === 0 ? <tr><td colSpan={7} className="p-6 text-center text-gray-400">No payments.</td></tr> : rows.map((p) => (
              <tr key={p.id}>
                <td className="p-3 whitespace-nowrap">{formatDateTime(p.paymentDate)}</td>
                <td className="p-3"><Link to={`/admin/orders?view=${p.orderId}`} className="font-mono text-blue-600 hover:underline">{p.orderNumber}</Link></td>
                <td className="p-3">{p.paymentMethod?.replace(/_/g, ' ')}</td>
                <td className="p-3 font-mono text-xs">{p.transactionId || '—'}</td>
                <td className="p-3 text-right">{formatCurrency(p.amount)}{p.refundAmount && <div className="text-xs text-orange-600">-{formatCurrency(p.refundAmount)}</div>}</td>
                <td className="p-3"><StatusBadge status={p.status} /></td>
                <td className="p-3 text-right">{p.status === 'COMPLETED' && <button onClick={() => refund(p)} className="text-red-600 hover:underline">Refund</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AdminPayments
