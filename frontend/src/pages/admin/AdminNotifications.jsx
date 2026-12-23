import React, { useState } from 'react'
import adminService from '../../services/adminService'
import { errorMessage } from '../../services/api'
import { field } from '../../components/Admin/Modal'
import toast from 'react-hot-toast'

/** Broadcast an email to every active user (POST /admin/send-notification without userId). */
const AdminNotifications = () => {
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)

  const send = async (e) => {
    e.preventDefault()
    if (!window.confirm('Email this message to ALL active users?')) return
    setSending(true)
    try {
      const res = await adminService.sendNotification(message.trim())
      toast.success(res?.message || 'Notification sent')
      setMessage('')
    } catch (error) {
      toast.error(errorMessage(error, 'Could not send the notification'))
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold mb-2">Notifications</h1>
      <p className="text-gray-500 mb-6">Send an announcement email to every active customer. To email one person, use the Email button on the Users page.</p>
      <form onSubmit={send} className="bg-white rounded-lg shadow-md p-6 space-y-4">
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={8} maxLength={2000} required className={field}
          placeholder="e.g. Our year-end sale starts tomorrow! Use code SAVE10 for 10% off." />
        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-400">{message.length}/2000</span>
          <button type="submit" disabled={sending || !message.trim()} className="bg-blue-600 text-white px-6 py-2 rounded-lg disabled:opacity-50">
            {sending ? 'Sending…' : 'Send to all users'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default AdminNotifications
