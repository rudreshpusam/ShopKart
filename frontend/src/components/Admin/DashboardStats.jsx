import React from 'react'
import { Link } from 'react-router-dom'
import { FiUsers, FiShoppingCart, FiPackage, FiDollarSign } from 'react-icons/fi'
import { formatCurrency } from '../../utils/formatters'

/** One headline number. Links somewhere when `to` is given. */
export const StatCard = ({ title, value, sub, icon, tone = 'bg-brand-50 text-brand-700', to }) => {
  const body = (
    <>
      <div className="min-w-0">
        <p className="text-sm font-medium text-ink-500">{title}</p>
        <p className="mt-1.5 truncate font-display text-xl font-extrabold text-ink-900 sm:text-2xl">{value}</p>
        {sub && <p className="mt-1 text-xs text-ink-500">{sub}</p>}
      </div>
      {icon && <span className={`hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:flex ${tone}`}>{icon}</span>}
    </>
  )
  const card = 'card flex items-start justify-between gap-3 p-4 sm:p-5'
  return to ? <Link to={to} className={`${card} transition duration-300 hover:-translate-y-0.5 hover:shadow-lift`}>{body}</Link> : <div className={card}>{body}</div>
}

/** Headline numbers from GET /admin/dashboard. */
const DashboardStats = ({ stats }) => (
  <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
    <StatCard title="Revenue" value={formatCurrency(stats?.totalRevenue || 0)} sub={`${formatCurrency(stats?.monthlyRevenue || 0)} this month`} icon={<FiDollarSign size={20} />} tone="bg-emerald-50 text-emerald-700" to="/admin/payments" />
    <StatCard title="Orders" value={stats?.totalOrders ?? 0} sub={`${stats?.pendingOrders ?? 0} need action`} icon={<FiShoppingCart size={20} />} to="/admin/orders" />
    <StatCard title="Products" value={stats?.activeProducts ?? stats?.totalProducts ?? 0} sub={`${stats?.lowStockProducts ?? 0} low on stock`} icon={<FiPackage size={20} />} tone="bg-accent-50 text-accent-700" to="/admin/products" />
    <StatCard title="Users" value={stats?.totalUsers ?? 0} sub="registered accounts" icon={<FiUsers size={20} />} tone="bg-sky-50 text-sky-700" to="/admin/users" />
  </div>
)

export default DashboardStats
