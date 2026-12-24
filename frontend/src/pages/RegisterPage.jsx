import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { register } from '../redux/slices/authSlice'
import { FiUser, FiMail, FiLock, FiPhone, FiEye, FiEyeOff } from 'react-icons/fi'
import toast from 'react-hot-toast'
import AuthLayout, { IconInput } from '../components/Common/AuthLayout'
import { Button, Field } from '../components/ui'
import { PhoneInput } from '../components/ui/DigitsInput'

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', password: '', confirmPassword: '', phone: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading } = useSelector((state) => state.auth)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match')
      return
    }
    try {
      // eslint-disable-next-line no-unused-vars
      const { confirmPassword, ...payload } = formData
      await dispatch(register({ ...payload, phone: payload.phone.trim() || undefined })).unwrap()
      toast.success('Registration successful! Please login.')
      navigate('/login')
    } catch (error) {
      toast.error(error || 'Registration failed')
    }
  }

  const bind = (name) => ({ name, value: formData[name], onChange: handleChange })
  const passwordType = showPassword ? 'text' : 'password'

  return (
    <AuthLayout title="Create your account" subtitle="It takes less than a minute.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <Field label="First name"><IconInput icon={<FiUser />} type="text" {...bind('firstName')} autoComplete="given-name" required /></Field>
          <Field label="Last name"><IconInput type="text" {...bind('lastName')} autoComplete="family-name" required /></Field>
        </div>
        <Field label="Email"><IconInput icon={<FiMail />} type="email" {...bind('email')} autoComplete="email" required /></Field>
        <Field label="Phone (optional)"><PhoneInput icon={<FiPhone />} value={formData.phone} onChange={(phone) => setFormData({ ...formData, phone })} /></Field>
        <Field label="Password">
          <IconInput icon={<FiLock />} type={passwordType} {...bind('password')} autoComplete="new-password" required
            reveal={showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />} onReveal={() => setShowPassword(!showPassword)} />
        </Field>
        <Field label="Confirm password"><IconInput icon={<FiLock />} type={passwordType} {...bind('confirmPassword')} autoComplete="new-password" required /></Field>
        <Button type="submit" size="lg" className="w-full" loading={loading}>{loading ? 'Creating account...' : 'Create account'}</Button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-600">Already have an account? <Link to="/login" className="link">Login</Link></p>
    </AuthLayout>
  )
}

export default RegisterPage
