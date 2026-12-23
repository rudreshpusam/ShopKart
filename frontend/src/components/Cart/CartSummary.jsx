import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { FiTag, FiX, FiShield, FiTruck } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { applyCoupon, removeCoupon } from '../../redux/slices/cartSlice'
import homeService from '../../services/homeService'
import { formatCurrency } from '../../utils/formatters'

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

  return (
    <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
      <h3 className="text-lg font-bold text-gray-500 uppercase mb-4 pb-3 border-b">Price Details</h3>

      <div className="space-y-3 mb-4">
        <div className="flex justify-between text-gray-700">
          <span>Price ({totalItems} {totalItems === 1 ? 'item' : 'items'})</span>
          <span>{formatCurrency(totalAmount)}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-green-600">
            <span>Coupon ({couponCode})</span>
            <span>-{formatCurrency(discount)}</span>
          </div>
        )}
        <div className="flex justify-between text-gray-700">
          <span>Delivery Charges</span>
          {shippingCharge === 0 ? <span className="text-green-600 font-semibold">FREE</span> : <span>{formatCurrency(shippingCharge)}</span>}
        </div>
        <div className="flex justify-between font-bold text-lg pt-3 border-t border-dashed">
          <span>Total Amount</span>
          <span>{formatCurrency(payable)}</span>
        </div>
        {discount > 0 && <p className="text-green-600 text-sm font-medium">You will save {formatCurrency(discount)} on this order</p>}
        {shippingCharge > 0 && (
          <p className="text-xs text-gray-500">Add {formatCurrency(FREE_SHIPPING_ABOVE - afterDiscount)} more for free delivery</p>
        )}
      </div>

      <div className="mb-4">
        {couponCode ? (
          <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg px-3 py-2">
            <span className="flex items-center text-green-700 font-medium"><FiTag className="mr-2" /> {couponCode}</span>
            <button onClick={handleRemove} className="text-gray-500 hover:text-red-600" aria-label="Remove coupon"><FiX /></button>
          </div>
        ) : (
          <>
            <div className="flex gap-2">
              <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Enter coupon code"
                onKeyDown={(e) => e.key === 'Enter' && handleApply()}
                className="flex-1 px-3 py-2 border rounded-lg uppercase focus:outline-none focus:border-blue-500" />
              <button onClick={() => handleApply()} disabled={applying || !code.trim()}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50">Apply</button>
            </div>
            {offers.length > 0 && (
              <div className="mt-3 space-y-2">
                {offers.map((o) => (
                  <button key={o.id} type="button" onClick={() => handleApply(o.code)}
                    className="w-full text-left text-xs border border-dashed border-gray-300 rounded p-2 hover:bg-gray-50">
                    <span className="font-bold text-orange-600">{o.code}</span> — {o.description}
                    {o.minOrderAmount ? ` (min ${formatCurrency(o.minOrderAmount)})` : ''}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {showCheckoutButton && (
        <Link to="/checkout" className="block w-full bg-orange-500 text-white text-center py-3 rounded-lg font-semibold hover:bg-orange-600">
          Place Order
        </Link>
      )}

      <div className="mt-4 space-y-2 text-xs text-gray-500">
        <div className="flex items-center"><FiShield className="mr-2" /> Safe and secure payments</div>
        <div className="flex items-center"><FiTruck className="mr-2" /> Free delivery on orders above ₹500</div>
      </div>
    </div>
  )
}

export default CartSummary
