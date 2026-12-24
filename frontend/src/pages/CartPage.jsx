import React, { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { fetchCart, clearCart } from '../redux/slices/cartSlice'
import toast from 'react-hot-toast'
import CartItem from '../components/Cart/CartItem'
import CartSummary from '../components/Cart/CartSummary'
import EmptyCart from '../components/Cart/EmptyCart'
import { Button, EmptyState, PageHeader } from '../components/ui'
import { FiArrowLeft, FiLock } from 'react-icons/fi'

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
      <div className="container py-12">
        <EmptyState icon={<FiLock />} title="Please login" text="Login to view your cart"><Button to="/login">Login</Button></EmptyState>
      </div>
    )
  }

  if (loading && (!items || items.length === 0)) {
    return (
      <div className="container space-y-4 py-10" role="status" aria-label="Loading cart">
        <div className="skeleton h-9 w-48" />{[1, 2, 3].map((i) => <div key={i} className="skeleton h-32" />)}
      </div>
    )
  }

  if (!items || items.length === 0) return <div className="container py-10"><EmptyCart /></div>

  return (
    <div className="container py-8 sm:py-10">
      <PageHeader title="Your cart" count={`${totalItems} ${totalItems === 1 ? 'item' : 'items'}`} />
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-8">
        <div>
          <ul className="card divide-y divide-ink-100 p-5 sm:p-6">
            {items.map((item) => <CartItem key={item.id} item={item} />)}
          </ul>
          <div className="mt-4 flex items-center justify-between">
            <Button to="/products" variant="ghost" icon={<FiArrowLeft />}>Continue shopping</Button>
            <Button variant="ghost" className="!text-red-700 hover:!bg-red-50"
              onClick={() => {
                if (window.confirm('Remove all items from your cart?')) {
                  dispatch(clearCart()).unwrap().then(() => toast.success('Cart cleared')).catch((e) => toast.error(String(e)))
                }
              }}>
              Clear cart
            </Button>
          </div>
        </div>
        <CartSummary />
      </div>
    </div>
  )
}

export default CartPage
