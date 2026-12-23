import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard/ProductCard'
import homeService from '../services/homeService'
import { FiArrowRight, FiTruck, FiShield, FiRefreshCw } from 'react-icons/fi'

const HomePage = () => {
  const [deals, setDeals] = useState([])
  const [topRated, setTopRated] = useState([])
  const [newArrivals, setNewArrivals] = useState([])
  const [categories, setCategories] = useState([])
  const [coupons, setCoupons] = useState([])
  const [featured, setFeatured] = useState([])
  const [banners, setBanners] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const colors = ['bg-blue-50', 'bg-pink-50', 'bg-green-50', 'bg-purple-50', 'bg-orange-50', 'bg-yellow-50']

  const features = [
    { icon: <FiTruck size={24} />, title: 'Free Shipping', desc: 'On orders above ₹500' },
    { icon: <FiShield size={24} />, title: 'Secure Payment', desc: '100% secure transactions' },
    { icon: <FiRefreshCw size={24} />, title: 'Easy Returns', desc: '7-day return policy' }
  ]

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const data = await homeService.getHomeData()
      setDeals(data?.deals || [])
      setTopRated(data?.topRated || [])
      setNewArrivals(data?.newArrivals || [])
      setFeatured(data?.featuredProducts || [])
      homeService.getBanners().then(setBanners).catch(() => {})
      setCategories(data?.categories || [])
      homeService.getActiveCoupons().then(setCoupons).catch(() => {})
    } catch (err) {
      console.error('Error loading home page:', err)
      setError('Could not reach the server. Make sure the Spring Boot backend is running.')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-64 bg-gray-200 rounded-lg mb-8"></div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-80 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-500 to-purple-600 text-white">
        <div className="container mx-auto px-4 py-16 md:py-24">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-6xl font-bold mb-4 leading-tight">
              Big Billion Days Sale!
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100">
              Up to 70% off on Electronics, Fashion & More
            </p>
            <div className="flex space-x-4">
              <Link
                to="/products?deals=true"
                className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors inline-flex items-center"
              >
                Shop Now <FiArrowRight className="ml-2" />
              </Link>
              <Link
                to="/products"
                className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
              >
                Explore More
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 mb-8">
            {error} <button onClick={() => { setLoading(true); setError(null); loadData() }} className="underline ml-2">Retry</button>
          </div>
        )}

        {/* Offers */}
        {/* Category banners (from /home/banners) */}
        {banners.length > 0 && (
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            {banners.map((b, i) => (
              <Link key={b.link} to={b.link}
                className={`relative overflow-hidden rounded-xl p-5 text-white min-h-[120px] flex flex-col justify-end hover:shadow-lg transition-shadow ${['bg-gradient-to-br from-indigo-500 to-blue-600', 'bg-gradient-to-br from-pink-500 to-rose-600', 'bg-gradient-to-br from-amber-500 to-orange-600', 'bg-gradient-to-br from-emerald-500 to-teal-600'][i % 4]}`}>
                {b.imageUrl && <img src={b.imageUrl} alt="" className="absolute inset-0 w-full h-full object-cover opacity-25" />}
                <span className="relative text-lg font-bold">{b.title}</span>
                <span className="relative text-sm text-white/90 line-clamp-1">{b.subtitle}</span>
              </Link>
            ))}
          </section>
        )}

        {coupons.length > 0 && (
          <div className="flex flex-wrap gap-3 mb-8">
            {coupons.map((c) => (
              <div key={c.id} className="bg-yellow-50 border border-dashed border-yellow-400 rounded-lg px-4 py-2 text-sm">
                Use <span className="font-bold text-orange-600">{c.code}</span> — {c.description}
              </div>
            ))}
          </div>
        )}

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {features.map((feature, index) => (
            <div key={index} className="flex items-center space-x-4 bg-white p-6 rounded-lg shadow-md">
              <div className="text-blue-600">{feature.icon}</div>
              <div>
                <h3 className="font-semibold">{feature.title}</h3>
                <p className="text-sm text-gray-500">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Categories */}
        <section className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Shop by Category</h2>
            <Link to="/categories" className="text-blue-600 hover:underline text-sm">View All</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat, i) => (
              <Link
                key={cat.id}
                to={`/products?category=${cat.id}`}
                className={`${colors[i % colors.length]} p-4 rounded-lg shadow-md hover:shadow-lg transition-all hover:-translate-y-1 text-center`}
              >
                {cat.imageUrl ? (
                  <img src={cat.imageUrl} alt={cat.name} className="w-16 h-16 rounded-full object-cover mx-auto mb-3" />
                ) : (
                  <span className="text-4xl mb-3 block">🛍️</span>
                )}
                <span className="font-semibold text-gray-700 text-sm">{cat.name}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Deals of the Day */}
        <section className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">🔥 Deals of the Day</h2>
            <Link to="/products?deals=true" className="text-blue-600 hover:underline text-sm flex items-center">
              View All <FiArrowRight className="ml-1" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {deals.slice(0, 8).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* Featured */}
        {featured.length > 0 && (
          <section className="mb-12">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">✨ Featured Products</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {featured.slice(0, 8).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {/* Top Rated */}
        <section className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">⭐ Top Rated Products</h2>
            <Link to="/products?sort=averageRating,desc" className="text-blue-600 hover:underline text-sm flex items-center">
              View All <FiArrowRight className="ml-1" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {topRated.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* New Arrivals */}
        <section className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">🆕 New Arrivals</h2>
            <Link to="/products?sort=createdAt,desc" className="text-blue-600 hover:underline text-sm flex items-center">
              View All <FiArrowRight className="ml-1" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {newArrivals.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

export default HomePage