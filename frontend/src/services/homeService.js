import api from './api'

const homeService = {
  getHomeData: async () => (await api.get('/home')).data,
  getBanners: async () => (await api.get('/home/banners')).data,
  getActiveCoupons: async () => (await api.get('/coupons')).data
}

export default homeService
