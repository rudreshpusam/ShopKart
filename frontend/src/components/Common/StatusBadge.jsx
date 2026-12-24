import React from 'react'
import { Badge } from '../ui'

const TONES = {
  PENDING: 'warning', CONFIRMED: 'brand', PROCESSING: 'brand', SHIPPED: 'brand', OUT_FOR_DELIVERY: 'brand',
  DELIVERED: 'success', COMPLETED: 'success', CANCELLED: 'danger', FAILED: 'danger', RETURNED: 'accent'
}

export const prettyStatus = (status = '') =>
  status.toString().replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())

const StatusBadge = ({ status, className = '' }) => {
  if (!status) return null
  return (
    <Badge tone={TONES[status] || 'neutral'} className={className}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" /> {prettyStatus(status)}
    </Badge>
  )
}

export default StatusBadge
