import React, { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import orderService from '../services/orderService'
import { errorMessage } from '../services/api'
import OrderTimeline from '../components/Order/OrderTimeline'
import StatusBadge from '../components/Common/StatusBadge'
import { formatCurrency, formatDateShort } from '../utils/formatters'
import { Alert, Button, PageHeader } from '../components/ui'
import { FiArrowRight, FiSearch, FiTruck } from 'react-icons/fi'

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
    <div className="container max-w-3xl py-8 sm:py-12">
      <PageHeader title="Track your order" subtitle={<>Enter the order number from your confirmation email or <Link to="/orders" className="link">My Orders</Link>.</>} />
      <form onSubmit={track} className="card mb-6 flex gap-2 p-2">
        <input value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} placeholder="e.g. FK179803848544204BD" aria-label="Order number"
          className="min-w-0 flex-1 rounded-xl px-4 text-base text-ink-900 placeholder:text-ink-400 focus:outline-none" />
        <Button type="submit" loading={loading} icon={<FiSearch />}>{loading ? 'Tracking...' : 'Track'}</Button>
      </form>
      {error && <Alert>{error}</Alert>}
      {order && (
        <div className="card animate-fade-up space-y-7 p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="break-all text-lg font-bold">Order #{order.orderNumber}</h2>
              <p className="mt-1 text-sm text-ink-500">Placed on {formatDateShort(order.orderDate)} · {order.totalItems} {order.totalItems === 1 ? 'item' : 'items'} · {formatCurrency(order.finalAmount)}</p>
            </div>
            <StatusBadge status={order.status} />
          </div>
          <OrderTimeline order={order} />
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-ink-100 pt-5">
            {order.trackingNumber
              ? <p className="flex items-center gap-2 text-sm"><FiTruck /> {order.courierName} · <span className="font-mono">{order.trackingNumber}</span></p>
              : <p className="text-sm text-ink-500">A tracking number will appear here once the order ships.</p>}
            <Button to={`/order/${order.id}`} variant="soft" size="sm">Order details <FiArrowRight /></Button>
          </div>
        </div>
      )}
    </div>
  )
}

export default TrackOrderPage
