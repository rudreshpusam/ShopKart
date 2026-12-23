import api from './api'

const userService = {
  getProfile: async () => {
    const response = await api.get('/users/profile')
    return response.data
  },

  updateProfile: async (profileData) => {
    const response = await api.put('/users/profile', profileData)
    return response.data
  },

  changePassword: async (passwordData) => {
    const response = await api.put('/users/change-password', passwordData)
    return response.data
  },

  getAddresses: async () => {
    const response = await api.get('/users/addresses')
    return response.data
  },

  addAddress: async (addressData) => {
    const response = await api.post('/users/addresses', addressData)
    return response.data
  },

  updateAddress: async (addressId, addressData) => {
    const response = await api.put(`/users/addresses/${addressId}`, addressData)
    return response.data
  },

  deleteAddress: async (addressId) => {
    const response = await api.delete(`/users/addresses/${addressId}`)
    return response.data
  },

  setDefaultAddress: async (addressId) => {
    const response = await api.put(`/users/addresses/${addressId}/default`)
    return response.data
  },

  deleteAccount: async () => {
    const response = await api.delete('/users/account')
    return response.data
  }
}

export default userService