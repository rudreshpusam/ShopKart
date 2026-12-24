import React, { useCallback, useEffect, useState } from 'react'
import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom'
import orderService from '../services/orderService'
import paymentService from '../services/paymentService'
import { errorMessage } from '../services/api'
import { FiTruck, FiMapPin, FiCreditCard, FiDownload, FiXCircle, FiRotateCcw, FiGift, FiArrowLeft, FiPackage } from 'react-icons/fi'
import StatusBadge from '../components/Common/StatusBadge'
import Loader from '../components/Common/Loader'
import OrderTimeline from '../components/Order/OrderTimeline'
import PaymentDetailsForm, { emptyPaymentDetails, validatePaymentDetails, buildPaymentRequest } from '../components/Payment/PaymentDetailsForm'
import ProductImage from '../components/ui/ProductImage'
import { Alert, Button, EmptyState, Field } from '../components/ui'
import { formatCurrency, formatDateShort, formatDateTime, formatPaymentMethod } from '../utils/formatters'
import toast from 'react-hot-toast'

const RETURN_REASONS = ['Damaged or defective product', 'Wrong item delivered', 'Item not as described', 'Size or fit issue', 'No longer needed']
const RETURN_WINDOW_DAYS = 7

const OrderDetailPage = () => {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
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
      const started = await paymentService.processPayment(buildPaymentRequest(order, payMethod, payDetails))
      if (started.status === 'PENDING') {
        navigate(`/pay/${order.id}`)
        return
      }
      toast.success('Payment successful! Your order is confirmed.')
      setShowPay(false)
      setPayDetails(emptyPaymentDetails)
      await loadOrder()
    } catch (error) {
      toast.error(errorMessage(error, 'Payment failed'))
      loadOrder()
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <Loader />
  if (!order) {
    return (
      <div className="container py-12">
        <EmptyState icon={<FiPackage />} title="Order not found" text={loadError}><Button to="/orders">Back to my orders</Button></EmptyState>
      </div>
    )
  }

  const canCancel = ['PENDING', 'CONFIRMED', 'PROCESSING'].includes(order.status)
  const deliveredAt = order.deliveryDate ? new Date(order.deliveryDate) : null
  const returnUntil = deliveredAt ? new Date(deliveredAt.getTime() + RETURN_WINDOW_DAYS * 86400000) : null
  const canReturn = order.status === 'DELIVERED' && returnUntil && returnUntil > new Date()
  const needsPayment = order.paymentMethod !== 'CASH_ON_DELIVERY' &&
    ['PENDING', 'FAILED'].includes(order.paymentStatus) && !['CANCELLED', 'RETURNED'].includes(order.status)

  const row = 'flex items-center justify-between gap-4'

  return (
    <div className="container max-w-5xl space-y-6 py-8 sm:py-10">
      <Link to="/orders" className="link inline-flex items-center gap-1.5 text-sm"><FiArrowLeft /> My orders</Link>

      {searchParams.get('placed') && order.status !== 'CANCELLED' && (
        <Alert tone="success"><strong className="block text-base">Thank you! Your order has been placed.</strong> A confirmation email is on its way.</Alert>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="break-all text-xl font-extrabold sm:text-3xl">Order #{order.orderNumber}</h1>
            <StatusBadge status={order.status} />
          </div>
          <p className="mt-1 text-sm text-ink-500">Placed on {formatDateTime(order.orderDate)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={handleInvoice} icon={<FiDownload />}>Invoice</Button>
          {canReturn && !showReturn && <Button variant="secondary" size="sm" onClick={() => setShowReturn(true)} icon={<FiRotateCcw />}>Return</Button>}
          {canCancel && <Button variant="dangerSoft" size="sm" onClick={handleCancel} disabled={busy} icon={<FiXCircle />}>Cancel order</Button>}
        </div>
      </div>

      {needsPayment && (
        <section aria-label="Payment needed" className="rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-amber-900">
              <strong>{order.paymentStatus === 'FAILED' ? `${payment?.gatewayResponse || 'Your last payment attempt failed'}.` : 'Payment is pending for this order.'}</strong>{' '}
              Pay {formatCurrency(order.finalAmount)} to confirm it.
            </p>
            {!showPay && <Button variant="accent" onClick={() => setShowPay(true)}>Pay now</Button>}
          </div>
          {showPay && (
            <form onSubmit={handlePay} className="mt-4 rounded-2xl bg-white p-4 sm:p-5">
              <PaymentDetailsForm method={payMethod} onMethodChange={setPayMethod} details={payDetails} onDetailsChange={setPayDetails} allowCod={false} />
              <div className="mt-5 flex gap-3">
                <Button variant="secondary" onClick={() => setShowPay(false)}>Later</Button>
                <Button type="submit" className="flex-1" loading={busy}>{busy ? 'Processing...' : `Pay ${formatCurrency(order.finalAmount)}`}</Button>
              </div>
            </form>
          )}
        </section>
      )}

      {showReturn && (
        <form onSubmit={handleReturn} className="card space-y-4 p-5 sm:p-6">
          <div>
            <h2 className="text-lg font-bold">Return this order</h2>
            <p className="mt-1 text-sm text-ink-500">Returns are accepted until {formatDateShort(returnUntil)}. The full amount is refunded to your original payment method.</p>
          </div>
          <Field label="Reason">
            <select value={returnReason} onChange={(e) => setReturnReason(e.target.value)} className="input">{RETURN_REASONS.map((r) => <option key={r}>{r}</option>)}</select>
          </Field>
          <Field label="Tell us more (optional)"><textarea value={returnNote} onChange={(e) => setReturnNote(e.target.value)} rows={2} maxLength={250} className="input" /></Field>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setShowReturn(false)}>Cancel</Button>
            <Button type="submit" disabled={busy}>Request return</Button>
          </div>
        </form>
      )}

      <section aria-label="Tracking" className="card p-5 sm:p-7">
        <OrderTimeline order={order} />
        {order.trackingNumber && (
          <p className="mt-6 flex flex-wrap items-center gap-2 border-t border-ink-100 pt-4 text-sm"><FiTruck /> {order.courierName} · Tracking number <span className="font-mono font-semibold text-ink-900">{order.trackingNumber}</span></p>
        )}
      </section>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <section className="card p-5 sm:p-6">
          <h2 className="text-lg font-bold">Items</h2>
          <ul className="mt-2 divide-y divide-ink-100">
            {order.items?.map((item) => (
              <li key={`${item.productId}-${item.size}-${item.color}`} className="flex items-center gap-4 py-4 last:pb-0">
                <span className="h-16 w-16 shrink-0 overflow-hidden rounded-xl sm:h-20 sm:w-20"><ProductImage src={item.productImage} name={item.productName} /></span>
                <div className="min-w-0 flex-1">
                  <Link to={`/product/${item.productId}`} className="font-semibold text-ink-900 hover:text-brand-600">{item.productName}</Link>
                  <p className="mt-0.5 text-sm text-ink-500">Qty {item.quantity} × {formatCurrency(item.price)}{item.size ? ` · Size ${item.size}` : ''}{item.color ? ` · ${item.color}` : ''}</p>
                  {order.status === 'DELIVERED' && <Link to={`/product/${item.productId}`} className="link text-xs">Rate & review this product</Link>}
                </div>
                <p className="font-semibold text-ink-900">{formatCurrency(item.totalPrice)}</p>
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-6">
          <section className="card p-5 text-sm">
            <h2 className="mb-3 flex items-center gap-2 text-base font-bold"><FiMapPin className="text-brand-600" /> Delivery address</h2>
            <p className="whitespace-pre-line">{order.shippingAddress || '—'}</p>
          </section>
          <section className="card p-5 text-sm">
            <h2 className="mb-3 flex items-center gap-2 text-base font-bold"><FiCreditCard className="text-brand-600" /> Payment</h2>
            <dl className="space-y-2.5">
              <div className={row}><dt className="text-ink-500">Method</dt><dd>{formatPaymentMethod(order.paymentMethod)}</dd></div>
              <div className={row}><dt className="text-ink-500">Status</dt><dd><StatusBadge status={order.paymentStatus} /></dd></div>
              {payment?.transactionId && <div className={row}><dt className="text-ink-500">Transaction</dt><dd className="break-all text-right font-mono text-xs">{payment.transactionId}</dd></div>}
              {payment?.refundAmount && <div className={`${row} text-emerald-700`}><dt>Refunded</dt><dd>{formatCurrency(payment.refundAmount)}</dd></div>}
              <div className={`${row} border-t border-ink-100 pt-3`}><dt className="text-ink-500">Items total</dt><dd>{formatCurrency(order.totalAmount)}</dd></div>
              {Number(order.discount) > 0 && <div className={`${row} text-emerald-700`}><dt>Discount</dt><dd>-{formatCurrency(order.discount)}</dd></div>}
              <div className={row}><dt className="text-ink-500">Delivery</dt><dd>{Number(order.shippingCharge) ? formatCurrency(order.shippingCharge) : 'FREE'}</dd></div>
              <div className={`${row} border-t border-ink-100 pt-3 font-display text-lg font-extrabold text-ink-900`}><dt>Total</dt><dd>{formatCurrency(order.finalAmount)}</dd></div>
            </dl>
          </section>
          {(order.giftWrap || order.orderNotes) && (
            <section className="card space-y-2 p-5 text-sm">
              {order.giftWrap && <p className="flex items-center gap-2"><FiGift className="text-brand-600" /> Gift wrapped{order.giftMessage ? `: “${order.giftMessage}”` : ''}</p>}
              {order.orderNotes && <p className="whitespace-pre-line text-ink-600">{order.orderNotes}</p>}
            </section>
          )}
        </div>
      </div>
    </div>
  )
}

export default OrderDetailPage
