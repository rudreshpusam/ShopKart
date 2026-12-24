import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import authService from '../services/authService'
import { errorMessage } from '../services/api'
import { FiMail } from 'react-icons/fi'
import toast from 'react-hot-toast'
import AuthLayout, { IconInput } from '../components/Common/AuthLayout'
import { Alert, Button, Field } from '../components/ui'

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
    <AuthLayout title="Forgot your password?" subtitle={sent ? undefined : "Enter your account email and we'll send you a reset link."}>
      {sent ? (
        <Alert tone="success">If an account exists for <strong>{email}</strong>, we've emailed a link to reset the password. The link is valid for 1 hour.</Alert>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Email address"><IconInput icon={<FiMail />} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" /></Field>
          <Button type="submit" size="lg" className="w-full" loading={loading}>{loading ? 'Sending...' : 'Send reset link'}</Button>
        </form>
      )}
      <p className="mt-6 text-center text-sm"><Link to="/login" className="link">Back to login</Link></p>
    </AuthLayout>
  )
}

export default ForgotPasswordPage
