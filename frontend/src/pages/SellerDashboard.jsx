import React from 'react'
import { Link } from 'react-router-dom'
import AdminProducts from './admin/AdminProducts'

/** Seller area: a seller lists, edits, restocks and (de)activates only their own products. */
const SellerDashboard = () => (
  <div className="bg-gray-100 min-h-screen">
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <p className="text-sm text-gray-500"><Link to="/" className="hover:underline">Home</Link> / Seller Dashboard</p>
        <p className="text-gray-600 mt-1">Products you add here appear in the store straight away. Click a stock number to restock.</p>
      </div>
      <AdminProducts seller />
    </div>
  </div>
)

export default SellerDashboard
