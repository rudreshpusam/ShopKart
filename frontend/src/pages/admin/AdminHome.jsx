import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import adminService from '../../services/adminService'
import { errorMessage } from '../../services/api'
import DashboardStats from '../../components/Admin/DashboardStats'
import StatusBadge, { prettyStatus } from '../../components/Common/StatusBadge'
import { formatCurrency, formatDateShort } from '../../utils/formatters'

const PERIODS = ['weekly', 'monthly', 'yearly']

const AdminHome = () => {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState(null)
  const [period, setPeriod] = useState('monthly')
  const [revenue, setRevenue] = useState(null)
  const [topProducts, setTopProducts] = useState([])
  const [topSellers, setTopSellers] = useState([])
  const [recentOrders, setRecentOrders] = useState([])

  useEffect(() => {
    adminService.getDashboard().then(setStats).catch((e) => setError(errorMessage(e, 'Could not load the dashboard')))
    adminService.getTopProducts().then((d) => setTopProducts(d || [])).catch(() => {})
    adminService.getTopSellers().then((d) => setTopSellers(d || [])).catch(() => {})
    adminService.getOrders('ALL', 0, 5).then((d) => setRecentOrders(d?.content || [])).catch(() => {})
  }, [])

  useEffect(() => {
    adminService.getRevenue(period).then((d) => setRevenue(d?.revenue ?? 0)).catch(() => setRevenue(null))
  }, [period])

  const byStatus = stats?.ordersByStatus || {}
  const maxCount = Math.max(1, ...Object.values(byStatus).map(Number))

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Dashboard Overview</h1>
      {error && <div className="bg-red-50 text-red-700 rounded-lg p-4">{error}</div>}
      <DashboardStats stats={stats} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold">Revenue</h2>
            <select value={period} onChange={(e) => setPeriod(e.target.value)} className="border rounded px-2 py-1 text-sm">
              {PERIODS.map((p) => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
            </select>
          </div>
          <p className="text-3xl font-bold text-green-600">{revenue === null ? '—' : formatCurrency(revenue)}</p>
          <p className="text-xs text-gray-400 mt-1">Completed payments in the selected period</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 lg:col-span-2">
          <h2 className="font-bold mb-4">Orders by status</h2>
          <div className="space-y-2">
            {Object.entries(byStatus).filter(([, n]) => Number(n) > 0).map(([s, n]) => (
              <Link key={s} to={`/admin/orders?status=${s}`} className="flex items-center gap-3 text-sm group">
                <span className="w-32 text-gray-600 group-hover:text-blue-600">{prettyStatus(s)}</span>
                <span className="flex-1 bg-gray-100 rounded h-4 overflow-hidden">
                  <span className="block h-full bg-blue-500 rounded" style={{ width: `${(Number(n) / maxCount) * 100}%` }} />
                </span>
                <span className="w-10 text-right font-semibold">{n}</span>
              </Link>
            ))}
            {Object.values(byStatus).every((n) => !Number(n)) && <p className="text-gray-400 text-sm">No orders yet.</p>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="font-bold mb-4">Top selling products</h2>
          {topProducts.length === 0 ? <p className="text-gray-400 text-sm">No delivered sales yet.</p> : (
            <table className="w-full text-sm">
              <thead className="text-gray-500 text-left"><tr><th className="pb-2">Product</th><th className="pb-2 text-right">Sold</th><th className="pb-2 text-right">Revenue</th></tr></thead>
              <tbody className="divide-y">
                {topProducts.map((p) => (
                  <tr key={p.productId}>
                    <td className="py-2"><Link to={`/product/${p.productId}`} className="hover:text-blue-600">{p.productName}</Link></td>
                    <td className="py-2 text-right">{p.totalSold}</td>
                    <td className="py-2 text-right">{formatCurrency(p.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="font-bold mb-4">Top sellers</h2>
          {topSellers.length === 0 ? <p className="text-gray-400 text-sm">No seller sales yet.</p> : (
            <table className="w-full text-sm">
              <thead className="text-gray-500 text-left"><tr><th className="pb-2">Seller</th><th className="pb-2 text-right">Orders</th><th className="pb-2 text-right">Revenue</th></tr></thead>
              <tbody className="divide-y">
                {topSellers.map((s) => (
                  <tr key={s.sellerId}><td className="py-2">{s.sellerName}</td><td className="py-2 text-right">{s.totalOrders}</td><td className="py-2 text-right">{formatCurrency(s.revenue)}</td></tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between mb-4"><h2 className="font-bold">Recent orders</h2><Link to="/admin/orders" className="text-blue-600 text-sm">View all</Link></div>
        {recentOrders.length === 0 ? <p className="text-gray-400 text-sm">No orders yet.</p> : (
          <table className="w-full text-sm">
            <tbody className="divide-y">
              {recentOrders.map((o) => (
                <tr key={o.id}>
                  <td className="py-2 font-mono">{o.orderNumber}</td><td className="py-2">{o.userName}</td>
                  <td className="py-2">{formatDateShort(o.orderDate)}</td><td className="py-2 text-right">{formatCurrency(o.finalAmount)}</td>
                  <td className="py-2 text-right"><StatusBadge status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default AdminHome
