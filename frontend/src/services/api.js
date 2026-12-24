import axios from 'axios'
import { loginPathFor } from '../utils/roles'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000
})

// Request interceptor - Add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor - Handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthCall = error.config?.url?.startsWith('/auth/')
    if (error.response?.status === 401 && !isAuthCall && localStorage.getItem('token')) {
      // Token expired or account disabled: sign out and send the user to login
      const loginPath = loginPathFor(window.location.pathname, JSON.parse(localStorage.getItem('user')))
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      if (window.location.pathname !== loginPath) {
        window.location.href = `${loginPath}?expired=1`
      }
    }
    return Promise.reject(error)
  }
)

export default api

/** Pulls a human-readable message out of an axios error. */
export const errorMessage = (error, fallback = 'Something went wrong') => {
  const data = error?.response?.data
  if (data?.errors && typeof data.errors === 'object') {
    const first = Object.values(data.errors)[0]
    if (first) return first
  }
  return data?.message || error?.message || fallback
}
