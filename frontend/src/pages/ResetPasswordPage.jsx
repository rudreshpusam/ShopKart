import React, { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import authService from '../services/authService'
import { errorMessage } from '../services/api'
import toast from 'react-hot-toast'

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = searchParams.get('token')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (password !== confirm) {
      toast.error('Passwords do not match')
      return
    }
    setLoading(true)
    try {
      await authService.resetPassword(token, password)
      toast.success('Password reset. Please login with your new password.')
      navigate('/login', { replace: true })
    } catch (error) {
      toast.error(errorMessage(error, 'This reset link is invalid or has expired'))
    } finally {
      setLoading(false)
    }
  }

  if (!token) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold mb-2">Invalid reset link</h2>
        <Link to="/forgot-password" className="text-blue-600">Request a new link</Link>
      </div>
    )
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-gray-50 py-12 px-4">
      <form onSubmit={handleSubmit} className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 space-y-4">
        <h2 className="text-2xl font-bold">Choose a new password</h2>
        <input type="password" required minLength={6} maxLength={40} value={password} onChange={(e) => setPassword(e.target.value)}
          placeholder="New password (6-40 characters)" autoComplete="new-password" className="w-full px-4 py-3 border rounded-lg" />
        <input type="password" required minLength={6} maxLength={40} value={confirm} onChange={(e) => setConfirm(e.target.value)}
          placeholder="Confirm new password" autoComplete="new-password" className="w-full px-4 py-3 border rounded-lg" />
        <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold disabled:opacity-50">
          {loading ? 'Saving...' : 'Reset password'}
        </button>
      </form>
    </div>
  )
}

export default ResetPasswordPage
