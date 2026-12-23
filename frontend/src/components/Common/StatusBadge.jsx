import React from 'react'

const COLORS = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  PROCESSING: 'bg-indigo-100 text-indigo-800',
  SHIPPED: 'bg-purple-100 text-purple-800',
  OUT_FOR_DELIVERY: 'bg-purple-100 text-purple-800',
  DELIVERED: 'bg-green-100 text-green-800',
  COMPLETED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
  FAILED: 'bg-red-100 text-red-800',
  RETURNED: 'bg-orange-100 text-orange-800',
  REFUNDED: 'bg-gray-200 text-gray-800',
  PARTIALLY_REFUNDED: 'bg-gray-200 text-gray-800'
}

export const prettyStatus = (status = '') =>
  status.toString().replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())

const StatusBadge = ({ status, className = '' }) => {
  if (!status) return null
  return (
    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${COLORS[status] || 'bg-gray-100 text-gray-800'} ${className}`}>
      {prettyStatus(status)}
    </span>
  )
}

export default StatusBadge
