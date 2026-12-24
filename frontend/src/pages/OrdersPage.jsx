import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { fetchOrders } from '../redux/slices/orderSlice'
import { FiChevronRight, FiPackage, FiSearch, FiTruck } from 'react-icons/fi'
import StatusBadge from '../components/Common/StatusBadge'
import Pagination from '../components/Common/Pagination'
import Loader from '../components/Common/Loader'
import DeliveryPromise from '../components/Order/DeliveryPromise'
import ProductImage from '../components/ui/ProductImage'
import { Alert, Button, EmptyState, FilterChips, PageHeader } from '../components/ui'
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
    <div className="container max-w-5xl py-8 sm:py-10">
      <PageHeader title="My orders" subtitle="Follow deliveries, download invoices and manage returns." actions={<Button to="/track-order" variant="secondary" icon={<FiTruck />}>Track by number</Button>} />

      <div className="mb-6 space-y-3">
        <div className="relative">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" aria-hidden="true" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by order number or product" aria-label="Search orders" className="input pl-11" />
        </div>
        <FilterChips label="Order status" value={filter} onChange={setFilter} options={FILTERS.map((f) => ({ value: f, label: f === 'ALL' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase() }))} />
      </div>

      {error && <Alert className="mb-5">{error}</Alert>}

      {loading ? <Loader /> : !orders || orders.length === 0 ? (
        <EmptyState icon={<FiPackage />} title="No orders yet" text="When you buy something, you can follow it here."><Button to="/products">Start shopping</Button></EmptyState>
      ) : visible.length === 0 ? (
        <EmptyState icon={<FiSearch />} title="No matching orders" text="No orders on this page match your filter." />
      ) : (
        <ul className="space-y-4">
          {visible.map((order) => (
            <li key={order.id}>
              <Link to={`/order/${order.id}`} className="card group block overflow-hidden transition duration-300 hover:shadow-lift">
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-ink-100 bg-ink-50/70 px-4 py-3 text-sm sm:px-5">
                  <p className="text-ink-500"><span className="font-semibold text-ink-900">#{order.orderNumber}</span><span className="mx-2">·</span>{formatDateShort(order.orderDate)}</p>
                  <div className="flex gap-2">
                    <StatusBadge status={order.status} />
                    {order.paymentStatus === 'FAILED' && <span className="badge bg-red-50 text-red-700">Payment failed</span>}
                    {order.paymentStatus === 'PENDING' && <span className="badge bg-amber-50 text-amber-800">Payment pending</span>}
                    {order.paymentStatus && !['COMPLETED', 'FAILED', 'PENDING'].includes(order.paymentStatus) && <StatusBadge status={order.paymentStatus} />}
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 sm:p-5">
                  <div className="flex shrink-0 -space-x-6">
                    {(order.items || []).slice(0, 3).map((item) => (
                      <span key={item.productId} className="h-16 w-16 overflow-hidden rounded-xl ring-4 ring-white"><ProductImage src={item.productImage} name={item.productName} /></span>
                    ))}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink-900">{order.items?.map((i) => i.productName).join(', ')}</p>
                    <p className="mt-0.5 text-sm text-ink-500">{order.totalItems} {order.totalItems === 1 ? 'item' : 'items'} · <span className="font-semibold text-ink-900">{formatCurrency(order.finalAmount)}</span></p>
                    <DeliveryPromise order={order} className="mt-1.5 text-sm" />
                  </div>
                  <FiChevronRight size={20} className="shrink-0 text-ink-400 transition group-hover:translate-x-1 group-hover:text-brand-600" aria-hidden="true" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-8">
        <Pagination currentPage={page + 1} totalPages={pagination?.totalPages || 1}
          onPageChange={(p) => setPage(p - 1)} totalItems={pagination?.totalElements} itemsPerPage={PAGE_SIZE} />
      </div>
    </div>
  )
}

export default OrdersPage
