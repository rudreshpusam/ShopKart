import React, { useCallback, useEffect, useState } from 'react'
import adminService from '../../services/adminService'
import productService from '../../services/productService'
import categoryService from '../../services/categoryService'
import { errorMessage } from '../../services/api'
import Modal, { field } from '../../components/Admin/Modal'
import Pagination from '../../components/Common/Pagination'
import { formatCurrency } from '../../utils/formatters'
import { FiPlus, FiEdit2, FiTrash2, FiRotateCcw, FiSearch } from 'react-icons/fi'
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
      {form.imageUrl && <img src={form.imageUrl} alt="" className="h-24 object-contain md:col-span-2" />}
      <div className="md:col-span-2 flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 border rounded-lg">Cancel</button>
        <button type="submit" disabled={saving} className="px-6 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50">{saving ? 'Saving…' : 'Save'}</button>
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
      <input type="number" value={delta} onChange={(e) => setDelta(e.target.value)} placeholder="e.g. 10 to add, -3 to remove" className={field} autoFocus />
      <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-lg">Apply</button>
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
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      if (seller) {
        // Sellers get their whole list at once; search and page it here
        const mine = (await productService.getMyProducts())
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

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-3xl font-bold">{seller ? 'My Products' : 'Products'} <span className="text-lg text-gray-400">({data.totalElements})</span></h1>
        <div className="flex gap-2">
          <form onSubmit={(e) => { e.preventDefault(); setPage(0); setSearch(keyword.trim()) }} className="relative">
            <FiSearch className="absolute left-3 top-3 text-gray-400" />
            <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Search by name" className="pl-9 pr-3 py-2 border rounded-lg" />
          </form>
          <button onClick={() => setEditing('new')} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg"><FiPlus /> Add Product</button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-500">
            <tr><th className="p-3">Product</th><th className="p-3">Category</th><th className="p-3 text-right">Price</th><th className="p-3 text-right">Stock</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y">
            {loading ? <tr><td colSpan={6} className="p-6 text-center text-gray-400">Loading…</td></tr>
              : data.content.length === 0 ? <tr><td colSpan={6} className="p-6 text-center text-gray-400">No products found.</td></tr>
              : data.content.map((p) => (
                <tr key={p.id} className={p.available ? '' : 'bg-gray-50 text-gray-400'}>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <img src={p.imageUrl || 'https://placehold.co/40x40?text=No+Image'} alt="" className="w-10 h-10 object-cover rounded" />
                      <div><p className="font-medium">{p.name}</p><p className="text-xs text-gray-400">{p.brand} {p.sku ? `· ${p.sku}` : ''}</p></div>
                    </div>
                  </td>
                  <td className="p-3">{p.categoryName}</td>
                  <td className="p-3 text-right">
                    {formatCurrency(p.discountedPrice || p.price)}
                    {p.discountedPrice && <div className="text-xs line-through text-gray-400">{formatCurrency(p.price)}</div>}
                  </td>
                  <td className="p-3 text-right">
                    <button onClick={() => setStockFor(p)} className={`underline decoration-dotted ${p.stockQuantity < 5 ? 'text-red-600 font-semibold' : ''}`}>{p.stockQuantity}</button>
                  </td>
                  <td className="p-3">{p.available
                    ? <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">Active</span>
                    : <span className="px-2 py-1 rounded-full text-xs bg-gray-200 text-gray-600">Inactive</span>}</td>
                  <td className="p-3 text-right whitespace-nowrap">
                    <button onClick={() => setEditing(p)} className="p-2 text-blue-600 hover:bg-blue-50 rounded" aria-label="Edit"><FiEdit2 /></button>
                    {p.available
                      ? <button onClick={() => remove(p)} className="p-2 text-red-600 hover:bg-red-50 rounded" aria-label="Deactivate"><FiTrash2 /></button>
                      : <button onClick={() => restore(p)} className="p-2 text-green-600 hover:bg-green-50 rounded" aria-label="Restore"><FiRotateCcw /></button>}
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
