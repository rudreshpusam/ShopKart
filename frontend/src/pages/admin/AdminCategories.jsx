import React, { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import adminService from '../../services/adminService'
import { errorMessage } from '../../services/api'
import { fetchCategories } from '../../redux/slices/categorySlice'
import Modal, { field } from '../../components/Admin/Modal'
import { FiPlus, FiEdit2, FiTrash2, FiRotateCcw } from 'react-icons/fi'
import toast from 'react-hot-toast'

const empty = { name: '', description: '', imageUrl: '', parentId: '', active: true }

const AdminCategories = () => {
  const dispatch = useDispatch()
  const [categories, setCategories] = useState(null)
  const [editing, setEditing] = useState(null) // null | 'new' | category
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)

  const load = () => adminService.getCategories()
    .then((list) => setCategories(list || []))
    .catch((e) => { toast.error(errorMessage(e, 'Could not load categories')); setCategories([]) })

  useEffect(() => { load() }, [])

  const refreshStore = () => { load(); dispatch(fetchCategories()) }

  const open = (cat) => {
    setEditing(cat || 'new')
    setForm(cat ? { name: cat.name || '', description: cat.description || '', imageUrl: cat.imageUrl || '', parentId: cat.parentId || '', active: cat.active !== false } : empty)
  }

  const save = async (e) => {
    e.preventDefault()
    setSaving(true)
    const body = {
      name: form.name.trim(), description: form.description.trim() || null, imageUrl: form.imageUrl.trim() || null,
      parentId: form.parentId ? Number(form.parentId) : null, active: form.active
    }
    try {
      if (editing === 'new') await adminService.createCategory(body)
      else await adminService.updateCategory(editing.id, body)
      toast.success('Category saved')
      setEditing(null)
      refreshStore()
    } catch (error) {
      toast.error(errorMessage(error, 'Could not save the category'))
    } finally {
      setSaving(false)
    }
  }

  const deactivate = async (cat) => {
    if (!window.confirm(`Hide "${cat.name}" from the store? Its products stay but won't be listed under it.`)) return
    try {
      await adminService.deleteCategory(cat.id)
      toast.success('Category hidden')
      refreshStore()
    } catch (error) {
      toast.error(errorMessage(error, 'Could not delete'))
    }
  }

  const restore = async (cat) => {
    try {
      await adminService.updateCategory(cat.id, { name: cat.name, description: cat.description, imageUrl: cat.imageUrl, parentId: cat.parentId, active: true })
      toast.success('Category restored')
      refreshStore()
    } catch (error) {
      toast.error(errorMessage(error, 'Could not restore'))
    }
  }

  if (categories === null) return <p className="text-gray-400">Loading…</p>
  const parents = categories.filter((c) => !c.parentId)
  const ordered = parents.flatMap((p) => [p, ...categories.filter((c) => c.parentId === p.id)])
  const orphans = categories.filter((c) => !ordered.includes(c))
  const parentOptions = categories.filter((c) => !c.parentId && (editing === 'new' || c.id !== editing?.id))

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Categories</h1>
        <button onClick={() => open(null)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg"><FiPlus /> Add Category</button>
      </div>
      <div className="bg-white rounded-lg shadow-md overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-500"><tr><th className="p-3">Name</th><th className="p-3">Description</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr></thead>
          <tbody className="divide-y">
            {[...ordered, ...orphans].map((c) => (
              <tr key={c.id} className={c.active === false ? 'text-gray-400' : ''}>
                <td className="p-3">
                  <div className={`flex items-center gap-3 ${c.parentId ? 'pl-8' : 'font-semibold'}`}>
                    {c.imageUrl && <img src={c.imageUrl} alt="" className="w-8 h-8 rounded object-cover" />}
                    {c.parentId ? '↳ ' : ''}{c.name}
                  </div>
                </td>
                <td className="p-3 max-w-md truncate">{c.description}</td>
                <td className="p-3">{c.active === false
                  ? <span className="px-2 py-1 rounded-full text-xs bg-gray-200">Hidden</span>
                  : <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">Active</span>}</td>
                <td className="p-3 text-right whitespace-nowrap">
                  <button onClick={() => open(c)} className="p-2 text-blue-600 hover:bg-blue-50 rounded" aria-label="Edit"><FiEdit2 /></button>
                  {c.active === false
                    ? <button onClick={() => restore(c)} className="p-2 text-green-600 hover:bg-green-50 rounded" aria-label="Restore"><FiRotateCcw /></button>
                    : <button onClick={() => deactivate(c)} className="p-2 text-red-600 hover:bg-red-50 rounded" aria-label="Hide"><FiTrash2 /></button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <Modal title={editing === 'new' ? 'Add category' : `Edit: ${editing.name}`} onClose={() => setEditing(null)}>
          <form onSubmit={save} className="space-y-3 text-sm">
            <label className="block">Name *<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required maxLength={100} className={field} /></label>
            <label className="block">Parent category
              <select value={form.parentId} onChange={(e) => setForm({ ...form, parentId: e.target.value })} className={field}>
                <option value="">None (top level)</option>
                {parentOptions.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
            <label className="block">Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className={field} /></label>
            <label className="block">Image URL<input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className={field} /></label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Visible in the store</label>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border rounded-lg">Cancel</button>
              <button type="submit" disabled={saving} className="px-6 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50">{saving ? 'Saving…' : 'Save'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}

export default AdminCategories
