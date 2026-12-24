import React from 'react'
import { FiCheck, FiX, FiRotateCcw } from 'react-icons/fi'
import { formatDateShort } from '../../utils/formatters'
import DeliveryPromise from './DeliveryPromise'

const FLOW = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED']
const LABELS = { PENDING: 'Ordered', CONFIRMED: 'Confirmed', PROCESSING: 'Packed', SHIPPED: 'Shipped', DELIVERED: 'Delivered' }

/** Horizontal progress tracker for an order's status. */
const OrderTimeline = ({ order }) => {
  if (!order) return null
  const { status } = order

  if (status === 'CANCELLED' || status === 'RETURNED') {
    const Icon = status === 'CANCELLED' ? FiX : FiRotateCcw
    return (
      <div className={`flex items-center gap-3 rounded-2xl p-4 ${status === 'CANCELLED' ? 'bg-red-50 text-red-700' : 'bg-accent-50 text-accent-700'}`}>
        <Icon size={20} />
        <div>
          <p className="font-semibold">{status === 'CANCELLED' ? 'Order cancelled' : 'Order returned'}</p>
          {order.cancellationDate && <p className="text-sm">on {formatDateShort(order.cancellationDate)}</p>}
          {order.paymentStatus === 'REFUNDED' && <p className="text-sm">Your refund has been processed.</p>}
        </div>
      </div>
    )
  }

  const current = status === 'OUT_FOR_DELIVERY' ? FLOW.indexOf('SHIPPED') : Math.max(0, FLOW.indexOf(status))
  return (
    <>
    <DeliveryPromise order={order} className="mb-5 text-base" />
    <ol className="flex items-start" aria-label="Order progress">
      {FLOW.map((step, i) => {
        const done = i <= current
        const date = step === 'PENDING' ? order.orderDate : step === 'DELIVERED' ? order.deliveryDate : null
        return (
          <li key={step} className="relative flex flex-1 flex-col items-center" aria-current={i === current ? 'step' : undefined}>
            {i > 0 && <div className={`absolute right-1/2 top-4 h-1 w-full -translate-y-1/2 ${done ? 'bg-brand-600' : 'bg-ink-100'}`} aria-hidden="true" />}
            <div className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${done ? 'bg-brand-600 text-white' : 'bg-ink-100 text-ink-500'} ${i === current ? 'ring-4 ring-brand-100' : ''}`}>
              {done ? <FiCheck strokeWidth={3} aria-hidden="true" /> : i + 1}
            </div>
            <span className={`mt-2.5 text-center text-[11px] sm:text-xs ${done ? 'font-semibold text-ink-900' : 'text-ink-500'}`}>{LABELS[step]}</span>
            {date && <span className="text-center text-[10px] text-ink-500 sm:text-[11px]">{formatDateShort(date)}</span>}
          </li>
        )
      })}
    </ol>
    </>
  )
}

export default OrderTimeline
