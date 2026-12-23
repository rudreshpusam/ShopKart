import React, { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import orderService from '../services/orderService'
import { errorMessage } from '../services/api'
import OrderTimeline from '../components/Order/OrderTimeline'
import StatusBadge from '../components/Common/StatusBadge'
import { formatCurrency, formatDateShort } from '../utils/formatters'
import { FiSearch, FiTruck } from 'react-icons/fi'

const TrackOrderPage = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [orderNumber, setOrderNumber] = useState(searchParams.get('number') || '')
  const [order, setOrder] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const track = async (e) => {
    e?.preventDefault()
    if (!orderNumber.trim()) return
    setLoading(true)
    setError(null)
    setOrder(null)
    try {
      setOrder(await orderService.trackOrder(orderNumber.trim()))
      setSearchParams({ number: orderNumber.trim() })
    } catch (err) {
      setError(errorMessage(err, 'No order found with that number'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h2 className="text-3xl font-bold mb-2">Track your order</h2>
      <p className="text-gray-500 mb-6">Enter the order number from your confirmation email or <Link to="/orders" className="text-blue-600">My Orders</Link>.</p>

      <form onSubmit={track} className="flex gap-2 mb-8">
        <input value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} placeholder="e.g. ORD1734681234567"
          className="flex-1 px-4 py-3 border rounded-lg focus:outline-none focus:border-blue-500" />
        <button type="submit" disabled={loading} className="flex items-center gap-2 bg-blue-600 text-white px-6 rounded-lg disabled:opacity-50">
          <FiSearch /> {loading ? 'Tracking...' : 'Track'}
        </button>
      </form>

      {error && <div className="bg-red-50 text-red-700 rounded-lg p-4">{error}</div>}

      {order && (
        <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
          <div className="flex flex-wrap justify-between gap-3">
            <div>
              <p className="font-bold text-lg">Order #{order.orderNumber}</p>
              <p className="text-sm text-gray-500">Placed on {formatDateShort(order.orderDate)} · {order.totalItems} items · {formatCurrency(order.finalAmount)}</p>
            </div>
            <StatusBadge status={order.status} />
          </div>
          <OrderTimeline order={order} />
          {order.trackingNumber ? (
            <p className="text-sm flex items-center gap-2"><FiTruck /> {order.courierName} · <span className="font-mono">{order.trackingNumber}</span></p>
          ) : (
            <p className="text-sm text-gray-500">A tracking number will appear here once the order ships.</p>
          )}
          <Link to={`/order/${order.id}`} className="inline-block text-blue-600 font-medium">View full order details →</Link>
        </div>
      )}
    </div>
  )
}

export default TrackOrderPage
