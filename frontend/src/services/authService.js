import api from './api'

const authService = {
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials)
    if (response.data.token) {
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('user', JSON.stringify(response.data))
    }
    return response.data
  },

  register: async (userData) => {
    const response = await api.post('/auth/register', userData)
    return response.data
  },

  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  },

  getProfile: async () => {
    const response = await api.get('/users/profile')
    return response.data
  },

  updateProfile: async (profileData) => {
    const response = await api.put('/users/profile', profileData)
    const user = JSON.parse(localStorage.getItem('user'))
    if (user) {
      localStorage.setItem('user', JSON.stringify({ ...user, ...response.data }))
    }
    return response.data
  },

  changePassword: async (passwordData) => {
    const response = await api.put('/users/change-password', passwordData)
    return response.data
  },

  forgotPassword: async (email) => {
    const response = await api.post('/auth/forgot-password', null, {
      params: { email }
    })
    return response.data
  },

  resetPassword: async (token, newPassword) => {
    const response = await api.post('/auth/reset-password', null, {
      params: { token, newPassword }
    })
    return response.data
  }
}

export default authService