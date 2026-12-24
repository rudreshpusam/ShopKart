import React, { useCallback, useEffect, useState } from 'react'
import adminService from '../../services/adminService'
import productService from '../../services/productService'
import categoryService from '../../services/categoryService'
import { errorMessage } from '../../services/api'
import Modal, { field } from '../../components/Admin/Modal'
import { StatCard } from '../../components/Admin/DashboardStats'
import ProductImage from '../../components/ui/ProductImage'
import Pagination from '../../components/Common/Pagination'
import { formatCurrency } from '../../utils/formatters'
import { FiPlus, FiEdit2, FiTrash2, FiRotateCcw, FiSearch } from 'react-icons/fi'
import { Badge, PageHeader } from '../../components/ui'
import toast from 'react-hot-toast'

const empty = {
  name: '', description: '', price: '', discountedPrice: '', stockQuantity: '', brand: '', categoryId: '',
  imageUrl: '', imageUrls: '', sku: '', color: '', size: '', weight: '', warranty: '', isReturnable: true, returnDays: 7
}

const toForm = (p) => ({
  ...empty,
  ...Object.fromEntries(Object.entries(p).filter(([k]) => k in empty).map(([k, v]) => [k, v ?? ''])),
  imageUrls: (p.imageUrls || []).join('\n'),
  isReturnable: p.isReturnable !== false
})

const toRequest = (f) => ({
  name: f.name.trim(),
  description: f.description.trim() || null,
  price: Number(f.price),
  discountedPrice: f.discountedPrice === '' ? null : Number(f.discountedPrice),
  stockQuantity: Number(f.stockQuantity),
  brand: f.brand.trim() || null,
  categoryId: Number(f.categoryId),
  imageUrl: f.imageUrl.trim() || null,
  imageUrls: f.imageUrls.split('\n').map((s) => s.trim()).filter(Boolean),
  sku: f.sku.trim() || null,
  color: f.color.trim() || null,
  size: f.size.trim() || null,
  weight: f.weight === '' ? null : Number(f.weight),
  warranty: f.warranty.trim() || null,
  isReturnable: f.isReturnable,
  returnDays: Number(f.returnDays) || 0
})

const ProductForm = ({ initial, categories, onSaved, onCancel }) => {
  const [form, setForm] = useState(initial ? toForm(initial) : empty)
  const [saving, setSaving] = useState(false)
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    if (form.discountedPrice !== '' && Number(form.discountedPrice) > Number(form.price)) {
      toast.error('Discounted price cannot be higher than the price')
      return
    }
    setSaving(true)
    try {
      const body = toRequest(form)
      const saved = initial ? await adminService.updateProduct(initial.id, body) : await adminService.createProduct(body)
      toast.success(initial ? 'Product updated' : 'Product created')
      onSaved(saved)
    } catch (error) {
      toast.error(errorMessage(error, 'Could not save the product'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
      <label className="md:col-span-2">Name *<input name="name" value={form.name} onChange={set} required minLength={3} maxLength={200} className={field} /></label>
      <label className="md:col-span-2">Description<textarea name="description" value={form.description} onChange={set} rows={3} maxLength={2000} className={field} /></label>
      <label>Price (₹) *<input type="number" step="0.01" min="0.01" name="price" value={form.price} onChange={set} required className={field} /></label>
      <label>Discounted price (₹)<input type="number" step="0.01" min="0" name="discountedPrice" value={form.discountedPrice} onChange={set} className={field} /></label>
      <label>Stock *<input type="number" min="0" name="stockQuantity" value={form.stockQuantity} onChange={set} required className={field} /></label>
      <label>Category *
        <select name="categoryId" value={form.categoryId} onChange={set} required className={field}>
          <option value="">Select…</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.parentId ? `— ${c.name}` : c.name}{c.active === false ? ' (inactive)' : ''}</option>)}
        </select>
      </label>
      <label>Brand<input name="brand" value={form.brand} onChange={set} maxLength={100} className={field} /></label>
      <label>SKU<input name="sku" value={form.sku} onChange={set} className={field} /></label>
      <label className="md:col-span-2">Main image URL<input name="imageUrl" value={form.imageUrl} onChange={set} className={field} placeholder="https://…" /></label>
      <label className="md:col-span-2">More image URLs (one per line)<textarea name="imageUrls" value={form.imageUrls} onChange={set} rows={2} className={field} /></label>
      <label>Color<input name="color" value={form.color} onChange={set} className={field} /></label>
      <label>Size<input name="size" value={form.size} onChange={set} className={field} /></label>
      <label>Weight (kg)<input type="number" step="0.01" min="0" name="weight" value={form.weight} onChange={set} className={field} /></label>
      <label>Warranty<input name="warranty" value={form.warranty} onChange={set} className={field} placeholder="1 year manufacturer warranty" /></label>
      <label className="flex items-center gap-2"><input type="checkbox" name="isReturnable" checked={form.isReturnable} onChange={set} /> Returnable</label>
      <label>Return window (days)<input type="number" min="0" name="returnDays" value={form.returnDays} onChange={set} disabled={!form.isReturnable} className={field} /></label>
      {form.imageUrl && <img src={form.imageUrl} alt="" className="h-24 rounded-xl object-contain md:col-span-2" />}
      <div className="md:col-span-2 flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn btn-secondary">Cancel</button>
        <button type="submit" disabled={saving} className="btn btn-primary">{saving ? 'Saving…' : 'Save'}</button>
      </div>
    </form>
  )
}

