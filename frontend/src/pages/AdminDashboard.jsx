import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Sidebar from '../components/Admin/Sidebar'
import AdminHome from './admin/AdminHome'
import AdminProducts from './admin/AdminProducts'
import AdminOrders from './admin/AdminOrders'
import AdminUsers from './admin/AdminUsers'
import AdminCategories from './admin/AdminCategories'
import AdminPayments from './admin/AdminPayments'
import AdminCoupons from './admin/AdminCoupons'
import AdminNotifications from './admin/AdminNotifications'
import NotFoundPage from './NotFoundPage'

/** Admin shell: sidebar plus one page per admin feature of the backend. */
const AdminDashboard = () => (
  <div className="flex min-h-screen bg-gray-100">
    <Sidebar />
    <div className="flex-1 p-6 md:p-8 overflow-x-hidden">
      <Routes>
        <Route index element={<AdminHome />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="payments" element={<AdminPayments />} />
        <Route path="coupons" element={<AdminCoupons />} />
        <Route path="notifications" element={<AdminNotifications />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  </div>
)

export default AdminDashboard
