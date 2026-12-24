import React, { useCallback, useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import adminService from '../../services/adminService'
import { errorMessage } from '../../services/api'
import Modal, { field } from '../../components/Admin/Modal'
import Pagination from '../../components/Common/Pagination'
import { formatDateShort } from '../../utils/formatters'
import { FiSend, FiSearch } from 'react-icons/fi'
import { Badge, PageHeader } from '../../components/ui'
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
      <PageHeader title="Users" count={data.totalElements} actions={(
        <div className="relative">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" aria-hidden="true" />
          <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter this page" aria-label="Filter users" className="input pl-10" />
        </div>
      )} />
      <div className="card overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th><th>Role</th><th>Status</th><th className="text-right">Actions</th></tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan={7} className="!py-14 text-center text-ink-500">Loading…</td></tr>
              : rows.length === 0 ? <tr><td colSpan={7} className="!py-14 text-center text-ink-500">No users.</td></tr>
              : rows.map((u) => {
                const isMe = u.id === me?.id || u.email === me?.email
                return (
                  <tr key={u.id}>
                    <td className="font-semibold text-ink-900">{u.firstName} {u.lastName}{isMe && <span className="ml-2 text-xs text-brand-600">(you)</span>}</td>
                    <td>{u.email}</td>
                    <td>{u.phone || '—'}</td>
                    <td>{formatDateShort(u.createdAt)}</td>
                    <td>
                      <select value={topRole(u.roles)} disabled={isMe} onChange={(e) => changeRole(u, e.target.value)} aria-label={`Role of ${u.email}`} className="input min-w-[7.5rem] !py-1.5">
                        {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                      </select>
                    </td>
                    <td>
                      <Badge tone={u.enabled ? 'success' : 'danger'}>{u.enabled ? 'Active' : 'Disabled'}</Badge>
                    </td>
                    <td className="text-right space-x-3 whitespace-nowrap">
                      <button onClick={() => openDetails(u)} className="font-medium text-ink-700 hover:underline">View</button>
                      <button onClick={() => setNotifyUser(u)} className="link inline-flex items-center gap-1"><FiSend /> Email</button>
                      {!isMe && <button onClick={() => toggle(u)} className={u.enabled ? 'font-medium text-red-700 hover:underline' : 'font-medium text-emerald-700 hover:underline'}>{u.enabled ? 'Disable' : 'Enable'}</button>}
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
                <dt className="text-ink-500">{k}</dt>
                <dd className="col-span-2 break-words">{v}</dd>
              </React.Fragment>
            ))}
          </dl>
        </Modal>
      )}

      {notifyUser && (
        <Modal title={`Email ${notifyUser.firstName} ${notifyUser.lastName}`} onClose={() => setNotifyUser(null)}>
          <form onSubmit={send} className="space-y-3">
            <p className="text-sm text-ink-500">Sent to {notifyUser.email} from the store's mail account.</p>
            <textarea value={message} onChange={(e) => setMessage(e.target.value)} required rows={5} maxLength={2000} className={field} aria-label="Message" placeholder="Message" />
            <button type="submit" disabled={sending || !message.trim()} className="btn btn-primary w-full">{sending ? 'Sending…' : 'Send email'}</button>
          </form>
        </Modal>
      )}
    </div>
  )
}

export default AdminUsers
