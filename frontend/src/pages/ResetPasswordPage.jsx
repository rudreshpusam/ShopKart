import React, { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import authService from '../services/authService'
import { errorMessage } from '../services/api'
import { FiLock } from 'react-icons/fi'
import toast from 'react-hot-toast'
import AuthLayout, { IconInput } from '../components/Common/AuthLayout'
import { Button, Field } from '../components/ui'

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
      <AuthLayout title="Invalid reset link" subtitle="This link is missing its reset code.">
        <Button to="/forgot-password" size="lg" className="w-full">Request a new link</Button>
      </AuthLayout>
    )
  }

  const rules = { type: 'password', required: true, minLength: 6, maxLength: 40, autoComplete: 'new-password', icon: <FiLock /> }
  return (
    <AuthLayout title="Choose a new password">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="New password" hint="6 to 40 characters"><IconInput {...rules} value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
        <Field label="Confirm new password"><IconInput {...rules} value={confirm} onChange={(e) => setConfirm(e.target.value)} /></Field>
        <Button type="submit" size="lg" className="w-full" loading={loading}>{loading ? 'Saving...' : 'Reset password'}</Button>
      </form>
    </AuthLayout>
  )
}

export default ResetPasswordPage
