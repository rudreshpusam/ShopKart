import React from 'react'
import { useSelector } from 'react-redux'
import { FiTag, FiShield } from 'react-icons/fi'
import { formatCurrency } from '../../utils/formatters'

export const DELIVERY_OPTIONS = [
  { id: 'STANDARD', name: 'Standard Delivery', eta: '5-7 days', extra: 0 },
  { id: 'EXPRESS', name: 'Express Delivery', eta: '2-3 days', extra: 99 },
  { id: 'SAME_DAY', name: 'Same Day Delivery', eta: 'Today', extra: 199 }
]

/** Mirrors the backend's pricing in OrderService: ₹40 below ₹500, plus the delivery option. */
export const calcShipping = (subtotalAfterDiscount, deliveryPreference = 'STANDARD') => {
  const base = subtotalAfterDiscount >= 500 ? 0 : 40
  const extra = DELIVERY_OPTIONS.find((o) => o.id === deliveryPreference)?.extra || 0
  return base + extra
}

const OrderSummary = ({ deliveryPreference = 'STANDARD', giftWrap = false }) => {
  const { items, totalAmount, discount, couponCode, finalAmount } = useSelector((state) => state.cart)
  const afterDiscount = finalAmount ?? totalAmount - discount
  const shipping = calcShipping(afterDiscount, deliveryPreference)
  const total = afterDiscount + shipping

  return (
    <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
      <h3 className="text-xl font-bold text-gray-800 mb-4">Order Summary</h3>

      <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
        {items?.map((item) => (
          <div key={item.id} className="flex items-center space-x-3">
            <img src={item.productImage || 'https://placehold.co/50x50?text=No+Image'} alt={item.productName}
              className="w-12 h-12 object-contain rounded" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 truncate">{item.productName}</p>
              <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
            </div>
            <p className="text-sm font-semibold">{formatCurrency(item.totalPrice)}</p>
          </div>
        ))}
      </div>

      <div className="space-y-2 border-t pt-4 text-sm">
        <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(totalAmount)}</span></div>
        {discount > 0 && (
          <div className="flex justify-between text-green-600">
            <span className="flex items-center"><FiTag className="mr-1" /> {couponCode}</span>
            <span>-{formatCurrency(discount)}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span>Delivery</span>
          <span>{shipping === 0 ? <span className="text-green-600">FREE</span> : formatCurrency(shipping)}</span>
        </div>
        {giftWrap && <div className="flex justify-between text-gray-500"><span>Gift wrap</span><span>Free</span></div>}
        <div className="flex justify-between text-lg font-bold border-t pt-3">
          <span>Total</span><span>{formatCurrency(total)}</span>
        </div>
      </div>

      <div className="mt-4 flex items-center text-xs text-gray-500">
        <FiShield className="mr-2" /> Safe and secure payments. 100% authentic products.
      </div>
    </div>
  )
}

export default OrderSummary
