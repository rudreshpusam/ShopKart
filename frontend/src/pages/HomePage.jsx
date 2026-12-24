import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import homeService from '../services/homeService'
import HeroCarousel from '../components/Home/HeroCarousel'
import ProductRail from '../components/Home/ProductRail'
import { Alert, ProductGridSkeleton } from '../components/ui'
import { ProductArt } from '../components/ui/ProductImage'
import CategoryIcon from '../components/ui/CategoryIcon'
import { FiArrowRight, FiCopy, FiRefreshCw, FiShield, FiTruck } from 'react-icons/fi'
import toast from 'react-hot-toast'

const PROMISES = [
  { icon: <FiTruck size={20} />, title: 'Free delivery', desc: 'On orders above ₹500' },
  { icon: <FiShield size={20} />, title: 'Secure checkout', desc: 'UPI, cards, net banking or COD' },
  { icon: <FiRefreshCw size={20} />, title: 'Easy returns', desc: 'Within 7 days of delivery' }
]
const BANNER_THEMES = ['bg-brand-100', 'bg-rose-100', 'bg-amber-100', 'bg-emerald-100']

const HomePage = () => {
  const [home, setHome] = useState(null)
  const [coupons, setCoupons] = useState([])
  const [banners, setBanners] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setHome(await homeService.getHomeData())
      homeService.getBanners().then((b) => setBanners(b || [])).catch(() => {})
      homeService.getActiveCoupons().then((c) => setCoupons(c || [])).catch(() => {})
    } catch (err) {
      console.error('Error loading home page:', err)
      setError('Could not reach the server. Make sure the Spring Boot backend is running.')
    } finally {
      setLoading(false)
    }
  }

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code)
      toast.success(`${code} copied. Paste it in your cart.`)
    } catch {
      toast.error(`Could not copy. The code is ${code}`)
    }
  }

  if (loading) {
    return (
      <div>
        <div className="h-[30rem] animate-pulse bg-ink-200" />
        <div className="container py-12"><ProductGridSkeleton count={4} /></div>
      </div>
    )
  }

  const deals = home?.deals || []
  const topRated = home?.topRated || []
  const newArrivals = home?.newArrivals || []
  const categories = (home?.categories || []).filter((c) => !c.parentId)

  // Headline numbers come from the live catalogue, so the hero never promises more than the store has
  const maxDiscount = Math.max(0, ...deals.map((p) => Number(p.discountPercent) || 0))
  const slides = [
    {
      id: 'deals', theme: 'bg-brand-700', eyebrow: "Today's deals",
      title: maxDiscount ? `Good things, up to ${maxDiscount}% off` : 'Good things at good prices',
      text: 'Phones, fashion, home and more, all marked down right now.',
      cta: 'Shop the deals', to: '/products?deals=true', secondary: { label: 'Browse everything', to: '/products' }, products: deals
    },
    {
      id: 'new', theme: 'bg-[#0b5f4b]', eyebrow: 'New arrivals', title: 'Fresh on the shelf',
      text: 'See what sellers have just added to the store.',
      cta: 'See what’s new', to: '/products?sort=createdAt,desc', secondary: { label: 'All categories', to: '/categories' }, products: newArrivals
    },
    {
      id: 'top', theme: 'bg-[#a33a12]', eyebrow: 'Top rated', title: 'The ones people love',
      text: 'The highest-rated products in every category.',
      cta: 'Shop top rated', to: '/products?sort=averageRating,desc', products: topRated
    }
  ].filter((s, i) => i === 0 || s.products.length > 0)

  return (
    <div>
      <HeroCarousel slides={slides} />

      <div className="container space-y-14 py-8 sm:py-10 lg:space-y-16">
        {error && (
          <Alert>{error} <button type="button" onClick={() => { setLoading(true); setError(null); loadData() }} className="ml-1 font-semibold underline">Retry</button></Alert>
        )}

        <section aria-label="Why shop here" className="card grid divide-y divide-ink-100 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {PROMISES.map((f) => (
            <div key={f.title} className="flex items-center gap-4 p-4 sm:p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">{f.icon}</span>
              <div><p className="font-semibold text-ink-900">{f.title}</p><p className="text-sm text-ink-500">{f.desc}</p></div>
            </div>
          ))}
        </section>

        {categories.length > 0 && (
          <section>
            <div className="mb-5 flex items-end justify-between">
              <h2 className="text-xl font-extrabold sm:text-2xl">Shop by category</h2>
              <Link to="/categories" className="btn btn-soft btn-sm">View all <FiArrowRight /></Link>
            </div>
            <div className="grid grid-cols-3 gap-3 sm:gap-4 lg:grid-cols-6">
              {categories.slice(0, 6).map((cat) => (
                  <Link key={cat.id} to={`/products?category=${cat.id}`}
                    className="card group flex flex-col items-center gap-3 px-2 py-5 text-center transition duration-300 hover:-translate-y-1 hover:shadow-lift">
                    <CategoryIcon name={cat.name} className="h-16 w-16 rounded-2xl transition duration-300 group-hover:scale-105 sm:h-24 sm:w-24" />
                    <span className="text-xs font-semibold text-ink-800 sm:text-sm">{cat.name}</span>
                  </Link>
              ))}
            </div>
          </section>
        )}

        <ProductRail title="Deals of the day" subtitle="The biggest price drops in the store" products={deals.slice(0, 8)} viewAll="/products?deals=true" />

        {coupons.length > 0 && (
          <section aria-label="Coupons" className="rounded-3xl bg-accent-50 p-5 sm:p-8">
            <h2 className="text-xl font-extrabold sm:text-2xl">Save a little extra</h2>
            <p className="mt-1 text-sm text-ink-600">Copy a code and apply it in your cart.</p>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {coupons.map((c) => (
                <button key={c.id} type="button" onClick={() => copyCode(c.code)} aria-label={`Copy coupon ${c.code}`}
                  className="flex items-center justify-between gap-4 rounded-2xl border-2 border-dashed border-accent-200 bg-white p-4 text-left transition hover:border-accent-400">
                  <span><span className="block font-display text-lg font-extrabold tracking-wide text-accent-700">{c.code}</span><span className="text-sm text-ink-600">{c.description}</span></span>
                  <FiCopy className="shrink-0 text-ink-500" aria-hidden="true" />
                </button>
              ))}
            </div>
          </section>
        )}

        <ProductRail title="Featured products" subtitle="Hand-picked from across the store" products={(home?.featuredProducts || []).slice(0, 8)} viewAll="/products" />

        {/* Category banners (from /home/banners) */}
        {banners.length > 0 && (
          <section aria-label="Collections" className="grid gap-4 sm:grid-cols-2">
            {banners.map((b, i) => (
              <Link key={b.link} to={b.link} className={`group relative flex min-h-[11rem] items-center overflow-hidden rounded-3xl p-6 transition duration-300 hover:shadow-lift sm:p-8 ${BANNER_THEMES[i % 4]}`}>
                <div className="relative z-10 max-w-[60%]">
                  <h2 className="text-xl font-extrabold sm:text-2xl">{b.title}</h2>
                  <p className="mt-1 text-sm text-ink-600">{b.subtitle}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-900">Shop now <FiArrowRight className="transition group-hover:translate-x-1" /></span>
                </div>
                <ProductArt plain name={b.title} className="absolute -right-3 h-44 w-44 transition duration-500 group-hover:scale-110 sm:right-4 sm:h-52 sm:w-52" />
              </Link>
            ))}
          </section>
        )}

        <ProductRail title="Top rated" subtitle="Loved by the people who bought them" products={topRated.slice(0, 8)} viewAll="/products?sort=averageRating,desc" />
        <ProductRail title="New arrivals" subtitle="Just added to the store" products={newArrivals.slice(0, 8)} viewAll="/products?sort=createdAt,desc" />
      </div>
    </div>
  )
}

export default HomePage
