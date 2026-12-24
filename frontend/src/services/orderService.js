import api from './api'

const orderService = {
  createOrder: async (orderData) => {
    const response = await api.post('/orders', orderData)
    return response.data
  },

  // Expected delivery date per option for an order placed now: { STANDARD: '2026-12-29', ... }
  getDeliveryEstimates: async () => (await api.get('/public/delivery-estimates')).data,

  getUserOrders: async (page = 0, size = 10) => {
    const response = await api.get('/orders', {
      params: { page, size, sort: 'orderDate,desc' }
    })
    return response.data
  },

  getOrderById: async (id) => {
    const response = await api.get(`/orders/${id}`)
    return response.data
  },

  trackOrder: async (orderNumber) => {
    const response = await api.get(`/orders/track/${orderNumber}`)
    return response.data
  },

  cancelOrder: async (orderId) => {
    const response = await api.post(`/orders/${orderId}/cancel`)
    return response.data
  },

  returnOrder: async (orderId, reason) => {
    const response = await api.post(`/orders/${orderId}/return`, null, {
      params: { reason }
    })
    return response.data
  },

  downloadInvoice: async (orderId) => {
    const response = await api.get(`/orders/invoice/${orderId}`, {
      responseType: 'blob'
    })
    return response.data
  }
}

export default orderService