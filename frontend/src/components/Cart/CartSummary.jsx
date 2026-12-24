import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { FiArrowRight, FiTag, FiX, FiShield } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { applyCoupon, removeCoupon } from '../../redux/slices/cartSlice'
import homeService from '../../services/homeService'
import { formatCurrency } from '../../utils/formatters'
import { Button } from '../ui'

const FREE_SHIPPING_ABOVE = 500
const SHIPPING_CHARGE = 40

/** Price summary for the cart. The discount comes from the backend; shipping matches OrderService. */
const CartSummary = ({ showCheckoutButton = true }) => {
  const dispatch = useDispatch()
  const { totalItems, totalAmount, discount, couponCode, finalAmount } = useSelector((state) => state.cart)
  const [code, setCode] = useState('')
  const [applying, setApplying] = useState(false)
  const [offers, setOffers] = useState([])

  useEffect(() => {
    homeService.getActiveCoupons().then(setOffers).catch(() => setOffers([]))
  }, [])

  const afterDiscount = finalAmount ?? totalAmount - discount
  const shippingCharge = afterDiscount >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_CHARGE
  const payable = afterDiscount + shippingCharge

  const handleApply = async (value = code) => {
    const c = value.trim().toUpperCase()
    if (!c) return
    setApplying(true)
    try {
      await dispatch(applyCoupon(c)).unwrap()
      toast.success(`Coupon ${c} applied`)
      setCode('')
    } catch (err) {
      toast.error(typeof err === 'string' ? err : 'Invalid coupon')
    } finally {
      setApplying(false)
    }
  }

  const handleRemove = async () => {
    try {
      await dispatch(removeCoupon()).unwrap()
      toast.success('Coupon removed')
    } catch (err) {
      toast.error(typeof err === 'string' ? err : 'Could not remove coupon')
    }
  }

  const row = 'flex justify-between gap-4'

  return (
    <section aria-label="Price details" className="card p-5 sm:p-6 lg:sticky lg:top-36">
      <h2 className="text-lg font-bold">Price details</h2>

      <div className={`mt-4 rounded-xl p-3 text-sm ${shippingCharge > 0 ? 'bg-brand-50 text-brand-800' : 'bg-emerald-50 text-emerald-800'}`}>
        {shippingCharge > 0 ? <>Add <strong>{formatCurrency(FREE_SHIPPING_ABOVE - afterDiscount)}</strong> more for free delivery</> : 'You get free delivery on this order'}
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white" aria-hidden="true">
          <div className={`h-full rounded-full transition-all duration-500 ${shippingCharge > 0 ? 'bg-brand-500' : 'bg-emerald-500'}`} style={{ width: `${Math.min(100, (afterDiscount / FREE_SHIPPING_ABOVE) * 100)}%` }} />
        </div>
      </div>

      <dl className="mt-5 space-y-3 text-sm">
        <div className={row}><dt>Price ({totalItems} {totalItems === 1 ? 'item' : 'items'})</dt><dd className="text-ink-900">{formatCurrency(totalAmount)}</dd></div>
        {discount > 0 && <div className={`${row} text-emerald-700`}><dt>Coupon ({couponCode})</dt><dd>-{formatCurrency(discount)}</dd></div>}
        <div className={row}><dt>Delivery</dt><dd className={shippingCharge === 0 ? 'font-semibold text-emerald-700' : 'text-ink-900'}>{shippingCharge === 0 ? 'FREE' : formatCurrency(shippingCharge)}</dd></div>
        <div className={`${row} items-baseline border-t border-ink-100 pt-4 font-display font-extrabold text-ink-900`}><dt>Total</dt><dd className="text-2xl">{formatCurrency(payable)}</dd></div>
      </dl>
      {discount > 0 && <p className="mt-2 text-sm font-medium text-emerald-700">You save {formatCurrency(discount)} on this order</p>}

      <div className="mt-5">
        {couponCode ? (
          <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 py-1 pl-4 pr-1">
            <span className="flex items-center gap-2 text-sm font-semibold text-emerald-800"><FiTag /> {couponCode} applied</span>
            <button type="button" onClick={handleRemove} className="icon-btn" aria-label="Remove coupon"><FiX /></button>
          </div>
        ) : (
          <>
            <div className="flex gap-2">
              <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Coupon code" aria-label="Coupon code"
                onKeyDown={(e) => e.key === 'Enter' && handleApply()} className="input min-w-0 uppercase placeholder:normal-case" />
              <Button variant="secondary" onClick={() => handleApply()} loading={applying} disabled={!code.trim()}>Apply</Button>
            </div>
            {offers.length > 0 && (
              <div className="mt-3 space-y-2">
                {offers.map((o) => (
                  <button key={o.id} type="button" onClick={() => handleApply(o.code)} disabled={applying}
                    className="block w-full rounded-xl border border-dashed border-accent-200 bg-accent-50/50 p-3 text-left text-xs text-ink-600 transition hover:border-accent-400">
                    <span className="font-bold text-accent-700">{o.code}</span> · {o.description}{o.minOrderAmount ? ` (min ${formatCurrency(o.minOrderAmount)})` : ''}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {showCheckoutButton && <Button to="/checkout" size="lg" className="mt-5 w-full">Checkout <FiArrowRight /></Button>}
      <p className="mt-4 flex items-center justify-center gap-2 text-xs text-ink-500"><FiShield /> Safe and secure payments</p>
    </section>
  )
}

export default CartSummary
