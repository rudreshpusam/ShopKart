import api from './api'

const cartService = {
  getCart: async () => {
    const response = await api.get('/cart')
    return response.data
  },

  addToCart: async (item) => {
    const response = await api.post('/cart/items', item)
    return response.data
  },

  updateCartItem: async (itemId, quantity) => {
    const response = await api.put(`/cart/items/${itemId}`, null, {
      params: { quantity }
    })
    return response.data
  },

  removeFromCart: async (itemId) => {
    const response = await api.delete(`/cart/items/${itemId}`)
    return response.data
  },

  clearCart: async () => {
    const response = await api.delete('/cart')
    return response.data
  },

  getCartItemCount: async () => {
    const response = await api.get('/cart/count')
    return response.data
  },

  applyCoupon: async (couponCode) => {
    const response = await api.post('/cart/apply-coupon', null, {
      params: { couponCode }
    })
    return response.data
  },

  removeCoupon: async () => {
    const response = await api.delete('/cart/remove-coupon')
    return response.data
  }
}

export default cartService