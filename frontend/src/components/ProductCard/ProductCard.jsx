import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { addToCart } from '../../redux/slices/cartSlice'
import { addToWishlist, removeFromWishlist } from '../../redux/slices/wishlistSlice'
import { FiHeart, FiShoppingCart, FiEye, FiStar, FiCheck } from 'react-icons/fi'
import toast from 'react-hot-toast'
import './ProductCard.css'

const ProductCard = ({ product, viewMode = 'grid' }) => {
  const [isHovered, setIsHovered] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const dispatch = useDispatch()
  const { isAuthenticated, user } = useSelector((state) => state.auth)
  const isAdmin = !!user?.roles?.includes('ROLE_ADMIN')
  const wishlistItems = useSelector((state) => state.wishlist.items)

  const {
    id,
    name,
    description,
    price,
    discountedPrice,
    discountPercent,
    imageUrl,
    imageUrls,
    brand,
    averageRating,
    totalReviews,
    stockQuantity,
    available
  } = product || {}

  const isWishlisted = wishlistItems.some((p) => p.id === id)
  const displayImage = imageUrl || (imageUrls && imageUrls[0]) || 'https://placehold.co/300x300?text=No+Image'
  const displayPrice = discountedPrice || price
  const originalPrice = discountedPrice ? price : null
  const rating = averageRating || 0
  const reviews = totalReviews || 0

  const handleAddToCart = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart')
      return
    }

    if (!available || stockQuantity < 1) {
      toast.error('Product is out of stock')
      return
    }

    setIsAdding(true)
    try {
      await dispatch(addToCart({ 
        productId: id, 
        quantity: 1 
      })).unwrap()
      toast.success('Added to cart!')
    } catch (error) {
      toast.error(typeof error === 'string' ? error : 'Failed to add to cart')
    } finally {
      setIsAdding(false)
    }
  }

  const handleWishlist = (e) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (!isAuthenticated) {
      toast.error('Please login to add to wishlist')
      return
    }
    
    const action = isWishlisted ? removeFromWishlist(id) : addToWishlist(id)
    dispatch(action).unwrap()
      .then(() => toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist'))
      .catch((err) => toast.error(typeof err === 'string' ? err : 'Wishlist update failed'))
  }

  const getStockStatus = () => {
    if (!available) return { text: 'Out of Stock', color: 'red' }
    if (stockQuantity < 5) return { text: `Only ${stockQuantity} left`, color: 'orange' }
    if (stockQuantity < 20) return { text: 'Limited Stock', color: 'yellow' }
    return { text: 'In Stock', color: 'green' }
  }

  const stockStatus = getStockStatus()

  if (viewMode === 'list') {
    return (
      <Link to={`/product/${id}`} className="block">
        <div 
          className="product-card-list bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 flex"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Image Section */}
          <div className="relative w-48 h-48 flex-shrink-0">
            <img
              src={displayImage}
              alt={name}
              className="w-full h-full object-contain p-4"
            />
            {discountPercent > 0 && (
              <span className="absolute top-2 left-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded">
                {discountPercent}% OFF
              </span>
            )}
          </div>

          {/* Details Section */}
          <div className="flex-1 p-4 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-gray-500 uppercase">{brand || 'Brand'}</p>
                  <h3 className="text-lg font-semibold text-gray-800 mt-1 line-clamp-1">{name}</h3>
                  {description && (
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">{description}</p>
                  )}
                </div>
                <div className="text-right ml-4">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl font-bold text-gray-800">₹{displayPrice?.toLocaleString('en-IN')}</span>
                  </div>
                  {originalPrice && (
                    <div>
                      <span className="text-sm text-gray-500 line-through">₹{originalPrice?.toLocaleString('en-IN')}</span>
                      <span className="text-sm text-green-600 ml-2 font-semibold">{discountPercent}% off</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Rating */}
              <div className="flex items-center mt-2">
                <div className="flex items-center">
                  <span className="text-white text-xs font-bold px-2 py-0.5 rounded flex items-center" 
                    style={{ backgroundColor: rating >= 4 ? '#388e3c' : rating >= 3 ? '#ff9f00' : '#878787' }}>
                    {rating} <FiStar className="ml-0.5" size={10} fill="white" />
                  </span>
                </div>
                <span className="text-sm text-gray-500 ml-2">({reviews?.toLocaleString()})</span>
              </div>
            </div>

            {/* Action Buttons (customers only; admins do not shop) */}
            {!isAdmin && (
            <div className="flex items-center space-x-3 mt-4">
              <button
                onClick={handleAddToCart}
                disabled={!available || isAdding}
                className={`flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-lg font-semibold text-sm transition-all ${
                  available 
                    ? 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95' 
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {isAdding ? (
                  <>
                    <span className="animate-spin">⏳</span>
                    <span>Adding...</span>
                  </>
                ) : (
                  <>
                    <FiShoppingCart size={16} />
                    <span>{available ? 'Add to Cart' : 'Out of Stock'}</span>
                  </>
                )}
              </button>
              <button
                onClick={handleWishlist}
                className={`p-2.5 rounded-lg border transition-all ${
                  isWishlisted 
                    ? 'bg-red-50 border-red-300 text-red-500' 
                    : 'border-gray-300 text-gray-400 hover:text-red-500 hover:border-red-300'
                }`}
              >
                <FiHeart size={18} fill={isWishlisted ? 'currentColor' : 'none'} />
              </button>
            </div>
            )}
          </div>
        </div>
      </Link>
    )
  }

  // Grid View (Default)
  return (
    <Link to={`/product/${id}`} className="block">
      <div 
        className="product-card bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 relative overflow-hidden"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Discount Badge */}
        {discountPercent > 0 && (
          <span className="absolute top-3 left-3 bg-green-500 text-white text-xs font-bold px-2.5 py-1 rounded-full z-10">
            {discountPercent}% OFF
          </span>
        )}

        {/* Stock Badge */}
        <span className={`absolute top-3 right-3 text-xs font-semibold px-2.5 py-1 rounded-full z-10 ${
          stockStatus.color === 'red' ? 'bg-red-100 text-red-700' :
          stockStatus.color === 'orange' ? 'bg-orange-100 text-orange-700' :
          stockStatus.color === 'yellow' ? 'bg-yellow-100 text-yellow-700' :
          'bg-green-100 text-green-700'
        }`}>
          {stockStatus.text}
        </span>

        {/* Image Container */}
        <div className="relative h-56 flex items-center justify-center p-4 bg-gray-50">
          <img
            src={displayImage}
            alt={name}
            className="w-full h-full object-contain transition-transform duration-500"
            style={{ transform: isHovered ? 'scale(1.1)' : 'scale(1)' }}
          />
          
          {/* Quick View Overlay */}
          <div className={`absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center transition-opacity duration-300 ${
            isHovered ? 'opacity-100' : 'opacity-0'
          }`}>
            <button className="bg-white text-gray-800 px-4 py-2 rounded-full font-semibold text-sm flex items-center space-x-2 hover:bg-gray-100 transition-colors">
              <FiEye size={16} />
              <span>Quick View</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Brand */}
          {brand && (
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">{brand}</p>
          )}
          
          {/* Product Name */}
          <h3 className="font-semibold text-gray-800 text-sm line-clamp-2 mb-2 leading-snug">
            {name}
          </h3>

          {/* Rating */}
          <div className="flex items-center mb-3">
            <span className="text-xs font-bold px-2 py-0.5 rounded flex items-center" 
              style={{ backgroundColor: rating >= 4 ? '#388e3c' : rating >= 3 ? '#ff9f00' : '#878787' }}>
              <span className="text-white">{rating}</span>
              <FiStar className="ml-0.5 text-white" size={10} fill="white" />
            </span>
            <span className="text-xs text-gray-500 ml-2">({reviews?.toLocaleString()})</span>
          </div>

          {/* Price */}
          <div className="flex items-baseline space-x-2 mb-4">
            <span className="text-xl font-bold text-gray-800">₹{displayPrice?.toLocaleString('en-IN')}</span>
            {originalPrice && (
              <>
                <span className="text-sm text-gray-500 line-through">₹{originalPrice?.toLocaleString('en-IN')}</span>
                <span className="text-sm text-green-600 font-semibold">{discountPercent}% off</span>
              </>
            )}
          </div>

          {/* Action Buttons (customers only; admins do not shop) */}
            {!isAdmin && (
            <div className="flex items-center space-x-2">
            <button
              onClick={handleAddToCart}
              disabled={!available || isAdding}
              className={`flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-lg font-semibold text-sm transition-all duration-300 ${
                available 
                  ? 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg active:scale-95' 
                  : 'bg-gray-200 text-gray-500 cursor-not-allowed'
              }`}
            >
              {isAdding ? (
                <>
                  <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
                  <span>Adding...</span>
                </>
              ) : (
                <>
                  <FiShoppingCart size={16} />
                  <span>{available ? 'Add to Cart' : 'Sold Out'}</span>
                </>
              )}
            </button>

            <button
              onClick={handleWishlist}
              className={`p-2.5 rounded-lg border-2 transition-all duration-300 ${
                isWishlisted 
                  ? 'bg-red-50 border-red-300 text-red-500 hover:bg-red-100' 
                  : 'border-gray-200 text-gray-400 hover:text-red-500 hover:border-red-300 hover:bg-red-50'
              }`}
            >
              <FiHeart 
                size={18} 
                fill={isWishlisted ? 'currentColor' : 'none'}
                className="transition-transform duration-300"
                style={{ transform: isWishlisted ? 'scale(1.1)' : 'scale(1)' }}
              />
            </button>
          </div>
            )}

          {/* Delivery Info */}
          {available && (
            <div className="mt-3 flex items-center text-xs text-gray-500">
              <FiCheck className="text-green-500 mr-1" size={14} />
              <span>Free delivery</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}

export default ProductCard