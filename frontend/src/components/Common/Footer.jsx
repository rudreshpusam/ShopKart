import React from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Logo from './Logo'

const Column = ({ title, links }) => (
  <div>
    <h2 className="mb-4 text-sm font-semibold text-white">{title}</h2>
    <ul className="space-y-3 text-sm">
      {links.map(([label, to]) => <li key={label}><Link to={to} className="text-ink-300 transition hover:text-white">{label}</Link></li>)}
    </ul>
  </div>
)

const Footer = () => {
  const { categories } = useSelector((state) => state.categories)
  const { isAuthenticated } = useSelector((state) => state.auth)
  const topCategories = (categories || []).filter((c) => !c.parentId).slice(0, 5)

  return (
    <footer className="mt-20 bg-ink-900">
      <div className="container py-14">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-5">
          <div className="col-span-2">
            <Logo light />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-300">
              Electronics, fashion, home, beauty and more in one place, with clear prices and easy 7-day returns.
            </p>
          </div>
          <Column title="Shop" links={[['All products', '/products'], ["Today's deals", '/products?deals=true'], ['New arrivals', '/products?sort=createdAt,desc'], ['Top rated', '/products?sort=averageRating,desc']]} />
          <Column title="Categories" links={[...topCategories.map((c) => [c.name, `/products?category=${c.id}`]), ['All categories', '/categories']]} />
          <Column title="Account" links={[isAuthenticated ? ['My profile', '/profile'] : ['Login', '/login'], ['My orders', '/orders'], ['Track order', '/track-order'], ['Wishlist', '/wishlist'], ['Cart', '/cart']]} />
        </div>
        <div className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-ink-300 sm:flex-row sm:justify-between">
          <p>&copy; {new Date().getFullYear()} Shopkart</p>
          <p>A portfolio project. Payments are simulated and no real orders ship.</p>
          <p className="flex gap-4">
            <Link to="/seller/login" className="transition hover:text-white">Seller login</Link>
            <Link to="/admin/login" className="transition hover:text-white">Admin login</Link>
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
