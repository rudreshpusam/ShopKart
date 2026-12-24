import React, { useState } from 'react'
import adminService from '../../services/adminService'
import { errorMessage } from '../../services/api'
import { field } from '../../components/Admin/Modal'
import { PageHeader } from '../../components/ui'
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
      <PageHeader title="Notifications" subtitle="Send an announcement email to every active customer. To email one person, use the Email button on the Users page." />
      <form onSubmit={send} className="card p-5 sm:p-6 space-y-4">
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={8} maxLength={2000} required className={field}
          aria-label="Message" placeholder="e.g. Our year-end sale starts tomorrow! Use code SAVE10 for 10% off." />
        <div className="flex justify-between items-center">
          <span className="text-xs text-ink-500">{message.length}/2000</span>
          <button type="submit" disabled={sending || !message.trim()} className="btn btn-primary">
            {sending ? 'Sending…' : 'Send to all users'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default AdminNotifications
