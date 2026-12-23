import React, { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'
import { fetchCart, clearCart } from '../redux/slices/cartSlice'
import toast from 'react-hot-toast'
import CartItem from '../components/Cart/CartItem'
import CartSummary from '../components/Cart/CartSummary'
import EmptyCart from '../components/Cart/EmptyCart'
import { FiShoppingCart } from 'react-icons/fi'

const CartPage = () => {
  const dispatch = useDispatch()
  const { items, loading, totalItems } = useSelector((state) => state.cart)
  const { isAuthenticated } = useSelector((state) => state.auth)

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCart())
    }
  }, [dispatch, isAuthenticated])

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h2 className="text-2xl font-bold mb-4">Please Login</h2>
        <p className="text-gray-600 mb-4">Login to view your cart</p>
        <Link to="/login" className="bg-blue-600 text-white px-8 py-2 rounded-lg">Login</Link>
      </div>
    )
  }

  if (loading && (!items || items.length === 0)) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!items || items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <EmptyCart />
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 bg-gray-50 min-h-screen">
      <div className="flex items-center space-x-3 mb-8">
        <FiShoppingCart size={28} className="text-blue-600" />
        <h2 className="text-3xl font-bold text-gray-800">
          Shopping Cart ({totalItems} {totalItems === 1 ? 'item' : 'items'})
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <CartItem key={item.id} item={item} />
          ))}
          <div className="flex justify-between items-center mt-4">
            <Link to="/products" className="text-blue-600 hover:underline text-sm">
              ← Continue Shopping
            </Link>
            <button
              onClick={() => {
                if (window.confirm('Remove all items from your cart?')) {
                  dispatch(clearCart()).unwrap().then(() => toast.success('Cart cleared')).catch((e) => toast.error(String(e)))
                }
              }}
              className="text-red-600 hover:underline text-sm"
            >
              Clear Cart
            </button>
          </div>
        </div>

        <div className="lg:col-span-1">
          <CartSummary />
        </div>
      </div>
    </div>
  )
}

export default CartPage