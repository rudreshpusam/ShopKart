import api from './api'

const adminService = {
  getDashboard: async () => (await api.get('/admin/dashboard')).data,
  getRevenue: async (period = 'monthly') => (await api.get('/admin/revenue', { params: { period } })).data,
  getTopProducts: async () => (await api.get('/admin/top-products')).data,
  getTopSellers: async () => (await api.get('/admin/top-sellers')).data,

  // Users
  getUsers: async (page = 0, size = 20) => (await api.get('/admin/users', { params: { page, size, sort: 'id,desc' } })).data,
  getUser: async (id) => (await api.get(`/admin/users/${id}`)).data,
  toggleUserStatus: async (id) => (await api.put(`/admin/users/${id}/toggle-status`)).data,
  updateUserRole: async (id, role) => (await api.put(`/admin/users/${id}/role`, null, { params: { role } })).data,
  sendNotification: async (message, userId) =>
    (await api.post('/admin/send-notification', null, { params: { message, ...(userId ? { userId } : {}) } })).data,

  // Products (includes deactivated ones)
  getProducts: async (keyword, page = 0, size = 20) =>
    (await api.get('/admin/products', { params: { page, size, ...(keyword ? { keyword } : {}) } })).data,
  restoreProduct: async (id) => (await api.put(`/admin/products/${id}/restore`)).data,
  createProduct: async (product) => (await api.post('/products', product)).data,
  updateProduct: async (id, product) => (await api.put(`/products/${id}`, product)).data,
  deleteProduct: async (id) => (await api.delete(`/products/${id}`)).data,
  adjustStock: async (id, delta) => (await api.put(`/products/${id}/stock`, null, { params: { delta } })).data,

  // Orders
  getOrder: async (id) => (await api.get(`/admin/orders/${id}`)).data,
  getOrders: async (status, page = 0, size = 20) =>
    (await api.get('/admin/orders', { params: { page, size, ...(status && status !== 'ALL' ? { status } : {}) } })).data,
  updateOrderStatus: async (id, status) => (await api.put(`/admin/orders/${id}/status`, null, { params: { status } })).data,

  // Payments
  getPayments: async () => (await api.get('/admin/payments')).data,
  refundPayment: async (paymentId) => (await api.post(`/payments/${paymentId}/refund`)).data,

  // Categories
  getCategories: async () => (await api.get('/admin/categories')).data,
  createCategory: async (category) => (await api.post('/categories', category)).data,
  updateCategory: async (id, category) => (await api.put(`/categories/${id}`, category)).data,
  deleteCategory: async (id) => (await api.delete(`/categories/${id}`)).data,

  // Coupons
  getCoupons: async () => (await api.get('/admin/coupons')).data,
  createCoupon: async (coupon) => (await api.post('/admin/coupons', coupon)).data,
  updateCoupon: async (id, coupon) => (await api.put(`/admin/coupons/${id}`, coupon)).data,
  deleteCoupon: async (id) => (await api.delete(`/admin/coupons/${id}`)).data
}

export default adminService
