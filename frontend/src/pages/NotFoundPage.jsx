import React from 'react'
import { Link } from 'react-router-dom'
import { FiHome, FiAlertCircle } from 'react-icons/fi'

const NotFoundPage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="text-center">
        <FiAlertCircle size={80} className="mx-auto text-gray-300 mb-6" />
        <h1 className="text-6xl font-bold text-gray-300 mb-4">404</h1>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Page Not Found</h2>
        <p className="text-gray-500 mb-8 max-w-md">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/" className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 inline-flex items-center space-x-2">
          <FiHome /> <span>Back to Home</span>
        </Link>
      </div>
    </div>
  )
}

export default NotFoundPage