import React from 'react'
import { FiCheckCircle, FiTruck } from 'react-icons/fi'
import { formatDeliveryDay } from '../../utils/formatters'

/** "Delivery by Tue, 29 Dec" while an order is on its way, and the real date once it has arrived. */
const DeliveryPromise = ({ order, className = '' }) => {
  const { status, deliveryDate, expectedDeliveryDate } = order
  if (['CANCELLED', 'RETURNED', 'REFUNDED', 'FAILED'].includes(status)) return null
  if (status === 'DELIVERED') {
    return deliveryDate ? <p className={`flex items-center gap-2 font-semibold text-emerald-700 ${className}`}><FiCheckCircle className="shrink-0" aria-hidden="true" /> Delivered on {formatDeliveryDay(deliveryDate)}</p> : null
  }
  if (!expectedDeliveryDate) return null
  const late = new Date(`${expectedDeliveryDate}T23:59:59`) < new Date()
  return (
    <p className={`flex items-center gap-2 font-semibold ${late ? 'text-accent-700' : 'text-ink-900'} ${className}`}>
      <FiTruck className="shrink-0 text-brand-600" aria-hidden="true" /> {late ? `Running late, was expected by ${formatDeliveryDay(expectedDeliveryDate)}` : `Delivery by ${formatDeliveryDay(expectedDeliveryDate)}`}
    </p>
  )
}

export default DeliveryPromise
