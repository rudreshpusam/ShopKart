import React from 'react'
import { Link } from 'react-router-dom'
import { FiShoppingCart } from 'react-icons/fi'

const EmptyCart = () => {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="bg-gray-100 p-8 rounded-full mb-6">
        <FiShoppingCart size={64} className="text-gray-400" />
      </div>
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Your Cart is Empty</h2>
      <p className="text-gray-500 mb-8 text-center max-w-md">
        Looks like you haven't added anything to your cart yet. 
        Browse our products and find something you love!
      </p>
      <div className="flex space-x-4">
        <Link
          to="/products"
          className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
        >
          Start Shopping
        </Link>
        <Link
          to="/wishlist"
          className="border border-blue-600 text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
        >
          View Wishlist
        </Link>
      </div>
      
      {/* Suggested Categories */}
      <div className="mt-12">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Popular Categories</h3>
        <div className="flex space-x-4">
          {['Electronics', 'Fashion', 'Home', 'Beauty'].map((category) => (
            <Link
              key={category}
              to={`/products?category=${category.toLowerCase()}`}
              className="bg-white px-6 py-3 rounded-lg shadow-md hover:shadow-lg transition-shadow text-gray-700 font-medium"
            >
              {category}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

export default EmptyCart