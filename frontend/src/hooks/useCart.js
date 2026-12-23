import { useSelector, useDispatch } from 'react-redux'
import { 
  fetchCart, 
  addToCart, 
  updateCartItem, 
  removeFromCart,
  clearCartState 
} from '../redux/slices/cartSlice'
import { useEffect, useMemo } from 'react'
import toast from 'react-hot-toast'

const useCart = () => {
  const dispatch = useDispatch()
  const { items, totalItems, totalAmount, loading, error } = useSelector((state) => state.cart)
  const { isAuthenticated } = useSelector((state) => state.auth)

  // Fetch cart when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCart())
    }
  }, [isAuthenticated, dispatch])

  const handleAddToCart = async (product, quantity = 1) => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart')
      return { success: false, error: 'Not authenticated' }
    }

    try {
      const result = await dispatch(addToCart({ 
        productId: product.id || product.productId, 
        quantity 
      })).unwrap()
      toast.success('Added to cart!')
      return { success: true, data: result }
    } catch (error) {
      toast.error(error?.message || 'Failed to add to cart')
      return { success: false, error: error?.message }
    }
  }

  const handleUpdateQuantity = async (itemId, quantity) => {
    if (quantity < 1) {
      return handleRemoveItem(itemId)
    }

    if (quantity > 10) {
      toast.error('Maximum 10 items allowed per product')
      return { success: false, error: 'Max quantity exceeded' }
    }

    try {
      const result = await dispatch(updateCartItem({ itemId, quantity })).unwrap()
      toast.success('Cart updated!')
      return { success: true, data: result }
    } catch (error) {
      toast.error('Failed to update quantity')
      return { success: false, error: error?.message }
    }
  }

  const handleRemoveItem = async (itemId) => {
    try {
      const result = await dispatch(removeFromCart(itemId)).unwrap()
      toast.success('Item removed from cart!')
      return { success: true, data: result }
    } catch (error) {
      toast.error('Failed to remove item')
      return { success: false, error: error?.message }
    }
  }

  const handleClearCart = () => {
    dispatch(clearCartState())
  }

  // Check if a product is in cart
  const isInCart = (productId) => {
    return items?.some(item => item.productId === productId || item.product?.id === productId)
  }

  // Get cart item by product id
  const getCartItem = (productId) => {
    return items?.find(item => item.productId === productId || item.product?.id === productId)
  }

  // Calculate cart summary
  const cartSummary = useMemo(() => {
    const subtotal = totalAmount || 0
    const shipping = subtotal > 500 ? 0 : 40
    const tax = Math.round(subtotal * 0.18)
    const discount = 0
    const total = subtotal + shipping + tax - discount

    return {
      subtotal,
      shipping,
      tax,
      discount,
      total,
      itemCount: totalItems || 0
    }
  }, [totalAmount, totalItems])

  return {
    items: items || [],
    totalItems: totalItems || 0,
    totalAmount: totalAmount || 0,
    loading,
    error,
    cartSummary,
    addToCart: handleAddToCart,
    updateQuantity: handleUpdateQuantity,
    removeItem: handleRemoveItem,
    clearCart: handleClearCart,
    isInCart,
    getCartItem,
    refreshCart: () => dispatch(fetchCart())
  }
}

export default useCart