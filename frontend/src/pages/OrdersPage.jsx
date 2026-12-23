import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { fetchOrders } from '../redux/slices/orderSlice'
import { FiPackage, FiSearch } from 'react-icons/fi'
import StatusBadge from '../components/Common/StatusBadge'
import Pagination from '../components/Common/Pagination'
import Loader from '../components/Common/Loader'
import { formatCurrency, formatDateShort } from '../utils/formatters'

const FILTERS = ['ALL', 'PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RETURNED']
const PAGE_SIZE = 10

const OrdersPage = () => {
  const dispatch = useDispatch()
  const { orders, loading, error, pagination } = useSelector((state) => state.orders)
  const [page, setPage] = useState(0)
  const [filter, setFilter] = useState('ALL')
  const [query, setQuery] = useState('')

  useEffect(() => {
    dispatch(fetchOrders({ page, size: PAGE_SIZE }))
  }, [dispatch, page])

  const visible = (orders || []).filter((o) =>
    (filter === 'ALL' || o.status === filter) &&
    (!query || o.orderNumber?.toLowerCase().includes(query.toLowerCase()) ||
      o.items?.some((i) => i.productName?.toLowerCase().includes(query.toLowerCase()))))

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h2 className="text-3xl font-bold">My Orders</h2>
        <Link to="/track-order" className="text-blue-600 hover:underline">Track an order by number</Link>
      </div>

      <div className="bg-white rounded-lg shadow-md p-4 mb-6 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <FiSearch className="absolute left-3 top-3 text-gray-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by order number or product"
            className="w-full pl-9 pr-3 py-2 border rounded-lg" />
        </div>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-full text-sm border ${filter === f ? 'bg-blue-600 text-white border-blue-600' : 'hover:bg-gray-50'}`}>
              {f === 'ALL' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="bg-red-50 text-red-700 rounded-lg p-4 mb-4">{error}</div>}

      {loading ? <Loader /> : !orders || orders.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-md">
          <FiPackage size={64} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold mb-2">No orders yet</h3>
          <p className="text-gray-500 mb-4">Start shopping to see your orders here</p>
          <Link to="/products" className="bg-blue-600 text-white px-6 py-2 rounded-lg">Start Shopping</Link>
        </div>
      ) : visible.length === 0 ? (
        <p className="text-center text-gray-500 py-12">No orders on this page match your filter.</p>
      ) : (
        <div className="space-y-4">
          {visible.map((order) => (
            <Link key={order.id} to={`/order/${order.id}`} className="block bg-white rounded-lg shadow-md p-5 hover:shadow-lg transition-shadow">
              <div className="flex flex-wrap justify-between gap-3 mb-3">
                <div>
                  <p className="text-sm text-gray-500">Order #{order.orderNumber}</p>
                  <p className="text-xs text-gray-400">Placed on {formatDateShort(order.orderDate)}</p>
                </div>
                <div className="text-right space-x-2">
                  <StatusBadge status={order.status} />
                  {order.paymentStatus && order.paymentStatus !== 'COMPLETED' && <StatusBadge status={order.paymentStatus} />}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex -space-x-3">
                  {(order.items || []).slice(0, 3).map((item) => (
                    <img key={item.productId} src={item.productImage || 'https://placehold.co/60x60?text=No+Image'} alt=""
                      className="w-14 h-14 rounded border-2 border-white object-cover bg-gray-50" />
                  ))}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{order.items?.map((i) => i.productName).join(', ')}</p>
                  <p className="text-sm text-gray-500">{order.totalItems} {order.totalItems === 1 ? 'item' : 'items'}</p>
                </div>
                <p className="font-bold text-lg">{formatCurrency(order.finalAmount)}</p>
              </div>
            </Link>
          ))}
        </div>
      )}

      <div className="mt-6">
        <Pagination currentPage={page + 1} totalPages={pagination?.totalPages || 1}
          onPageChange={(p) => setPage(p - 1)} totalItems={pagination?.totalElements} itemsPerPage={PAGE_SIZE} />
      </div>
    </div>
  )
}

export default OrdersPage
