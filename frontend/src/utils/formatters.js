/**
 * Format price to Indian currency
 */
export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return '₹0'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    // whole rupees stay short, anything else shows both paise digits (₹129.70)
    minimumFractionDigits: Number.isInteger(Number(amount)) ? 0 : 2,
    maximumFractionDigits: 2
  }).format(amount)
}

/**
 * Format number with commas
 */
export const formatNumber = (number) => {
  return new Intl.NumberFormat('en-IN').format(number)
}

/**
 * Format percentage
 */
export const formatPercentage = (value) => {
  return `${Math.round(value)}%`
}

/**
 * Format date to readable string
 */
export const formatDateLong = (date) => {
  if (!date) return ''
  return new Date(date).toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

/**
 * Format date to short string
 */
export const formatDateShort = (date) => {
  if (!date) return ''
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

/**
 * Format a delivery day: "Tue, 29 Dec". Takes a plain date ("2026-12-29"), read as a local day.
 */
export const formatDeliveryDay = (date) => {
  if (!date) return ''
  return new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
}

/**
 * Format time
 */
export const formatTime = (date) => {
  if (!date) return ''
  return new Date(date).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

/**
 * Format date and time
 */
export const formatDateTime = (date) => {
  if (!date) return ''
  return `${formatDateShort(date)} at ${formatTime(date)}`
}

/**
 * Format file size
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

/**
 * Format order status
 */
export const formatOrderStatus = (status) => {
  const statusMap = {
    PENDING: 'Pending',
    CONFIRMED: 'Confirmed',
    PROCESSING: 'Processing',
    SHIPPED: 'Shipped',
    OUT_FOR_DELIVERY: 'Out for Delivery',
    DELIVERED: 'Delivered',
    CANCELLED: 'Cancelled',
    RETURNED: 'Returned',
    REFUNDED: 'Refunded'
  }
  return statusMap[status] || status
}

/**
 * Format payment method
 */
export const formatPaymentMethod = (method) => {
  const methodMap = {
    CREDIT_CARD: 'Credit Card',
    DEBIT_CARD: 'Debit Card',
    NET_BANKING: 'Net Banking',
    UPI: 'UPI',
    CASH_ON_DELIVERY: 'Cash on Delivery',
    WALLET: 'Wallet'
  }
  return methodMap[method] || method
}

/**
 * Format card number with spaces
 */
export const formatCardNumber = (value) => {
  const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
  const matches = v.match(/\d{4,16}/g)
  const match = (matches && matches[0]) || ''
  const parts = []
  for (let i = 0; i < match.length; i += 4) {
    parts.push(match.substring(i, i + 4))
  }
  return parts.length ? parts.join(' ') : value
}

/**
 * Mask card number
 */
export const maskCardNumber = (cardNumber) => {
  const last4 = cardNumber?.slice(-4)
  return `**** **** **** ${last4}`
}

/**
 * Format phone number
 */
export const formatPhoneNumber = (phone) => {
  if (!phone) return ''
  const cleaned = phone.replace(/\D/g, '')
  const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/)
  if (match) {
    return `+91 ${match[1]}-${match[2]}-${match[3]}`
  }
  return phone
}

/**
 * Format address
 */
export const formatAddress = (address) => {
  if (!address) return ''
  const parts = [
    address.streetAddress,
    address.landmark,
    address.city,
    address.state,
    address.pincode
  ].filter(Boolean)
  return parts.join(', ')
}

/**
 * Format name (capitalize first letter)
 */
export const formatName = (name) => {
  if (!name) return ''
  return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase()
}

/**
 * Format full name
 */
export const formatFullName = (firstName, lastName) => {
  return [formatName(firstName), formatName(lastName)].filter(Boolean).join(' ')
}

/**
 * Format slug from string
 */
export const formatSlug = (text) => {
  return text
    ?.toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}

/**
 * Format discount tag
 */
export const formatDiscount = (discountPercent) => {
  if (!discountPercent || discountPercent <= 0) return ''
  return `${Math.round(discountPercent)}% off`
}

/**
 * Format delivery estimate
 */
export const formatDeliveryEstimate = (days = 5) => {
  const today = new Date()
  const delivery = new Date(today.setDate(today.getDate() + days))
  return delivery.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  })
}