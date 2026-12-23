import React, { useEffect, useState } from 'react'
import adminService from '../../services/adminService'
import { errorMessage } from '../../services/api'
import Modal, { field } from '../../components/Admin/Modal'
import { formatCurrency, formatDateShort } from '../../utils/formatters'
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi'
import toast from 'react-hot-toast'

const TYPES = [
  { value: 'PERCENTAGE', label: 'Percentage off' },
  { value: 'FLAT', label: 'Flat amount off' },
  { value: 'FREE_SHIPPING', label: 'Free shipping' }
]
const empty = { code: '', description: '', discountType: 'PERCENTAGE', discountValue: '', minOrderAmount: '', maxDiscountAmount: '', startDate: '', endDate: '', usageLimit: '', isActive: true }

// <input type="datetime-local"> wants "YYYY-MM-DDTHH:mm"; the API sends ISO strings
const toLocalInput = (v) => (v ? String(v).slice(0, 16) : '')
const fromLocalInput = (v) => (v ? `${v}:00` : null)
const localNow = (addDays = 0) => {
  const d = new Date(Date.now() + addDays * 86400000)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}
const num = (v) => (v === '' || v === null || v === undefined ? null : Number(v))

const describe = (c) => {
  if (c.discountType === 'PERCENTAGE') return `${Number(c.discountValue)}% off${c.maxDiscountAmount ? ` (max ${formatCurrency(c.maxDiscountAmount)})` : ''}`
  if (c.discountType === 'FLAT') return `${formatCurrency(c.discountValue)} off`
  if (c.discountType === 'FREE_SHIPPING') return 'Free shipping'
  return c.discountType
}

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState(null)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)

  const load = () => adminService.getCoupons()
    .then((list) => setCoupons(list || []))
    .catch((e) => { toast.error(errorMessage(e, 'Could not load coupons')); setCoupons([]) })

  useEffect(() => { load() }, [])

  const open = (c) => {
    setEditing(c || 'new')
    setForm(c ? {
      ...empty, ...c,
      description: c.description || '', discountValue: c.discountValue ?? '', minOrderAmount: c.minOrderAmount ?? '',
      maxDiscountAmount: c.maxDiscountAmount ?? '', usageLimit: c.usageLimit ?? '',
      startDate: toLocalInput(c.startDate), endDate: toLocalInput(c.endDate), isActive: c.isActive !== false
    } : { ...empty, startDate: localNow(0), endDate: localNow(30) })
  }

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const save = async (e) => {
    e.preventDefault()
    setSaving(true)
    const body = {
      ...(editing !== 'new' ? editing : {}),
      code: form.code.trim().toUpperCase(),
      description: form.description.trim() || null,
      discountType: form.discountType,
      discountValue: form.discountType === 'FREE_SHIPPING' ? (num(form.discountValue) || 1) : num(form.discountValue),
      minOrderAmount: num(form.minOrderAmount),
      maxDiscountAmount: num(form.maxDiscountAmount),
      startDate: fromLocalInput(form.startDate),
      endDate: fromLocalInput(form.endDate),
      usageLimit: num(form.usageLimit),
      isActive: form.isActive
    }
    try {
      if (editing === 'new') await adminService.createCoupon(body)
      else await adminService.updateCoupon(editing.id, body)
      toast.success('Coupon saved')
      setEditing(null)
      load()
    } catch (error) {
      toast.error(errorMessage(error, 'Could not save the coupon'))
    } finally {
      setSaving(false)
    }
  }

  const remove = async (c) => {
    if (!window.confirm(`Delete coupon ${c.code}? This cannot be undone.`)) return
    try {
      await adminService.deleteCoupon(c.id)
      toast.success('Coupon deleted')
      load()
    } catch (error) {
      toast.error(errorMessage(error, 'Could not delete'))
    }
  }

  if (coupons === null) return <p className="text-gray-400">Loading…</p>
  const now = new Date()

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Coupons</h1>
        <button onClick={() => open(null)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg"><FiPlus /> Add Coupon</button>
      </div>
      <div className="bg-white rounded-lg shadow-md overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-500">
            <tr><th className="p-3">Code</th><th className="p-3">Offer</th><th className="p-3">Min order</th><th className="p-3">Valid</th><th className="p-3">Used</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y">
            {coupons.length === 0 ? <tr><td colSpan={7} className="p-6 text-center text-gray-400">No coupons yet.</td></tr> : coupons.map((c) => {
              const expired = c.endDate && new Date(c.endDate) < now
              return (
                <tr key={c.id}>
                  <td className="p-3"><span className="font-mono font-bold">{c.code}</span><div className="text-xs text-gray-400">{c.description}</div></td>
                  <td className="p-3">{describe(c)}</td>
                  <td className="p-3">{c.minOrderAmount ? formatCurrency(c.minOrderAmount) : '—'}</td>
                  <td className="p-3 text-xs">{formatDateShort(c.startDate)} → {formatDateShort(c.endDate)}</td>
                  <td className="p-3">{c.usedCount || 0}{c.usageLimit ? ` / ${c.usageLimit}` : ''}</td>
                  <td className="p-3">
                    {!c.isActive ? <span className="px-2 py-1 rounded-full text-xs bg-gray-200">Off</span>
                      : expired ? <span className="px-2 py-1 rounded-full text-xs bg-red-100 text-red-700">Expired</span>
                        : <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">Active</span>}
                  </td>
                  <td className="p-3 text-right whitespace-nowrap">
                    <button onClick={() => open(c)} className="p-2 text-blue-600 hover:bg-blue-50 rounded" aria-label="Edit"><FiEdit2 /></button>
                    <button onClick={() => remove(c)} className="p-2 text-red-600 hover:bg-red-50 rounded" aria-label="Delete"><FiTrash2 /></button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {editing && (
        <Modal title={editing === 'new' ? 'Add coupon' : `Edit ${editing.code}`} onClose={() => setEditing(null)}>
          <form onSubmit={save} className="grid grid-cols-2 gap-3 text-sm">
            <label>Code *<input name="code" value={form.code} onChange={set} required minLength={3} maxLength={20} className={`${field} uppercase`} /></label>
            <label>Type
              <select name="discountType" value={form.discountType} onChange={set} className={field}>
                {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </label>
            <label className="col-span-2">Description<input name="description" value={form.description} onChange={set} className={field} placeholder="Shown to customers" /></label>
            {form.discountType !== 'FREE_SHIPPING' && (
              <label>{form.discountType === 'PERCENTAGE' ? 'Percent off *' : 'Amount off (₹) *'}
                <input type="number" step="0.01" min="0.01" max={form.discountType === 'PERCENTAGE' ? 100 : undefined} name="discountValue" value={form.discountValue} onChange={set} required className={field} />
              </label>
            )}
            {form.discountType === 'PERCENTAGE' && (
              <label>Max discount (₹)<input type="number" step="0.01" min="0" name="maxDiscountAmount" value={form.maxDiscountAmount} onChange={set} className={field} /></label>
            )}
            <label>Min order (₹)<input type="number" step="0.01" min="0" name="minOrderAmount" value={form.minOrderAmount} onChange={set} className={field} /></label>
            <label>Usage limit<input type="number" min="1" name="usageLimit" value={form.usageLimit} onChange={set} className={field} placeholder="Unlimited" /></label>
            <label>Starts *<input type="datetime-local" name="startDate" value={form.startDate} onChange={set} required className={field} /></label>
            <label>Ends *<input type="datetime-local" name="endDate" value={form.endDate} onChange={set} required min={form.startDate} className={field} /></label>
            <label className="col-span-2 flex items-center gap-2"><input type="checkbox" name="isActive" checked={form.isActive} onChange={set} /> Active</label>
            <div className="col-span-2 flex justify-end gap-3">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border rounded-lg">Cancel</button>
              <button type="submit" disabled={saving} className="px-6 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50">{saving ? 'Saving…' : 'Save'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}

export default AdminCoupons
