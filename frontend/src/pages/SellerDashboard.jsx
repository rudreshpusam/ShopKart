import React from 'react'
import AdminProducts from './admin/AdminProducts'

/** Seller area: a seller lists, edits, restocks and (de)activates only their own products. */
const SellerDashboard = () => (
  <div className="container py-8 sm:py-10">
    <AdminProducts seller />
  </div>
)

export default SellerDashboard
