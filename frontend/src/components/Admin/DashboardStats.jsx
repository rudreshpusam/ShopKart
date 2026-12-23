import React from 'react'
import { Link } from 'react-router-dom'
import { FiUsers, FiShoppingCart, FiPackage, FiDollarSign } from 'react-icons/fi'
import { formatCurrency } from '../../utils/formatters'

/** Headline numbers from GET /admin/dashboard. */
const DashboardStats = ({ stats }) => {
  const cards = [
    { title: 'Total Users', value: stats?.totalUsers ?? 0, sub: 'registered accounts', icon: <FiUsers size={24} />, tone: 'bg-blue-50 text-blue-600', to: '/admin/users' },
    { title: 'Total Orders', value: stats?.totalOrders ?? 0, sub: `${stats?.pendingOrders ?? 0} need action`, icon: <FiShoppingCart size={24} />, tone: 'bg-green-50 text-green-600', to: '/admin/orders' },
    { title: 'Products', value: stats?.activeProducts ?? stats?.totalProducts ?? 0, sub: `${stats?.lowStockProducts ?? 0} low on stock`, icon: <FiPackage size={24} />, tone: 'bg-purple-50 text-purple-600', to: '/admin/products' },
    { title: 'Revenue', value: formatCurrency(stats?.totalRevenue || 0), sub: `${formatCurrency(stats?.monthlyRevenue || 0)} this month`, icon: <FiDollarSign size={24} />, tone: 'bg-orange-50 text-orange-600', to: '/admin/payments' }
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((c) => (
        <Link key={c.title} to={c.to} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
          <div className={`inline-flex p-3 rounded-lg mb-4 ${c.tone}`}>{c.icon}</div>
          <h3 className="text-gray-500 text-sm mb-1">{c.title}</h3>
          <p className="text-2xl font-bold text-gray-800">{c.value}</p>
          <p className="text-xs text-gray-400 mt-1">{c.sub}</p>
        </Link>
      ))}
    </div>
  )
}

export default DashboardStats
