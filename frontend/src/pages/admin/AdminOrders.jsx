import React, { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import adminService from '../../services/adminService'
import orderService from '../../services/orderService'
import { errorMessage } from '../../services/api'
import Modal from '../../components/Admin/Modal'
import Pagination from '../../components/Common/Pagination'
import StatusBadge, { prettyStatus } from '../../components/Common/StatusBadge'
import OrderTimeline from '../../components/Order/OrderTimeline'
import { formatCurrency, formatDateTime } from '../../utils/formatters'
import toast from 'react-hot-toast'

const STATUSES = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED', 'RETURNED']
// What an admin can move an order to from each status
const NEXT = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PROCESSING', 'SHIPPED', 'CANCELLED'],
  PROCESSING: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['OUT_FOR_DELIVERY', 'DELIVERED'],
  OUT_FOR_DELIVERY: ['DELIVERED'],
  DELIVERED: ['RETURNED']
}

const AdminOrders = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const status = searchParams.get('status') || 'ALL'
  const [page, setPage] = useState(0)
  const [data, setData] = useState({ content: [], totalPages: 1, totalElements: 0 })
  const [loading, setLoading] = useState(true)
  const [viewing, setViewing] = useState(null)
  const [updating, setUpdating] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setData(await adminService.getOrders(status, page, 20))
    } catch (error) {
      toast.error(errorMessage(error, 'Could not load orders'))
    } finally {
      setLoading(false)
    }
  }, [status, page])

  useEffect(() => { load() }, [load])

  // /admin/orders?view=<id> opens that order (used by the Payments page)
  const viewId = searchParams.get('view')
  useEffect(() => {
    if (!viewId) return
    adminService.getOrder(viewId).then(setViewing).catch((e) => toast.error(errorMessage(e, 'Order not found')))
  }, [viewId])

  const downloadInvoice = async (order) => {
    try {
      const blob = await orderService.downloadInvoice(order.id)
      const url = URL.createObjectURL(new Blob([blob], { type: 'text/html' }))
      const link = document.createElement('a')
      link.href = url
      link.download = `invoice-${order.orderNumber}.html`
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (error) {
      toast.error('Could not download the invoice')
    }
  }

  const changeStatus = async (order, next) => {
    if (!next) return
    const warn = next === 'CANCELLED' ? ' Stock will be restored and any payment refunded.' : next === 'RETURNED' ? ' The payment will be refunded.' : ''
    if (!window.confirm(`Change order ${order.orderNumber} to ${prettyStatus(next)}?${warn}`)) return
    setUpdating(order.id)
    try {
      const updated = await adminService.updateOrderStatus(order.id, next)
      toast.success(`Order is now ${prettyStatus(updated.status)}`)
      if (viewing?.id === order.id) setViewing(updated)
      load()
    } catch (error) {
      toast.error(errorMessage(error, 'Could not update the order'))
    } finally {
      setUpdating(null)
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Orders <span className="text-lg text-gray-400">({data.totalElements})</span></h1>
      <div className="flex flex-wrap gap-2 mb-4">
        {['ALL', ...STATUSES].map((s) => (
          <button key={s} onClick={() => { setPage(0); setSearchParams(s === 'ALL' ? {} : { status: s }) }}
            className={`px-3 py-1 rounded-full text-sm border ${status === s ? 'bg-blue-600 text-white border-blue-600' : 'bg-white hover:bg-gray-50'}`}>
            {s === 'ALL' ? 'All' : prettyStatus(s)}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-500">
            <tr><th className="p-3">Order</th><th className="p-3">Customer</th><th className="p-3">Date</th><th className="p-3 text-right">Amount</th><th className="p-3">Payment</th><th className="p-3">Status</th><th className="p-3">Update</th></tr>
          </thead>
          <tbody className="divide-y">
            {loading ? <tr><td colSpan={7} className="p-6 text-center text-gray-400">Loading…</td></tr>
              : data.content.length === 0 ? <tr><td colSpan={7} className="p-6 text-center text-gray-400">No orders.</td></tr>
              : data.content.map((o) => (
                <tr key={o.id}>
                  <td className="p-3"><button onClick={() => setViewing(o)} className="font-mono text-blue-600 hover:underline">{o.orderNumber}</button><div className="text-xs text-gray-400">{o.totalItems} items</div></td>
                  <td className="p-3">{o.userName}</td>
                  <td className="p-3 whitespace-nowrap">{formatDateTime(o.orderDate)}</td>
                  <td className="p-3 text-right font-semibold">{formatCurrency(o.finalAmount)}</td>
                  <td className="p-3"><div className="text-xs">{o.paymentMethod?.replace(/_/g, ' ')}</div><StatusBadge status={o.paymentStatus} /></td>
                  <td className="p-3"><StatusBadge status={o.status} /></td>
                  <td className="p-3">
                    {NEXT[o.status] ? (
                      <select value="" disabled={updating === o.id} onChange={(e) => changeStatus(o, e.target.value)} className="border rounded px-2 py-1 text-sm">
                        <option value="">Move to…</option>
                        {NEXT[o.status].map((s) => <option key={s} value={s}>{prettyStatus(s)}</option>)}
                      </select>
                    ) : <span className="text-gray-300">—</span>}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4">
        <Pagination currentPage={page + 1} totalPages={data.totalPages || 1} onPageChange={(n) => setPage(n - 1)} totalItems={data.totalElements} itemsPerPage={20} />
      </div>

      {viewing && (
        <Modal title={`Order ${viewing.orderNumber}`} wide onClose={() => {
          setViewing(null)
          if (viewId) { const next = new URLSearchParams(searchParams); next.delete('view'); setSearchParams(next) }
        }}>
          <div className="space-y-5 text-sm">
            <OrderTimeline order={viewing} />
            <div className="grid grid-cols-2 gap-4">
              <div><p className="text-gray-500">Customer</p><p className="font-medium">{viewing.userName}</p></div>
              <div><p className="text-gray-500">Placed</p><p>{formatDateTime(viewing.orderDate)}</p></div>
              <div><p className="text-gray-500">Ship to</p><p className="whitespace-pre-line">{viewing.shippingAddress}</p></div>
              <div><p className="text-gray-500">Payment</p><p>{viewing.paymentMethod?.replace(/_/g, ' ')} · <StatusBadge status={viewing.paymentStatus} /></p>
                {viewing.trackingNumber && <p className="mt-2">{viewing.courierName} · <span className="font-mono">{viewing.trackingNumber}</span></p>}</div>
            </div>
            <table className="w-full">
              <tbody className="divide-y">
                {viewing.items?.map((i) => (
                  <tr key={`${i.productId}-${i.size}-${i.color}`}>
                    <td className="py-2">{i.productName}</td><td className="py-2 text-right">{i.quantity} × {formatCurrency(i.price)}</td><td className="py-2 text-right">{formatCurrency(i.totalPrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="text-right space-y-1">
              {Number(viewing.discount) > 0 && <p>Discount: -{formatCurrency(viewing.discount)}</p>}
              <p>Shipping: {formatCurrency(viewing.shippingCharge)}</p>
              <p className="font-bold text-base">Total: {formatCurrency(viewing.finalAmount)}</p>
            </div>
            {viewing.orderNotes && <p className="bg-gray-50 p-3 rounded whitespace-pre-line">{viewing.orderNotes}</p>}
            <button onClick={() => downloadInvoice(viewing)} className="text-blue-600 hover:underline">Download invoice</button>
            {NEXT[viewing.status] && (
              <div className="flex flex-wrap gap-2 justify-end">
                {NEXT[viewing.status].map((s) => (
                  <button key={s} onClick={() => changeStatus(viewing, s)} disabled={updating === viewing.id}
                    className={`px-4 py-2 rounded-lg text-white disabled:opacity-50 ${s === 'CANCELLED' || s === 'RETURNED' ? 'bg-red-600' : 'bg-blue-600'}`}>
                    Mark {prettyStatus(s)}
                  </button>
                ))}
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  )
}

export default AdminOrders
