import React from 'react'
import { useSelector } from 'react-redux'
import { FiTag, FiShield } from 'react-icons/fi'
import { formatCurrency } from '../../utils/formatters'
import ProductImage from '../ui/ProductImage'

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

  const row = 'flex justify-between gap-4'

  return (
    <section aria-label="Order summary" className="card p-5 sm:p-6 lg:sticky lg:top-36">
      <h2 className="text-lg font-bold">Order summary</h2>
      <ul className="mt-4 max-h-72 space-y-4 overflow-y-auto">
        {items?.map((item) => (
          <li key={item.id} className="flex items-center gap-3">
            <span className="h-14 w-14 shrink-0 overflow-hidden rounded-xl"><ProductImage src={item.productImage} name={item.productName} /></span>
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-ink-900">{item.productName}</p><p className="text-xs text-ink-500">Qty {item.quantity}</p></div>
            <p className="text-sm font-semibold text-ink-900">{formatCurrency(item.totalPrice)}</p>
          </li>
        ))}
      </ul>
      <dl className="mt-5 space-y-2.5 border-t border-ink-100 pt-5 text-sm">
        <div className={row}><dt>Subtotal</dt><dd className="text-ink-900">{formatCurrency(totalAmount)}</dd></div>
        {discount > 0 && <div className={`${row} text-emerald-700`}><dt className="flex items-center gap-1.5"><FiTag /> {couponCode}</dt><dd>-{formatCurrency(discount)}</dd></div>}
        <div className={row}><dt>Delivery</dt><dd className={shipping === 0 ? 'font-semibold text-emerald-700' : 'text-ink-900'}>{shipping === 0 ? 'FREE' : formatCurrency(shipping)}</dd></div>
        {giftWrap && <div className={row}><dt>Gift wrap</dt><dd className="font-semibold text-emerald-700">FREE</dd></div>}
        <div className={`${row} items-baseline border-t border-ink-100 pt-4 font-display font-extrabold text-ink-900`}><dt>Total</dt><dd className="text-2xl">{formatCurrency(total)}</dd></div>
      </dl>
      <p className="mt-4 flex items-center gap-2 text-xs text-ink-500"><FiShield /> Safe and secure payments</p>
    </section>
  )
}

export default OrderSummary
