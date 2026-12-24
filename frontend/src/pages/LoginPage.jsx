import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { login, logout, clearError } from '../redux/slices/authSlice'
import { clearCartState } from '../redux/slices/cartSlice'
import { resetWishlist } from '../redux/slices/wishlistSlice'
import { FiMail, FiLock, FiEye, FiEyeOff, FiUser, FiShoppingBag, FiShield } from 'react-icons/fi'
import toast from 'react-hot-toast'
import AuthLayout, { IconInput } from '../components/Common/AuthLayout'
import { Alert, Button, Field } from '../components/ui'
import { HOME, LOGIN, accountType } from '../utils/roles'

// Demo accounts seeded by the backend (DataInitializer, app.demo.enabled). Demo-only password.
const DEMO_ENABLED = import.meta.env.VITE_DEMO_LOGIN !== 'false'
const DEMO_PASSWORD = 'Demo@123'

const PORTALS = {
  CUSTOMER: { name: 'customer', title: 'Welcome back', subtitle: 'Login to pick up where you left off.', demo: 'customer@demo.shopkart', icon: <FiUser /> },
  SELLER: {
    name: 'seller', title: 'Seller login', subtitle: 'Manage your products, prices and stock.', demo: 'seller@demo.shopkart', icon: <FiShoppingBag />,
    panel: { heading: <>Your products,<br />your dashboard.</>, points: ['Add products and edit their prices', 'Restock with one click', 'See only your own listings'] }
  },
  ADMIN: {
    name: 'admin', title: 'Admin login', subtitle: 'For store administrators only.', demo: 'admin@demo.shopkart', icon: <FiShield />,
    panel: { heading: <>Run the store<br />from one place.</>, points: ['Orders, payments and refunds', 'Products, categories and coupons', 'Users and their roles'], dark: true }
  }
}

/** One login page per kind of account. The backend refuses an account on the wrong page. */
const LoginPage = ({ portal = 'CUSTOMER' }) => {
  const { name, title, subtitle, demo, icon, panel } = PORTALS[portal]
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [demoLoading, setDemoLoading] = useState(false)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { loading, error, isAuthenticated, user } = useSelector((state) => state.auth)
  const type = isAuthenticated ? accountType(user) : null
  const from = location.state?.from
  const expired = new URLSearchParams(location.search).get('expired')
  // Someone signed in with another kind of account opened the seller or admin login
  const otherAccount = type && type !== portal && portal !== 'CUSTOMER'

  useEffect(() => {
    dispatch(clearError())
  }, [dispatch])

  useEffect(() => {
    if (!type || otherAccount) return
    const canReturn = from && (type === 'CUSTOMER' || from.startsWith(HOME[type]))
    navigate(canReturn ? from : HOME[type], { replace: true })
  }, [type, otherAccount, navigate, from])

  const signIn = async (credentials, welcome) => {
    try {
      await dispatch(login({ ...credentials, portal })).unwrap()
      toast.success(welcome)
    } catch (message) {
      toast.error(message || 'Login failed')
    }
  }

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })
  const handleSubmit = (e) => {
    e.preventDefault()
    signIn(formData, 'Welcome back!')
  }

  const loginAsDemo = async () => {
    setDemoLoading(true)
    await signIn({ email: demo, password: DEMO_PASSWORD }, `Logged in as demo ${name}`)
    setDemoLoading(false)
  }

  const handleLogout = () => {
    dispatch(logout())
    dispatch(clearCartState())
    dispatch(resetWishlist())
  }

  if (otherAccount) {
    return (
      <AuthLayout title={title} subtitle={`You're signed in as ${user.email}, a ${PORTALS[type].name} account.`} {...panel}>
        <div className="flex flex-col gap-3">
          <Button size="lg" onClick={handleLogout}>Log out and use {portal === 'ADMIN' ? 'an admin' : 'a seller'} account</Button>
          <Button size="lg" variant="secondary" to={HOME[type]}>Go back</Button>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title={title} subtitle={subtitle} {...panel}>
      {expired && !error && <Alert tone="warning" className="mb-5">Your session has expired. Please login again.</Alert>}
      {error && <Alert className="mb-5">{error}</Alert>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Email address">
          <IconInput icon={<FiMail />} type="email" name="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" autoComplete="email" required />
        </Field>
        <Field label="Password">
          <IconInput icon={<FiLock />} type={showPassword ? 'text' : 'password'} name="password" value={formData.password} onChange={handleChange} placeholder="Enter your password" autoComplete="current-password" required
            reveal={showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />} onReveal={() => setShowPassword(!showPassword)} />
        </Field>
        <div className="text-right"><Link to="/forgot-password" className="link text-sm">Forgot password?</Link></div>
        <Button type="submit" size="lg" className="w-full" loading={loading && !demoLoading} disabled={loading}>Login</Button>
      </form>

      {DEMO_ENABLED && (
        <section aria-label="Quick demo login" className="mt-6 rounded-2xl border border-dashed border-brand-300 bg-brand-50/60 p-4">
          <h2 className="text-sm font-bold">Quick demo login</h2>
          <p className="mt-0.5 break-words text-xs text-ink-600">Or type <span className="font-mono">{demo}</span> / <span className="font-mono">{DEMO_PASSWORD}</span></p>
          <Button variant="secondary" className="mt-3 w-full" icon={icon} onClick={loginAsDemo} loading={demoLoading} disabled={loading}>Login as demo {name}</Button>
        </section>
      )}

      <div className="mt-6 space-y-2 text-center text-sm text-ink-600">
        {portal === 'CUSTOMER' ? (
          <>
            <p>Don't have an account? <Link to="/register" className="link">Create account</Link></p>
            <p>Seller? <Link to={LOGIN.SELLER} className="link">Sign in here</Link></p>
          </>
        ) : (
          <>
            {portal === 'SELLER' && <p>Want to sell on Shopkart? Create a customer account, then ask the store admin to make you a seller.</p>}
            <p>Here to shop? <Link to={LOGIN.CUSTOMER} className="link">Customer login</Link></p>
          </>
        )}
      </div>
    </AuthLayout>
  )
}

export default LoginPage
