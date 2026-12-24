import React from 'react'
import { useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'
import { updateCartItem, removeFromCart } from '../../redux/slices/cartSlice'
import { FiMinus, FiPlus, FiTrash2 } from 'react-icons/fi'
import toast from 'react-hot-toast'
import ProductImage from '../ui/ProductImage'
import { formatCurrency } from '../../utils/formatters'

const CartItem = ({ item }) => {
  const dispatch = useDispatch()

  const handleQuantityChange = async (newQuantity) => {
    if (newQuantity < 1) {
      handleRemove()
      return
    }
    if (newQuantity > 10) {
      toast.error('Maximum 10 items allowed')
      return
    }
    try {
      await dispatch(updateCartItem({ itemId: item.id, quantity: newQuantity })).unwrap()
    } catch (error) {
      toast.error(typeof error === 'string' ? error : 'Failed to update quantity')
    }
  }

  const handleRemove = async () => {
    try {
      await dispatch(removeFromCart(item.id)).unwrap()
      toast.success('Item removed from cart!')
    } catch (error) {
      toast.error('Failed to remove item')
    }
  }

  const details = [item.size && `Size ${item.size}`, item.color].filter(Boolean).join(' · ')
  const onSale = item.originalPrice > item.price

  return (
    <li className="flex gap-4 py-5 first:pt-0 last:pb-0 sm:gap-6">
      <Link to={`/product/${item.productId}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-xl sm:h-32 sm:w-32" tabIndex={-1} aria-hidden="true">
        <ProductImage src={item.productImage} name={item.productName} />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
          <div className="min-w-0">
            <Link to={`/product/${item.productId}`} className="line-clamp-2 font-semibold text-ink-900 hover:text-brand-600">{item.productName}</Link>
            {details && <p className="mt-0.5 text-sm text-ink-500">{details}</p>}
            {item.stockAvailable < 5 && <p className="mt-1 text-xs font-semibold text-accent-700">Only {item.stockAvailable} left</p>}
          </div>
          <div className="shrink-0 sm:text-right">
            <p className="font-display text-lg font-extrabold text-ink-900">{formatCurrency(item.totalPrice)}</p>
            <p className="text-xs text-ink-500">
              {formatCurrency(item.price)} each{onSale && <span className="ml-1.5 font-semibold text-accent-600">{Math.round((1 - item.price / item.originalPrice) * 100)}% off</span>}
            </p>
          </div>
        </div>
        <div className="mt-auto flex items-center justify-between pt-3">
          <div className="flex items-center rounded-xl border border-ink-200">
            <button type="button" onClick={() => handleQuantityChange(item.quantity - 1)} disabled={item.quantity <= 1} className="icon-btn" aria-label={`Decrease quantity of ${item.productName}`}><FiMinus size={16} /></button>
            <span className="w-7 text-center text-sm font-semibold text-ink-900" aria-live="polite">{item.quantity}</span>
            <button type="button" onClick={() => handleQuantityChange(item.quantity + 1)} disabled={item.quantity >= item.stockAvailable || item.quantity >= 10} className="icon-btn" aria-label={`Increase quantity of ${item.productName}`}><FiPlus size={16} /></button>
          </div>
          <button type="button" onClick={handleRemove} className="btn btn-ghost btn-sm hover:!bg-red-50 hover:!text-red-700"><FiTrash2 size={16} /> Remove</button>
        </div>
      </div>
    </li>
  )
}

export default CartItem
