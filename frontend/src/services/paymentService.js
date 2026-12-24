import api from './api'

const paymentService = {
  /** Opens the payment. Status PENDING means the customer still has to approve it on /pay/:orderId. */
  processPayment: async (paymentData) => {
    const response = await api.post('/payments/process', paymentData)
    // The backend answers 200 with status FAILED when the (simulated) gateway declines
    if (response.data?.status === 'FAILED') {
      const err = new Error(response.data.gatewayResponse || 'Payment was declined')
      err.response = { data: { message: response.data.gatewayResponse || 'Payment was declined' } }
      throw err
    }
    return response.data
  },

  approvePayment: async (orderId, otp) => (await api.post(`/payments/order/${orderId}/approve`, { otp })).data,

  cancelPayment: async (orderId) => (await api.post(`/payments/order/${orderId}/cancel`)).data,

  getPaymentDetails: async (paymentId) => {
    const response = await api.get(`/payments/${paymentId}`)
    return response.data
  },

  getPaymentByOrder: async (orderId) => {
    const response = await api.get(`/payments/order/${orderId}`)
    return response.data
  },

  getUserPayments: async () => {
    const response = await api.get('/payments/user')
    return response.data
  },

  processRefund: async (paymentId) => {
    const response = await api.post(`/payments/${paymentId}/refund`)
    return response.data
  },

  verifyPayment: async (paymentId, orderId, signature) => {
    const response = await api.get('/payments/verify', {
      params: { paymentId, orderId, signature }
    })
    return response.data
  }
}

export default paymentService