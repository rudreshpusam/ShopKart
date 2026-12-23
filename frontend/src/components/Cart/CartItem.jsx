import React from 'react'
import { useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'
import { updateCartItem, removeFromCart } from '../../redux/slices/cartSlice'
import { FiMinus, FiPlus, FiTrash2 } from 'react-icons/fi'
import toast from 'react-hot-toast'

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

  return (
    <div className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow">
      <div className="flex items-center">
        {/* Product Image */}
        <div className="w-24 h-24 flex-shrink-0">
          <img
            src={item.productImage || 'https://placehold.co/100x100?text=No+Image'}
            alt={item.productName}
            className="w-full h-full object-contain"
          />
        </div>

        {/* Product Details */}
        <div className="flex-1 ml-4">
          <div className="flex justify-between">
            <div>
              <Link to={`/product/${item.productId}`} className="text-lg font-semibold text-gray-800 hover:text-blue-600">{item.productName}</Link>
              {item.size && (
                <p className="text-sm text-gray-500">Size: {item.size}</p>
              )}
              {item.color && (
                <p className="text-sm text-gray-500">Color: {item.color}</p>
              )}
            </div>
            <div className="text-right">
              <p className="text-xl font-bold text-gray-800">₹{item.totalPrice?.toLocaleString('en-IN')}</p>
              <p className="text-sm text-gray-500">₹{item.price?.toLocaleString('en-IN')} per item</p>
              {item.originalPrice > item.price && (
                <p className="text-sm text-green-600 font-semibold">
                  {Math.round((1 - item.price/item.originalPrice) * 100)}% off
                </p>
              )}
            </div>
          </div>

          {/* Quantity Controls */}
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => handleQuantityChange(item.quantity - 1)}
                className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-full hover:bg-gray-100"
                disabled={item.quantity <= 1}
              >
                <FiMinus size={16} />
              </button>
              <span className="text-lg font-semibold w-8 text-center">{item.quantity}</span>
              <button
                onClick={() => handleQuantityChange(item.quantity + 1)}
                className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-full hover:bg-gray-100"
                disabled={item.quantity >= item.stockAvailable || item.quantity >= 10}
              >
                <FiPlus size={16} />
              </button>
            </div>

            <div className="flex items-center space-x-4">
              {item.stockAvailable < 5 && (
                <p className="text-sm text-orange-600">Only {item.stockAvailable} left</p>
              )}
              <button
                onClick={handleRemove}
                className="text-red-500 hover:text-red-700 flex items-center space-x-1"
              >
                <FiTrash2 size={18} />
                <span className="text-sm font-medium">Remove</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CartItem