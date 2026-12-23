import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { fetchWishlist, removeFromWishlist, moveWishlistItemToCart, clearWishlist } from '../redux/slices/wishlistSlice'
import { FiHeart, FiShoppingCart, FiTrash2 } from 'react-icons/fi'
import Loader from '../components/Common/Loader'
import { formatCurrency } from '../utils/formatters'
import toast from 'react-hot-toast'

const WishlistPage = () => {
  const dispatch = useDispatch()
  const { items, loading } = useSelector((state) => state.wishlist)

  useEffect(() => {
    dispatch(fetchWishlist())
  }, [dispatch])

  const run = async (action, success) => {
    try {
      await dispatch(action).unwrap()
      toast.success(success)
    } catch (error) {
      toast.error(typeof error === 'string' ? error : 'Something went wrong')
    }
  }

  if (loading && (!items || items.length === 0)) return <div className="container mx-auto px-4 py-8"><Loader /></div>

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div className="flex items-center space-x-3">
          <FiHeart size={28} className="text-red-500" />
          <h2 className="text-3xl font-bold">My Wishlist</h2>
          <span className="text-gray-500">({items?.length || 0} items)</span>
        </div>
        {items?.length > 0 && (
          <button onClick={() => window.confirm('Remove everything from your wishlist?') && run(clearWishlist(), 'Wishlist cleared')}
            className="text-red-600 hover:underline text-sm">Clear wishlist</button>
        )}
      </div>

      {!items || items.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-md">
          <FiHeart size={64} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold mb-2">Your wishlist is empty</h3>
          <p className="text-gray-500 mb-4">Tap the heart on any product to save it here</p>
          <Link to="/products" className="bg-blue-600 text-white px-6 py-2 rounded-lg">Browse Products</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((product) => {
            const outOfStock = !product.available || product.stockQuantity < 1
            return (
              <div key={product.id} className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col">
                <Link to={`/product/${product.id}`} className="block h-48 bg-gray-50">
                  <img src={product.imageUrl || product.imageUrls?.[0] || 'https://placehold.co/300x300?text=No+Image'}
                    alt={product.name} className="w-full h-full object-contain" />
                </Link>
                <div className="p-4 flex-1 flex flex-col">
                  <Link to={`/product/${product.id}`} className="font-medium hover:text-blue-600 line-clamp-2">{product.name}</Link>
                  <p className="text-sm text-gray-500">{product.brand}</p>
                  <p className="mt-2 font-bold">
                    {formatCurrency(product.discountedPrice || product.price)}
                    {product.discountedPrice && <span className="ml-2 text-sm text-gray-400 line-through font-normal">{formatCurrency(product.price)}</span>}
                  </p>
                  {outOfStock && <p className="text-sm text-red-600">Out of stock</p>}
                  <div className="mt-auto pt-4 flex gap-2">
                    <button disabled={outOfStock} onClick={() => run(moveWishlistItemToCart(product.id), 'Moved to cart')}
                      className="flex-1 flex items-center justify-center gap-1 bg-yellow-500 text-white py-2 rounded-lg text-sm hover:bg-yellow-600 disabled:opacity-50">
                      <FiShoppingCart /> Move to cart
                    </button>
                    <button onClick={() => run(removeFromWishlist(product.id), 'Removed from wishlist')}
                      className="p-2 border rounded-lg text-gray-500 hover:text-red-600" aria-label="Remove">
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default WishlistPage
