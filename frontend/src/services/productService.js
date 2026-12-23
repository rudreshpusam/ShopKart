import api from './api'

const productService = {
  getAllProducts: async (page = 0, size = 20, sort = 'createdAt,desc') => {
    const response = await api.get('/products', {
      params: { page, size, sort }
    })
    return response.data
  },

  getProductById: async (id) => {
    const response = await api.get(`/products/${id}`)
    return response.data
  },

  searchProducts: async (keyword) => {
    const response = await api.get('/products/search', {
      params: { keyword }
    })
    return response.data
  },

  getProductsByCategory: async (categoryId) => {
    const response = await api.get(`/products/category/${categoryId}`)
    return response.data
  },

  filterProducts: async (filters) => {
    const response = await api.get('/products/filter', {
      params: {
        minPrice: filters.minPrice || null,
        maxPrice: filters.maxPrice || null,
        brand: filters.brand || null,
        minRating: filters.minRating || null,
        categoryId: filters.categoryId || null,
        keyword: filters.keyword || null
      }
    })
    return response.data
  },

  getDeals: async () => {
    const response = await api.get('/products/deals')
    return response.data
  },

  getTopRated: async () => {
    const response = await api.get('/products/top-rated')
    return response.data
  },

  getNewArrivals: async () => {
    const response = await api.get('/products/new-arrivals')
    return response.data
  },

  // Seller: own listings (active + deactivated) and reactivating one
  getMyProducts: async () => (await api.get('/products/mine')).data,
  restoreProduct: async (id) => (await api.put(`/products/${id}/restore`)).data,

  getFeaturedProducts: async () => {
    const response = await api.get('/products/featured')
    return response.data
  },

  getSellerProducts: async (sellerId) => {
    const response = await api.get(`/products/seller/${sellerId}`)
    return response.data
  },

  getBrands: async () => {
    const response = await api.get('/products/brands')
    return response.data
  },

  updateStock: async (id, delta) => {
    const response = await api.put(`/products/${id}/stock`, null, { params: { delta } })
    return response.data
  },

  createProduct: async (productData) => {
    const response = await api.post('/products', productData)
    return response.data
  },

  updateProduct: async (id, productData) => {
    const response = await api.put(`/products/${id}`, productData)
    return response.data
  },

  deleteProduct: async (id) => {
    const response = await api.delete(`/products/${id}`)
    return response.data
  }
}

export default productService