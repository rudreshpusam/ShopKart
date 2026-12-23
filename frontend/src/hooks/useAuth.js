import { useSelector, useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { login, register, logout } from '../redux/slices/authSlice'
import { useEffect } from 'react'

const useAuth = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user, token, isAuthenticated, loading, error } = useSelector((state) => state.auth)

  // Redirect to login if not authenticated
  const requireAuth = (redirectTo = '/login') => {
    useEffect(() => {
      if (!isAuthenticated && !loading) {
        navigate(redirectTo)
      }
    }, [isAuthenticated, loading, navigate, redirectTo])
    
    return { isAuthenticated, loading }
  }

  // Redirect to home if already authenticated
  const requireGuest = (redirectTo = '/') => {
    useEffect(() => {
      if (isAuthenticated) {
        navigate(redirectTo)
      }
    }, [isAuthenticated, navigate, redirectTo])
  }

  const handleLogin = async (credentials) => {
    try {
      const result = await dispatch(login(credentials)).unwrap()
      return { success: true, data: result }
    } catch (error) {
      return { success: false, error: error?.message || 'Login failed' }
    }
  }

  const handleRegister = async (userData) => {
    try {
      const result = await dispatch(register(userData)).unwrap()
      return { success: true, data: result }
    } catch (error) {
      return { success: false, error: error?.message || 'Registration failed' }
    }
  }

  const handleLogout = () => {
    dispatch(logout())
    navigate('/')
  }

  const hasRole = (role) => {
    return user?.roles?.includes(role)
  }

  const isAdmin = () => {
    return hasRole('ROLE_ADMIN')
  }

  const isSeller = () => {
    return hasRole('ROLE_SELLER')
  }

  return {
    user,
    token,
    isAuthenticated,
    loading,
    error,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
    requireAuth,
    requireGuest,
    hasRole,
    isAdmin,
    isSeller
  }
}

export default useAuth