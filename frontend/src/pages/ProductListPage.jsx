import React, { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchProducts } from '../redux/slices/productSlice'
import productService from '../services/productService'
import ProductCard from '../components/ProductCard/ProductCard'
import Pagination from '../components/Common/Pagination'
import { Alert, Button, EmptyState, Field, ProductGridSkeleton } from '../components/ui'
import { FiSliders, FiX, FiGrid, FiList, FiSearch } from 'react-icons/fi'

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
    if (deals) next.set('deals', 'true')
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
  const activeFilterCount = Object.values(filters).filter(Boolean).length + (category && (search || deals) ? 1 : 0)

  // Remounting the price boxes when the URL changes keeps them in step with "Clear" and the back button
  const filterPanel = (
    <div className="space-y-5">
      <Field label="Category">
        <select value={category} onChange={(e) => setParam('category', e.target.value)} className="input">
          <option value="">All categories</option>
          {(categories || []).map((c) => <option key={c.id} value={c.id}>{c.parentId ? `— ${c.name}` : c.name}</option>)}
        </select>
      </Field>
      <fieldset>
        <legend className="label">Price (₹)</legend>
        <div className="flex items-center gap-2">
          <input key={`min-${filters.minPrice}`} type="number" min="0" placeholder="Min" aria-label="Minimum price" defaultValue={filters.minPrice}
            onBlur={(e) => e.target.value !== filters.minPrice && setParam('minPrice', e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && setParam('minPrice', e.target.value)} className="input" />
          <span className="text-ink-400">–</span>
          <input key={`max-${filters.maxPrice}`} type="number" min="0" placeholder="Max" aria-label="Maximum price" defaultValue={filters.maxPrice}
            onBlur={(e) => e.target.value !== filters.maxPrice && setParam('maxPrice', e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && setParam('maxPrice', e.target.value)} className="input" />
        </div>
      </fieldset>
      <Field label="Brand">
        <select value={filters.brand} onChange={(e) => setParam('brand', e.target.value)} className="input">
          <option value="">All brands</option>
          {brands.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
      </Field>
      <fieldset>
        <legend className="label">Customer rating</legend>
        <div className="space-y-1">
          {[['', 'Any rating'], ['4', '4★ and above'], ['3', '3★ and above'], ['2', '2★ and above']].map(([value, text]) => (
            <label key={text} className="flex min-h-[2.25rem] cursor-pointer items-center gap-3 rounded-lg px-2 text-sm hover:bg-ink-50">
              <input type="radio" name="minRating" checked={filters.minRating === value} onChange={() => setParam('minRating', value)} /> {text}
            </label>
          ))}
        </div>
      </fieldset>
      {(activeFilterCount > 0 || category) && <Button variant="secondary" className="w-full" onClick={clearFilters} icon={<FiX />}>Clear filters</Button>}
    </div>
  )
  const viewButton = (mode, label, icon) => (
    <button type="button" onClick={() => setViewMode(mode)} aria-label={label} aria-pressed={viewMode === mode}
      className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${viewMode === mode ? 'bg-white text-brand-600 shadow-card' : 'text-ink-500 hover:text-ink-900'}`}>{icon}</button>
  )

  return (
    <div className="container py-8 sm:py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="break-words text-2xl font-extrabold sm:text-3xl">{title}</h1>
          <p className="mt-1 text-sm text-ink-500" aria-live="polite">{loading ? 'Loading products…' : `${totalItems} ${totalItems === 1 ? 'product' : 'products'}`}</p>
        </div>
        <div className="flex w-full items-center gap-2 sm:w-auto sm:gap-3">
          <Button variant="secondary" className="lg:hidden" onClick={() => setShowFilters(!showFilters)} aria-expanded={showFilters} icon={<FiSliders />}>
            Filters{activeFilterCount ? ` (${activeFilterCount})` : ''}
          </Button>
          <select value={sort} onChange={(e) => setParam('sort', e.target.value)} aria-label="Sort by" className="input min-w-0 flex-1 sm:w-52">
            {sortOptions.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
          <div className="flex shrink-0 rounded-xl bg-ink-100 p-1">
            {viewButton('grid', 'Grid view', <FiGrid size={18} />)}
            {viewButton('list', 'List view', <FiList size={18} />)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-8">
        <aside aria-label="Filters" className={`card p-5 lg:sticky lg:top-36 lg:block ${showFilters ? '' : 'hidden'}`}>
          <h2 className="mb-4 text-base font-bold">Filters</h2>
          {filterPanel}
        </aside>

        <div>
          {error && <Alert className="mb-6">{error}</Alert>}

          {loading ? <ProductGridSkeleton count={6} /> : visible.length === 0 ? (
            <EmptyState icon={<FiSearch />} title="Nothing matches yet" text="Try a different search or remove a filter or two.">
              {(activeFilterCount > 0 || category) && <Button onClick={clearFilters}>Clear filters</Button>}
              <Button to="/products" variant="secondary">Browse everything</Button>
            </EmptyState>
          ) : (
            <div className={viewMode === 'grid' ? 'grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3' : 'space-y-4'}>
              {visible.map((product) => <ProductCard key={product.id} product={product} viewMode={viewMode} />)}
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-10">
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
      </div>
    </div>
  )
}

export default ProductListPage