const StockEditor = ({ product, onDone }) => {
  const [delta, setDelta] = useState('')
  const apply = async (e) => {
    e.preventDefault()
    const n = parseInt(delta, 10)
    if (!n) return
    try {
      const updated = await adminService.adjustStock(product.id, n)
      toast.success(`Stock is now ${updated.stockQuantity}`)
      onDone(updated)
    } catch (error) {
      toast.error(errorMessage(error, 'Could not update stock'))
    }
  }
  return (
    <form onSubmit={apply} className="space-y-3 text-sm">
      <p>Current stock: <span className="font-bold">{product.stockQuantity}</span></p>
      <input type="number" value={delta} onChange={(e) => setDelta(e.target.value)} aria-label="Stock change" placeholder="e.g. 10 to add, -3 to remove" className={field} autoFocus />
      <button type="submit" className="btn btn-primary w-full">Apply</button>
    </form>
  )
}

/** Product management. `seller` = a seller managing only their own listings. */
const AdminProducts = ({ seller = false }) => {
  const [data, setData] = useState({ content: [], totalPages: 1, totalElements: 0 })
  const [categories, setCategories] = useState([])
  const [page, setPage] = useState(0)
  const [keyword, setKeyword] = useState('')
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null) // null | 'new' | product
  const [stockFor, setStockFor] = useState(null)
  const [listings, setListings] = useState(null) // a seller's full list, for the headline numbers
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      if (seller) {
        // Sellers get their whole list at once; search and page it here
        const all = await productService.getMyProducts()
        setListings(all)
        const mine = all
          .filter((p) => !search || p.name.toLowerCase().includes(search.toLowerCase()))
          .sort((a, b) => b.id - a.id)
        setData({ content: mine.slice(page * 20, page * 20 + 20), totalPages: Math.max(1, Math.ceil(mine.length / 20)), totalElements: mine.length })
      } else {
        setData(await adminService.getProducts(search, page, 20))
      }
    } catch (error) {
      toast.error(errorMessage(error, 'Could not load products'))
    } finally {
      setLoading(false)
    }
  }, [search, page, seller])

  useEffect(() => { load() }, [load])
  useEffect(() => {
    (seller ? categoryService.getAllCategories() : adminService.getCategories()).then(setCategories).catch(() => {})
  }, [seller])

  const remove = async (p) => {
    if (!window.confirm(`Deactivate "${p.name}"? It will be hidden from the store (you can restore it later).`)) return
    try {
      await adminService.deleteProduct(p.id)
      toast.success('Product deactivated')
      load()
    } catch (error) {
      toast.error(errorMessage(error, 'Could not delete'))
    }
  }

  const restore = async (p) => {
    try {
      await (seller ? productService.restoreProduct(p.id) : adminService.restoreProduct(p.id))
      toast.success('Product restored')
      load()
    } catch (error) {
      toast.error(errorMessage(error, 'Could not restore'))
    }
  }

  const active = (listings || []).filter((p) => p.available)
  const units = active.reduce((sum, p) => sum + p.stockQuantity, 0)
  const stockValue = active.reduce((sum, p) => sum + p.stockQuantity * Number(p.discountedPrice || p.price), 0)

  return (
    <div>
      <PageHeader title={seller ? 'Seller dashboard' : 'Products'} count={seller ? undefined : data.totalElements}
        subtitle={seller ? 'Products you add here appear in the store straight away. Click a stock number to restock.' : 'Click a stock number to restock.'}
        actions={(
          <>
            <form onSubmit={(e) => { e.preventDefault(); setPage(0); setSearch(keyword.trim()) }} className="relative">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" aria-hidden="true" />
              <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Search by name" aria-label="Search products" className="input pl-10" />
            </form>
            <button type="button" onClick={() => setEditing('new')} className="btn btn-primary"><FiPlus /> Add product</button>
          </>
        )} />

      {seller && listings && (
        <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          <StatCard title="Active listings" value={active.length} sub={`${listings.length - active.length} inactive`} />
          <StatCard title="Units in stock" value={units.toLocaleString('en-IN')} sub="across active listings" />
          <StatCard title="Low stock" value={active.filter((p) => p.stockQuantity < 5).length} sub="fewer than 5 left" />
          <StatCard title="Stock value" value={formatCurrency(stockValue)} sub="at selling price" />
        </div>
      )}

      <div className="card overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr><th>Product</th><th>Category</th><th className="text-right">Price</th><th className="text-right">Stock</th><th>Status</th><th className="text-right">Actions</th></tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan={6} className="!py-14 text-center text-ink-500">Loading…</td></tr>
              : data.content.length === 0 ? <tr><td colSpan={6} className="!py-14 text-center text-ink-500">No products found.</td></tr>
              : data.content.map((p) => (
                <tr key={p.id} className={p.available ? '' : 'bg-ink-50 text-ink-500'}>
                  <td>
                    <div className="flex items-center gap-3">
                      <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl"><ProductImage src={p.imageUrl} name={p.name} category={p.categoryName} /></span>
                      <div><p className="font-semibold text-ink-900">{p.name}</p><p className="text-xs text-ink-500">{p.brand} {p.sku ? `· ${p.sku}` : ''}</p></div>
                    </div>
                  </td>
                  <td>{p.categoryName}</td>
                  <td className="text-right">
                    {formatCurrency(p.discountedPrice || p.price)}
                    {p.discountedPrice && <div className="text-xs line-through text-ink-500">{formatCurrency(p.price)}</div>}
                  </td>
                  <td className="text-right">
                    <button onClick={() => setStockFor(p)} className={`rounded px-1 font-medium underline decoration-dotted underline-offset-4 ${p.stockQuantity < 5 ? 'text-red-700 font-semibold' : ''}`}>{p.stockQuantity}</button>
                  </td>
                  <td>{p.available
                    ? <Badge tone="success">Active</Badge>
                    : <Badge>Inactive</Badge>}</td>
                  <td className="text-right whitespace-nowrap">
                    <button onClick={() => setEditing(p)} className="icon-btn hover:!bg-brand-50 hover:!text-brand-700" aria-label="Edit"><FiEdit2 /></button>
                    {p.available
                      ? <button onClick={() => remove(p)} className="icon-btn hover:!bg-red-50 hover:!text-red-700" aria-label="Deactivate"><FiTrash2 /></button>
                      : <button onClick={() => restore(p)} className="icon-btn hover:!bg-emerald-50 hover:!text-emerald-700" aria-label="Restore"><FiRotateCcw /></button>}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4">
        <Pagination currentPage={page + 1} totalPages={data.totalPages || 1} onPageChange={(n) => setPage(n - 1)} totalItems={data.totalElements} itemsPerPage={20} />
      </div>

      {editing && (
        <Modal title={editing === 'new' ? 'Add product' : `Edit: ${editing.name}`} onClose={() => setEditing(null)} wide>
          <ProductForm initial={editing === 'new' ? null : editing} categories={categories}
            onCancel={() => setEditing(null)} onSaved={() => { setEditing(null); load() }} />
        </Modal>
      )}
      {stockFor && (
        <Modal title={`Adjust stock: ${stockFor.name}`} onClose={() => setStockFor(null)}>
          <StockEditor product={stockFor} onDone={() => { setStockFor(null); load() }} />
        </Modal>
      )}
    </div>
  )
}

export default AdminProducts
