import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import adminService from '../../services/adminService'
import { errorMessage } from '../../services/api'
import DashboardStats from '../../components/Admin/DashboardStats'
import StatusBadge, { prettyStatus } from '../../components/Common/StatusBadge'
import { Alert, PageHeader } from '../../components/ui'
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
    <div className="space-y-5 sm:space-y-6">
      <PageHeader title="Dashboard" subtitle="How the store is doing right now." />
      {error && <Alert>{error}</Alert>}
      <DashboardStats stats={stats} />

      <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-3">
        <div className="card p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold">Revenue</h2>
            <select value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Revenue period" className="input !w-auto !py-1.5">
              {PERIODS.map((p) => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
            </select>
          </div>
          <p className="font-display text-3xl font-extrabold text-ink-900">{revenue === null ? '—' : formatCurrency(revenue)}</p>
          <p className="text-xs text-ink-500 mt-1">Completed payments in the selected period</p>
        </div>

        <div className="card p-5 sm:p-6 lg:col-span-2">
          <h2 className="text-base font-bold mb-4">Orders by status</h2>
          <div className="space-y-2">
            {Object.entries(byStatus).filter(([, n]) => Number(n) > 0).map(([s, n]) => (
              <Link key={s} to={`/admin/orders?status=${s}`} className="flex items-center gap-3 text-sm group">
                <span className="w-28 sm:w-36 text-ink-600 group-hover:text-brand-600">{prettyStatus(s)}</span>
                <span className="flex-1 h-3 overflow-hidden rounded-full bg-ink-100">
                  <span className="block h-full rounded-full bg-brand-500" style={{ width: `${(Number(n) / maxCount) * 100}%` }} />
                </span>
                <span className="w-10 text-right font-semibold">{n}</span>
              </Link>
            ))}
            {Object.values(byStatus).every((n) => !Number(n)) && <p className="text-ink-500 text-sm">No orders yet.</p>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-2">
        <div className="card p-5 sm:p-6">
          <h2 className="text-base font-bold mb-4">Top selling products</h2>
          {topProducts.length === 0 ? <p className="text-ink-500 text-sm">No delivered sales yet.</p> : (
            <table className="w-full text-sm">
              <thead className="text-ink-500 text-left"><tr><th className="pb-2">Product</th><th className="pb-2 text-right">Sold</th><th className="pb-2 text-right">Revenue</th></tr></thead>
              <tbody>
                {topProducts.map((p) => (
                  <tr key={p.productId}>
                    <td className="py-2">{p.productName}</td>
                    <td className="py-2 text-right">{p.totalSold}</td>
                    <td className="py-2 text-right">{formatCurrency(p.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className="card p-5 sm:p-6">
          <h2 className="text-base font-bold mb-4">Top sellers</h2>
          {topSellers.length === 0 ? <p className="text-ink-500 text-sm">No seller sales yet.</p> : (
            <table className="w-full text-sm">
              <thead className="text-ink-500 text-left"><tr><th className="pb-2">Seller</th><th className="pb-2 text-right">Orders</th><th className="pb-2 text-right">Revenue</th></tr></thead>
              <tbody>
                {topSellers.map((s) => (
                  <tr key={s.sellerId}><td className="py-2">{s.sellerName}</td><td className="py-2 text-right">{s.totalOrders}</td><td className="py-2 text-right">{formatCurrency(s.revenue)}</td></tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="card p-5 sm:p-6">
        <div className="flex justify-between mb-4"><h2 className="text-base font-bold">Recent orders</h2><Link to="/admin/orders" className="text-brand-600 text-sm">View all</Link></div>
        {recentOrders.length === 0 ? <p className="text-ink-500 text-sm">No orders yet.</p> : (
          <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-sm">
            <tbody className="divide-y divide-ink-100">
              {recentOrders.map((o) => (
                <tr key={o.id}>
                  <td className="py-2 font-mono">{o.orderNumber}</td><td className="py-2">{o.userName}</td>
                  <td className="py-2">{formatDateShort(o.orderDate)}</td><td className="py-2 text-right">{formatCurrency(o.finalAmount)}</td>
                  <td className="py-2 text-right"><StatusBadge status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </div>
    </div>
  )
}

export default AdminHome
