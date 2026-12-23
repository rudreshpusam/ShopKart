import React, { useCallback, useEffect, useState } from 'react'
import { useParams, Link, useSearchParams } from 'react-router-dom'
import orderService from '../services/orderService'
import paymentService from '../services/paymentService'
import { errorMessage } from '../services/api'
import { FiTruck, FiMapPin, FiCreditCard, FiDownload, FiXCircle, FiRotateCcw, FiGift, FiArrowLeft } from 'react-icons/fi'
import StatusBadge from '../components/Common/StatusBadge'
import Loader from '../components/Common/Loader'
import OrderTimeline from '../components/Order/OrderTimeline'
import PaymentDetailsForm, { emptyPaymentDetails, validatePaymentDetails, buildPaymentRequest } from '../components/Payment/PaymentDetailsForm'
import { formatCurrency, formatDateShort, formatDateTime } from '../utils/formatters'
import toast from 'react-hot-toast'

const RETURN_REASONS = ['Damaged or defective product', 'Wrong item delivered', 'Item not as described', 'Size or fit issue', 'No longer needed']
const RETURN_WINDOW_DAYS = 7

const OrderDetailPage = () => {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const [order, setOrder] = useState(null)
  const [payment, setPayment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [showReturn, setShowReturn] = useState(false)
  const [returnReason, setReturnReason] = useState(RETURN_REASONS[0])
  const [returnNote, setReturnNote] = useState('')
  const [showPay, setShowPay] = useState(searchParams.get('payment') === 'failed')
  const [payMethod, setPayMethod] = useState('UPI')
  const [payDetails, setPayDetails] = useState(emptyPaymentDetails)

  const loadOrder = useCallback(async () => {
    try {
      const data = await orderService.getOrderById(id)
      setOrder(data)
      setLoadError(null)
      if (data.paymentMethod && data.paymentMethod !== 'CASH_ON_DELIVERY') {
        paymentService.getPaymentByOrder(id).then(setPayment).catch(() => setPayment(null))
      }
    } catch (error) {
      setLoadError(errorMessage(error, 'Order not found'))
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    loadOrder()
  }, [loadOrder])

  useEffect(() => {
    if (order && order.paymentMethod && order.paymentMethod !== 'CASH_ON_DELIVERY') setPayMethod(order.paymentMethod)
  }, [order?.paymentMethod]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleCancel = async () => {
    if (!window.confirm('Cancel this order? Any payment made will be refunded.')) return
    setBusy(true)
    try {
      setOrder(await orderService.cancelOrder(order.id))
      toast.success('Order cancelled')
      loadOrder()
    } catch (error) {
      toast.error(errorMessage(error, 'Could not cancel the order'))
    } finally {
      setBusy(false)
    }
  }

  const handleReturn = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      const reason = returnNote.trim() ? `${returnReason}: ${returnNote.trim()}` : returnReason
      setOrder(await orderService.returnOrder(order.id, reason))
      setShowReturn(false)
      toast.success('Return accepted. Your refund is being processed.')
      loadOrder()
    } catch (error) {
      toast.error(errorMessage(error, 'Could not return the order'))
    } finally {
      setBusy(false)
    }
  }

  const handleInvoice = async () => {
    try {
      const blob = await orderService.downloadInvoice(order.id)
      const url = URL.createObjectURL(new Blob([blob], { type: 'text/html' }))
      const a = document.createElement('a')
      a.href = url
      a.download = `invoice-${order.orderNumber}.html`
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (error) {
      toast.error('Could not download the invoice')
    }
  }

  const handlePay = async (e) => {
    e.preventDefault()
    const problem = validatePaymentDetails(payMethod, payDetails)
    if (problem) {
      toast.error(problem)
      return
    }
    setBusy(true)
    try {
      await paymentService.processPayment(buildPaymentRequest(order, payMethod, payDetails))
      toast.success('Payment successful! Your order is confirmed.')
      setShowPay(false)
      setPayDetails(emptyPaymentDetails)
      await loadOrder()
    } catch (error) {
      toast.error(errorMessage(error, 'Payment failed'))
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <div className="container mx-auto px-4 py-8"><Loader /></div>
  if (!order) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold mb-2">Order not found</h2>
        <p className="text-gray-500 mb-4">{loadError}</p>
        <Link to="/orders" className="text-blue-600 underline">Back to my orders</Link>
      </div>
    )
  }

  const canCancel = ['PENDING', 'CONFIRMED', 'PROCESSING'].includes(order.status)
  const deliveredAt = order.deliveryDate ? new Date(order.deliveryDate) : null
  const returnUntil = deliveredAt ? new Date(deliveredAt.getTime() + RETURN_WINDOW_DAYS * 86400000) : null
  const canReturn = order.status === 'DELIVERED' && returnUntil && returnUntil > new Date()
  const needsPayment = order.paymentMethod !== 'CASH_ON_DELIVERY' &&
    ['PENDING', 'FAILED'].includes(order.paymentStatus) && !['CANCELLED', 'RETURNED'].includes(order.status)

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <Link to="/orders" className="inline-flex items-center text-blue-600 mb-4"><FiArrowLeft className="mr-1" /> My Orders</Link>

      {searchParams.get('placed') && order.status !== 'CANCELLED' && (
        <div className="bg-green-50 border border-green-200 text-green-800 rounded-lg p-4 mb-6">
          🎉 Thank you! Your order has been placed. A confirmation email is on its way.
        </div>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold">Order #{order.orderNumber}</h2>
          <p className="text-gray-500">Placed on {formatDateTime(order.orderDate)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusBadge status={order.status} className="text-sm" />
          <button onClick={handleInvoice} className="flex items-center gap-1 px-4 py-2 border rounded-lg hover:bg-gray-50 text-sm">
            <FiDownload /> Invoice
          </button>
          {canCancel && (
            <button onClick={handleCancel} disabled={busy} className="flex items-center gap-1 px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 text-sm disabled:opacity-50">
              <FiXCircle /> Cancel Order
            </button>
          )}
          {canReturn && !showReturn && (
            <button onClick={() => setShowReturn(true)} className="flex items-center gap-1 px-4 py-2 border border-orange-300 text-orange-600 rounded-lg hover:bg-orange-50 text-sm">
              <FiRotateCcw /> Return
            </button>
          )}
        </div>
      </div>

      {needsPayment && (
        <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-4 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-yellow-800">
              {order.paymentStatus === 'FAILED' ? 'Your last payment attempt failed.' : 'Payment is pending for this order.'}{' '}
              Pay {formatCurrency(order.finalAmount)} to confirm it.
            </p>
            {!showPay && <button onClick={() => setShowPay(true)} className="bg-orange-500 text-white px-4 py-2 rounded-lg">Pay Now</button>}
          </div>
          {showPay && (
            <form onSubmit={handlePay} className="mt-4 bg-white rounded-lg p-4">
              <PaymentDetailsForm method={payMethod} onMethodChange={setPayMethod} details={payDetails}
                onDetailsChange={setPayDetails} allowCod={false} />
              <div className="flex gap-3 mt-4">
                <button type="button" onClick={() => setShowPay(false)} className="px-4 py-2 border rounded-lg">Later</button>
                <button type="submit" disabled={busy} className="flex-1 bg-orange-500 text-white py-2 rounded-lg font-semibold disabled:opacity-50">
                  {busy ? 'Processing...' : `Pay ${formatCurrency(order.finalAmount)}`}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {showReturn && (
        <form onSubmit={handleReturn} className="bg-white rounded-lg shadow-md p-6 mb-6 space-y-3">
          <h3 className="font-bold text-lg">Return this order</h3>
          <p className="text-sm text-gray-500">Returns are accepted until {formatDateShort(returnUntil)}. The full amount is refunded to your original payment method.</p>
          <select value={returnReason} onChange={(e) => setReturnReason(e.target.value)} className="w-full px-3 py-2 border rounded-lg">
            {RETURN_REASONS.map((r) => <option key={r}>{r}</option>)}
          </select>
          <textarea value={returnNote} onChange={(e) => setReturnNote(e.target.value)} rows={2} maxLength={250}
            placeholder="Tell us more (optional)" className="w-full px-3 py-2 border rounded-lg" />
          <div className="flex gap-3">
            <button type="button" onClick={() => setShowReturn(false)} className="px-4 py-2 border rounded-lg">Cancel</button>
            <button type="submit" disabled={busy} className="bg-orange-500 text-white px-6 py-2 rounded-lg disabled:opacity-50">Request Return</button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <OrderTimeline order={order} />
        {order.trackingNumber && (
          <p className="mt-4 text-sm text-gray-600 flex items-center gap-2">
            <FiTruck /> {order.courierName} · Tracking number <span className="font-mono font-semibold">{order.trackingNumber}</span>
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-white rounded-lg shadow-md p-6">
          <h3 className="font-bold text-lg mb-4">Items</h3>
          <div className="divide-y">
            {order.items?.map((item) => (
              <div key={`${item.productId}-${item.size}-${item.color}`} className="flex items-center gap-4 py-3">
                <img src={item.productImage || 'https://placehold.co/60x60?text=No+Image'} alt={item.productName}
                  className="w-16 h-16 object-contain rounded bg-gray-50" />
                <div className="flex-1 min-w-0">
                  <Link to={`/product/${item.productId}`} className="font-medium hover:text-blue-600">{item.productName}</Link>
                  <p className="text-sm text-gray-500">
                    Qty {item.quantity} × {formatCurrency(item.price)}
                    {item.size ? ` · Size ${item.size}` : ''}{item.color ? ` · ${item.color}` : ''}
                  </p>
                  {order.status === 'DELIVERED' && (
                    <Link to={`/product/${item.productId}`} className="text-xs text-blue-600">Rate & review this product</Link>
                  )}
                </div>
                <p className="font-semibold">{formatCurrency(item.totalPrice)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="font-bold mb-3 flex items-center gap-2"><FiMapPin /> Delivery Address</h3>
            <p className="text-sm text-gray-600 whitespace-pre-line">{order.shippingAddress || '—'}</p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="font-bold mb-3 flex items-center gap-2"><FiCreditCard /> Payment</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span>Method</span><span>{order.paymentMethod?.replace(/_/g, ' ')}</span></div>
              <div className="flex justify-between"><span>Status</span><StatusBadge status={order.paymentStatus} /></div>
              {payment?.transactionId && <div className="flex justify-between"><span>Transaction</span><span className="font-mono text-xs">{payment.transactionId}</span></div>}
              {payment?.refundAmount && <div className="flex justify-between text-green-700"><span>Refunded</span><span>{formatCurrency(payment.refundAmount)}</span></div>}
              <hr />
              <div className="flex justify-between"><span>Items total</span><span>{formatCurrency(order.totalAmount)}</span></div>
              {Number(order.discount) > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatCurrency(order.discount)}</span></div>}
              <div className="flex justify-between"><span>Delivery</span><span>{Number(order.shippingCharge) ? formatCurrency(order.shippingCharge) : 'FREE'}</span></div>
              <div className="flex justify-between font-bold text-base border-t pt-2"><span>Total</span><span>{formatCurrency(order.finalAmount)}</span></div>
            </div>
          </div>

          {(order.giftWrap || order.orderNotes) && (
            <div className="bg-white rounded-lg shadow-md p-6 text-sm space-y-2">
              {order.giftWrap && <p className="flex items-center gap-2"><FiGift /> Gift wrapped{order.giftMessage ? `: “${order.giftMessage}”` : ''}</p>}
              {order.orderNotes && <p className="text-gray-600 whitespace-pre-line">{order.orderNotes}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default OrderDetailPage
