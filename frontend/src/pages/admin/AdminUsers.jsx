import React, { useCallback, useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import adminService from '../../services/adminService'
import { errorMessage } from '../../services/api'
import Modal, { field } from '../../components/Admin/Modal'
import Pagination from '../../components/Common/Pagination'
import { formatDateShort } from '../../utils/formatters'
import { FiSend, FiSearch } from 'react-icons/fi'
import toast from 'react-hot-toast'

const ROLES = [
  { value: 'CUSTOMER', label: 'Customer' },
  { value: 'SELLER', label: 'Seller' },
  { value: 'ADMIN', label: 'Admin' }
]

const topRole = (roles = []) => (roles.includes('ROLE_ADMIN') ? 'ADMIN' : roles.includes('ROLE_SELLER') ? 'SELLER' : 'CUSTOMER')

const AdminUsers = () => {
  const me = useSelector((state) => state.auth.user)
  const [page, setPage] = useState(0)
  const [data, setData] = useState({ content: [], totalPages: 1, totalElements: 0 })
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [notifyUser, setNotifyUser] = useState(null)
  const [details, setDetails] = useState(null)

  const openDetails = async (u) => {
    try {
      setDetails(await adminService.getUser(u.id))
    } catch (error) {
      toast.error(errorMessage(error, 'Could not load the user'))
    }
  }
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setData(await adminService.getUsers(page, 20))
    } catch (error) {
      toast.error(errorMessage(error, 'Could not load users'))
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => { load() }, [load])

  const toggle = async (u) => {
    if (!window.confirm(`${u.enabled ? 'Disable' : 'Enable'} ${u.email}?${u.enabled ? ' They will not be able to log in.' : ''}`)) return
    try {
      const res = await adminService.toggleUserStatus(u.id)
      toast.success(res?.message || 'Updated')
      load()
    } catch (error) {
      toast.error(errorMessage(error, 'Could not update user'))
    }
  }

  const changeRole = async (u, role) => {
    if (!window.confirm(`Make ${u.email} a ${role.toLowerCase()}?`)) return
    try {
      const res = await adminService.updateUserRole(u.id, role)
      toast.success(res?.message || 'Role updated')
      load()
    } catch (error) {
      toast.error(errorMessage(error, 'Could not change role'))
    }
  }

  const send = async (e) => {
    e.preventDefault()
    setSending(true)
    try {
      const res = await adminService.sendNotification(message.trim(), notifyUser.id)
      toast.success(res?.message || 'Notification sent')
      setNotifyUser(null)
      setMessage('')
    } catch (error) {
      toast.error(errorMessage(error, 'Could not send'))
    } finally {
      setSending(false)
    }
  }

  const q = filter.trim().toLowerCase()
  const rows = data.content.filter((u) => !q || `${u.firstName} ${u.lastName} ${u.email} ${u.phone || ''}`.toLowerCase().includes(q))

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-3xl font-bold">Users <span className="text-lg text-gray-400">({data.totalElements})</span></h1>
        <div className="relative">
          <FiSearch className="absolute left-3 top-3 text-gray-400" />
          <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter this page" className="pl-9 pr-3 py-2 border rounded-lg" />
        </div>
      </div>
      <div className="bg-white rounded-lg shadow-md overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-500">
            <tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Phone</th><th className="p-3">Joined</th><th className="p-3">Role</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y">
            {loading ? <tr><td colSpan={7} className="p-6 text-center text-gray-400">Loading…</td></tr>
              : rows.length === 0 ? <tr><td colSpan={7} className="p-6 text-center text-gray-400">No users.</td></tr>
              : rows.map((u) => {
                const isMe = u.id === me?.id || u.email === me?.email
                return (
                  <tr key={u.id}>
                    <td className="p-3 font-medium">{u.firstName} {u.lastName}{isMe && <span className="ml-2 text-xs text-blue-600">(you)</span>}</td>
                    <td className="p-3">{u.email}</td>
                    <td className="p-3">{u.phone || '—'}</td>
                    <td className="p-3">{formatDateShort(u.createdAt)}</td>
                    <td className="p-3">
                      <select value={topRole(u.roles)} disabled={isMe} onChange={(e) => changeRole(u, e.target.value)} className="border rounded px-2 py-1">
                        {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                      </select>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs ${u.enabled ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{u.enabled ? 'Active' : 'Disabled'}</span>
                    </td>
                    <td className="p-3 text-right whitespace-nowrap space-x-2">
                      <button onClick={() => openDetails(u)} className="text-gray-700 hover:underline">View</button>
                      <button onClick={() => setNotifyUser(u)} className="text-blue-600 hover:underline inline-flex items-center gap-1"><FiSend /> Email</button>
                      {!isMe && <button onClick={() => toggle(u)} className={u.enabled ? 'text-red-600 hover:underline' : 'text-green-600 hover:underline'}>{u.enabled ? 'Disable' : 'Enable'}</button>}
                    </td>
                  </tr>
                )
              })}
          </tbody>
        </table>
      </div>
      <div className="mt-4">
        <Pagination currentPage={page + 1} totalPages={data.totalPages || 1} onPageChange={(n) => setPage(n - 1)} totalItems={data.totalElements} itemsPerPage={20} />
      </div>

      {details && (
        <Modal title={`${details.firstName} ${details.lastName}`} onClose={() => setDetails(null)}>
          <dl className="grid grid-cols-3 gap-y-2 text-sm">
            {[
              ['User ID', details.id],
              ['Email', details.email],
              ['Phone', details.phone || '—'],
              ['Roles', (details.roles || []).map((r) => r.replace('ROLE_', '')).join(', ')],
              ['Status', details.enabled ? 'Active' : 'Disabled'],
              ['Gender', details.gender || '—'],
              ['Date of birth', details.dateOfBirth || '—'],
              ['Joined', formatDateShort(details.createdAt)],
              ['Last updated', details.updatedAt ? formatDateShort(details.updatedAt) : '—'],
              ['Bio', details.bio || '—']
            ].map(([k, v]) => (
              <React.Fragment key={k}>
                <dt className="text-gray-500">{k}</dt>
                <dd className="col-span-2 break-words">{v}</dd>
              </React.Fragment>
            ))}
          </dl>
        </Modal>
      )}

      {notifyUser && (
        <Modal title={`Email ${notifyUser.firstName} ${notifyUser.lastName}`} onClose={() => setNotifyUser(null)}>
          <form onSubmit={send} className="space-y-3">
            <p className="text-sm text-gray-500">Sent to {notifyUser.email} from the store's mail account.</p>
            <textarea value={message} onChange={(e) => setMessage(e.target.value)} required rows={5} maxLength={2000} className={field} placeholder="Message" />
            <button type="submit" disabled={sending || !message.trim()} className="w-full bg-blue-600 text-white py-2 rounded-lg disabled:opacity-50">{sending ? 'Sending…' : 'Send email'}</button>
          </form>
        </Modal>
      )}
    </div>
  )
}

export default AdminUsers
