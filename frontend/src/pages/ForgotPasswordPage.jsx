import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import authService from '../services/authService'
import { errorMessage } from '../services/api'
import { FiMail } from 'react-icons/fi'
import toast from 'react-hot-toast'

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await authService.forgotPassword(email.trim())
      setSent(true)
    } catch (error) {
      toast.error(errorMessage(error, 'Could not send the reset link'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
        <h2 className="text-2xl font-bold mb-2">Forgot your password?</h2>
        {sent ? (
          <>
            <p className="text-gray-600 mb-6">
              If an account exists for <span className="font-medium">{email}</span>, we've emailed a link to reset the password.
              The link is valid for 1 hour.
            </p>
            <Link to="/login" className="text-blue-600 font-semibold">Back to login</Link>
          </>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-gray-600">Enter your account email and we'll send you a reset link.</p>
            <div className="relative">
              <FiMail className="absolute left-3 top-3.5 text-gray-400" />
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:border-blue-500" />
            </div>
            <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold disabled:opacity-50">
              {loading ? 'Sending...' : 'Send reset link'}
            </button>
            <p className="text-center text-sm"><Link to="/login" className="text-blue-600">Back to login</Link></p>
          </form>
        )}
      </div>
    </div>
  )
}

export default ForgotPasswordPage
