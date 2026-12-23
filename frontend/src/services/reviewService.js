import api from './api'

const reviewService = {
  getProductReviews: async (productId, page = 0, size = 10) => {
    const response = await api.get(`/reviews/product/${productId}`, {
      params: { page, size }
    })
    return response.data
  },

  getProductAverageRating: async (productId) => {
    const response = await api.get(`/reviews/product/${productId}/rating`)
    return response.data
  },

  getUserReviews: async () => {
    const response = await api.get('/reviews/user')
    return response.data
  },

  createReview: async (reviewData) => {
    const response = await api.post('/reviews', reviewData)
    return response.data
  },

  updateReview: async (reviewId, reviewData) => {
    const response = await api.put(`/reviews/${reviewId}`, reviewData)
    return response.data
  },

  deleteReview: async (reviewId) => {
    const response = await api.delete(`/reviews/${reviewId}`)
    return response.data
  },

  markHelpful: async (reviewId) => {
    const response = await api.post(`/reviews/${reviewId}/helpful`)
    return response.data
  },

  getTopReviews: async (productId) => {
    const response = await api.get(`/reviews/product/${productId}/top`)
    return response.data
  }
}

export default reviewService