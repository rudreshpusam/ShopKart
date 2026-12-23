import api from './api'

const wishlistService = {
  getWishlist: async () => {
    const response = await api.get('/wishlist')
    return response.data
  },

  addToWishlist: async (productId) => {
    const response = await api.post(`/wishlist/${productId}`)
    return response.data
  },

  removeFromWishlist: async (productId) => {
    const response = await api.delete(`/wishlist/${productId}`)
    return response.data
  },

  isInWishlist: async (productId) => {
    const response = await api.get(`/wishlist/check/${productId}`)
    return response.data
  },

  clearWishlist: async () => {
    const response = await api.delete('/wishlist')
    return response.data
  },

  getWishlistCount: async () => {
    const response = await api.get('/wishlist/count')
    return response.data
  },

  moveToCart: async (productId) => {
    const response = await api.post(`/wishlist/${productId}/move-to-cart`)
    return response.data
  }
}

export default wishlistService