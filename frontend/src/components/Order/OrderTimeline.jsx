import React from 'react'
import { FiCheck, FiX, FiRotateCcw } from 'react-icons/fi'
import { formatDateShort } from '../../utils/formatters'

const FLOW = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED']
const LABELS = { PENDING: 'Ordered', CONFIRMED: 'Confirmed', PROCESSING: 'Packed', SHIPPED: 'Shipped', DELIVERED: 'Delivered' }

/** Horizontal progress tracker for an order's status. */
const OrderTimeline = ({ order }) => {
  if (!order) return null
  const { status } = order

  if (status === 'CANCELLED' || status === 'RETURNED') {
    const Icon = status === 'CANCELLED' ? FiX : FiRotateCcw
    return (
      <div className={`flex items-center gap-3 p-4 rounded-lg ${status === 'CANCELLED' ? 'bg-red-50 text-red-700' : 'bg-orange-50 text-orange-700'}`}>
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
    <div className="flex items-start">
      {FLOW.map((step, i) => {
        const done = i <= current
        return (
          <div key={step} className="flex-1 flex flex-col items-center relative">
            {i > 0 && <div className={`absolute top-4 right-1/2 w-full h-1 ${i <= current ? 'bg-green-500' : 'bg-gray-200'}`} />}
            <div className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center ${done ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'}`}>
              {done ? <FiCheck /> : i + 1}
            </div>
            <span className={`mt-2 text-xs text-center ${done ? 'text-gray-800 font-medium' : 'text-gray-400'}`}>{LABELS[step]}</span>
            {step === 'PENDING' && <span className="text-[10px] text-gray-400">{formatDateShort(order.orderDate)}</span>}
            {step === 'DELIVERED' && order.deliveryDate && <span className="text-[10px] text-gray-400">{formatDateShort(order.deliveryDate)}</span>}
          </div>
        )
      })}
    </div>
  )
}

export default OrderTimeline
