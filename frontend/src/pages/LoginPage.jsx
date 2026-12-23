import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { login, clearError } from '../redux/slices/authSlice'
import { FiMail, FiLock, FiEye, FiEyeOff, FiUser, FiShoppingBag, FiShield } from 'react-icons/fi'
import toast from 'react-hot-toast'

// Demo accounts seeded by the backend (DataInitializer, app.demo.enabled). Demo-only password.
const DEMO_ENABLED = import.meta.env.VITE_DEMO_LOGIN !== 'false'
const DEMO_ACCOUNTS = [
  { key: 'customer', label: 'Customer', email: 'customer@demo.shopkart', password: 'Demo@123', icon: <FiUser />, color: 'bg-blue-600 hover:bg-blue-700', to: '/' },
  { key: 'seller', label: 'Seller', email: 'seller@demo.shopkart', password: 'Demo@123', icon: <FiShoppingBag />, color: 'bg-green-600 hover:bg-green-700', to: '/seller' },
  { key: 'admin', label: 'Admin', email: 'admin@demo.shopkart', password: 'Demo@123', icon: <FiShield />, color: 'bg-gray-800 hover:bg-gray-900', to: '/admin' }
]

const LoginPage = () => {
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [demoLoading, setDemoLoading] = useState(null)
  const demoTarget = useRef(null) // where a demo login should land
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { loading, error, isAuthenticated, user } = useSelector((state) => state.auth)
  const isAdmin = !!user?.roles?.includes('ROLE_ADMIN')
  // Protected routes render this page in place, so after login we go back to where the user was
  const from = location.state?.from || (location.pathname !== '/login' ? location.pathname + location.search : '/')
  const expired = new URLSearchParams(location.search).get('expired')

  useEffect(() => {
    dispatch(clearError())
  }, [dispatch])

  useEffect(() => {
    // Admins land on their panel; customers go back to where they were
    if (isAuthenticated) navigate(isAdmin ? '/admin' : demoTarget.current || from, { replace: true })
  }, [isAuthenticated, isAdmin, navigate, from])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await dispatch(login(formData)).unwrap()
      toast.success('Welcome back!')
    } catch (error) {
      toast.error(error || 'Login failed')
    }
  }

  const loginAsDemo = async (account) => {
    setFormData({ email: account.email, password: account.password })
    setDemoLoading(account.key)
    demoTarget.current = account.to
    try {
      await dispatch(login({ email: account.email, password: account.password })).unwrap()
      toast.success(`Logged in as demo ${account.label.toLowerCase()}`)
    } catch (error) {
      demoTarget.current = null
      toast.error(error || 'Demo login failed. Is the backend running with DEMO_ENABLED=true?')
    } finally {
      setDemoLoading(null)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="bg-blue-600 p-8 text-white text-center">
          <h2 className="text-3xl font-bold mb-2">Welcome Back</h2>
          <p className="text-blue-100">Login to your account</p>
        </div>
        
        <div className="p-8">
          {expired && !error && (
            <div className="bg-yellow-50 text-yellow-800 p-3 rounded-lg mb-6 text-sm">
              Your session has expired. Please login again.
            </div>
          )}
          {error && (
            <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-6 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
              <div className="relative">
                <FiMail className="absolute left-3 top-3 text-gray-400" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <div className="relative">
                <FiLock className="absolute left-3 top-3 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center">
                <input type="checkbox" className="rounded text-blue-600" />
                <span className="ml-2 text-sm text-gray-600">Remember me</span>
              </label>
              <Link to="/forgot-password" className="text-sm text-blue-600 hover:underline">Forgot Password?</Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Logging in...
                </span>
              ) : 'Login'}
            </button>
          </form>

          {DEMO_ENABLED && (
            <div className="mt-6 border border-dashed border-blue-300 bg-blue-50 rounded-lg p-4">
              <p className="text-sm font-semibold text-gray-700 mb-3">Quick demo login</p>
              <div className="grid grid-cols-3 gap-2">
                {DEMO_ACCOUNTS.map((a) => (
                  <button key={a.key} type="button" onClick={() => loginAsDemo(a)} disabled={loading || !!demoLoading}
                    className={`${a.color} text-white text-sm font-semibold py-2 rounded-lg flex items-center justify-center gap-1 disabled:opacity-60`}>
                    {a.icon} {demoLoading === a.key ? '…' : `Login as ${a.label}`}
                  </button>
                ))}
              </div>
              <table className="w-full text-xs text-gray-600 mt-3">
                <tbody>
                  {DEMO_ACCOUNTS.map((a) => (
                    <tr key={a.key}>
                      <td className="pr-2 font-medium">{a.label}</td>
                      <td className="pr-2 font-mono">{a.email}</td>
                      <td className="font-mono">{a.password}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <p className="text-center mt-6 text-gray-600">
            Don't have an account?{' '}
            <Link to="/register" className="text-blue-600 hover:underline font-semibold">
              Create Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default LoginPage