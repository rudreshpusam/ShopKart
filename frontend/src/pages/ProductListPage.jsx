import React, { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchProducts } from '../redux/slices/productSlice'
import productService from '../services/productService'
import ProductCard from '../components/ProductCard/ProductCard'
import Pagination from '../components/Common/Pagination'
import Loader from '../components/Common/Loader'
import { FiFilter, FiX, FiGrid, FiList } from 'react-icons/fi'

const PAGE_SIZE = 20

const sortOptions = [
  { value: 'createdAt,desc', label: 'Newest First' },
  { value: 'price,asc', label: 'Price: Low to High' },
  { value: 'price,desc', label: 'Price: High to Low' },
  { value: 'averageRating,desc', label: 'Highest Rated' },
  { value: 'discountPercent,desc', label: 'Biggest Discount' }
]

const priceOf = (p) => Number(p.discountedPrice ?? p.price ?? 0)

/** Sorts a list client-side the same way the backend sorts pages. */
const sortList = (list, sort) => {
  const [field, dir] = sort.split(',')
  const sign = dir === 'asc' ? 1 : -1
  const value = (p) => {
    if (field === 'price') return priceOf(p)
    if (field === 'createdAt') return new Date(p.createdAt || 0).getTime()
    return Number(p[field] ?? 0)
  }
  return [...list].sort((a, b) => (value(a) - value(b)) * sign)
}

const ProductListPage = () => {
  const dispatch = useDispatch()
  const [searchParams, setSearchParams] = useSearchParams()
  const { products, loading, error, pagination } = useSelector((state) => state.products)
  const { categories } = useSelector((state) => state.categories)
  const [brands, setBrands] = useState([])
  const [viewMode, setViewMode] = useState('grid')
  const [showFilters, setShowFilters] = useState(false)
  const [currentPage, setCurrentPage] = useState(0)

  const search = searchParams.get('search') || ''
  const category = searchParams.get('category') || ''
  const deals = searchParams.get('deals') === 'true'
  const sort = searchParams.get('sort') || 'createdAt,desc'
  const filters = {
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    brand: searchParams.get('brand') || '',
    minRating: searchParams.get('minRating') || ''
  }
  const filterKey = searchParams.toString()

  useEffect(() => {
    productService.getBrands().then(setBrands).catch(() => setBrands([]))
  }, [])

  useEffect(() => {
    setCurrentPage(0)
  }, [filterKey])

  useEffect(() => {
    dispatch(fetchProducts({
      page: currentPage,
      size: PAGE_SIZE,
      search: search || undefined,
      category: category || undefined,
      deals,
      sort,
      minPrice: filters.minPrice || undefined,
      maxPrice: filters.maxPrice || undefined,
      brand: filters.brand || undefined,
      minRating: filters.minRating || undefined
    }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, currentPage, filterKey])

  const setParam = (name, value) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(name, value)
    else next.delete(name)
    setSearchParams(next)
  }

  const clearFilters = () => {
    const next = new URLSearchParams()
    if (search) next.set('search', search)
    setSearchParams(next)
  }

  // Filtered/search results come back as a full list: sort and paginate them here
  const isPagedFromServer = pagination.totalPages > 1 || (!search && !category && !deals &&
    !filters.minPrice && !filters.maxPrice && !filters.brand && !filters.minRating)
  const visible = useMemo(() => {
    if (isPagedFromServer) return products || []
    const sorted = sortList(products || [], sort)
    return sorted.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE)
  }, [products, sort, currentPage, isPagedFromServer])
  const totalItems = isPagedFromServer ? pagination.totalElements : (products?.length || 0)
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE))

  const categoryName = categories?.find((c) => String(c.id) === String(category))?.name
  const title = search ? `Results for "${search}"`
    : deals ? 'Deals of the Day'
      : categoryName || 'All Products'
  const activeFilterCount = Object.values(filters).filter(Boolean).length + (category && search ? 1 : 0)

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">{title}</h1>
        <p className="text-gray-500 mt-1">{totalItems} products found</p>
      </div>

      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 px-4 py-2 border rounded-lg hover:bg-gray-50"
          >
            <FiFilter /> <span>Filters{activeFilterCount ? ` (${activeFilterCount})` : ''}</span>
          </button>

          <div className="flex items-center gap-3 flex-wrap">
            <select
              value={category}
              onChange={(e) => setParam('category', e.target.value)}
              className="px-4 py-2 border rounded-lg focus:outline-none"
              disabled={deals}
            >
              <option value="">All Categories</option>
              {(categories || []).map((c) => (
                <option key={c.id} value={c.id}>{c.parentId ? `— ${c.name}` : c.name}</option>
              ))}
            </select>

            <select
              value={sort}
              onChange={(e) => setParam('sort', e.target.value)}
              className="px-4 py-2 border rounded-lg focus:outline-none"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-gray-400'}`}
              aria-label="Grid view"
            >
              <FiGrid size={20} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'text-gray-400'}`}
              aria-label="List view"
            >
              <FiList size={20} />
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="mt-4 pt-4 border-t grid grid-cols-1 md:grid-cols-5 gap-4">
            <input type="number" min="0" placeholder="Min Price (₹)" defaultValue={filters.minPrice}
              onBlur={(e) => setParam('minPrice', e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && setParam('minPrice', e.target.value)}
              className="px-3 py-2 border rounded" />
            <input type="number" min="0" placeholder="Max Price (₹)" defaultValue={filters.maxPrice}
              onBlur={(e) => setParam('maxPrice', e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && setParam('maxPrice', e.target.value)}
              className="px-3 py-2 border rounded" />
            <select value={filters.brand} onChange={(e) => setParam('brand', e.target.value)}
              className="px-3 py-2 border rounded">
              <option value="">All Brands</option>
              {brands.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
            <select value={filters.minRating} onChange={(e) => setParam('minRating', e.target.value)}
              className="px-3 py-2 border rounded">
              <option value="">All Ratings</option>
              <option value="4">4★ & above</option>
              <option value="3">3★ & above</option>
              <option value="2">2★ & above</option>
            </select>
            <button onClick={clearFilters} className="text-red-500 hover:text-red-700 flex items-center">
              <FiX className="mr-1" /> Clear Filters
            </button>
          </div>
        )}
      </div>

      {error && <div className="bg-red-50 text-red-700 rounded-lg p-4 mb-6">{error}</div>}

      {loading ? <Loader /> : visible.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center text-gray-500">
          No products match these filters.
          {(activeFilterCount > 0 || category) && (
            <button onClick={clearFilters} className="block mx-auto mt-4 text-blue-600 underline">Clear filters</button>
          )}
        </div>
      ) : (
        <div className={viewMode === 'grid'
          ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4'
          : 'space-y-4'}
        >
          {visible.map((product) => (
            <ProductCard key={product.id} product={product} viewMode={viewMode} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-8">
          <Pagination
            currentPage={currentPage + 1}
            totalPages={totalPages}
            onPageChange={(page) => setCurrentPage(page - 1)}
            totalItems={totalItems}
            itemsPerPage={PAGE_SIZE}
          />
        </div>
      )}
    </div>
  )
}

export default ProductListPage
