import React, { useState, useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { logout } from '../../redux/slices/authSlice'
import { fetchCart, clearCartState } from '../../redux/slices/cartSlice'
import { resetWishlist } from '../../redux/slices/wishlistSlice'
import {
  FiShoppingBag, FiUser, FiHeart, FiLogOut, FiPackage, FiMenu, FiX, FiChevronDown, FiGrid, FiCreditCard, FiTruck, FiZap
} from 'react-icons/fi'
import Logo from '../Common/Logo'
import SearchBar from '../Common/SearchBar'
import CategoryIcon from '../ui/CategoryIcon'

const CountBadge = ({ count }) => (count > 0 ? (
  <span className="absolute -right-0.5 -top-0.5 flex h-[1.15rem] min-w-[1.15rem] items-center justify-center rounded-full bg-accent-600 px-1 text-[10px] font-bold text-white ring-2 ring-white">
    {count > 99 ? '99+' : count}
  </span>
) : null)

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const { user, isAuthenticated } = useSelector((state) => state.auth)
  const { totalItems } = useSelector((state) => state.cart)
  const wishlistCount = useSelector((state) => state.wishlist.items?.length || 0)
  const { categories: allCategories } = useSelector((state) => state.categories)
  const profileRef = useRef(null)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { pathname, search } = useLocation()

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCart())
    }
  }, [isAuthenticated, dispatch])

  // Any navigation closes the open menus
  useEffect(() => {
    setIsMenuOpen(false)
    setIsProfileOpen(false)
  }, [pathname, search])

  useEffect(() => {
    if (!isProfileOpen && !isMenuOpen) return undefined
    const onKey = (e) => { if (e.key === 'Escape') { setIsProfileOpen(false); setIsMenuOpen(false) } }
    const onDown = (e) => { if (!profileRef.current?.contains(e.target)) setIsProfileOpen(false) }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
    }
  }, [isProfileOpen, isMenuOpen])

  const handleLogout = () => {
    dispatch(logout())
    dispatch(clearCartState())
    dispatch(resetWishlist())
    setIsProfileOpen(false)
    setIsMenuOpen(false)
    navigate('/login')
  }

  // Top-level categories from the backend; links use the category id the API expects
  const categories = (allCategories || []).filter((c) => !c.parentId)
  const currentCategory = new URLSearchParams(search).get('category')

  const accountLinks = [
    { to: '/profile', label: 'My Profile', icon: <FiUser /> },
    { to: '/orders', label: 'My Orders', icon: <FiPackage /> },
    { to: '/wishlist', label: 'Wishlist', icon: <FiHeart /> },
    { to: '/payments', label: 'My Payments', icon: <FiCreditCard /> }
  ]
  const menuItem = 'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition hover:bg-ink-50'

  return (
    <>
      <div className="bg-brand-950 text-xs text-brand-100">
        <div className="container flex h-9 items-center justify-between gap-4">
          <span className="flex items-center gap-2 truncate"><FiTruck aria-hidden="true" /> Free delivery on orders above ₹500</span>
          <span className="flex shrink-0 gap-5">
            <Link to="/track-order" className="hover:text-white">Track Order</Link>
            <Link to="/categories" className="hidden hover:text-white sm:inline">All Categories</Link>
          </span>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-ink-200/70 bg-white/85 backdrop-blur-xl">
        <div className="container flex h-16 items-center gap-2 lg:h-[4.5rem] lg:gap-8">
          <button type="button" className="icon-btn -ml-2 lg:hidden" onClick={() => setIsMenuOpen(true)} aria-label="Open menu" aria-expanded={isMenuOpen}>
            <FiMenu size={22} />
          </button>
          <Link to="/" className="flex shrink-0 items-center rounded-lg" aria-label="Shopkart home"><Logo /></Link>
          <div className="hidden flex-1 md:block"><SearchBar /></div>

          <nav aria-label="Account" className="ml-auto flex items-center gap-1 lg:gap-2">
            {isAuthenticated ? (
              <div className="relative" ref={profileRef}>
                <button type="button" onClick={() => setIsProfileOpen(!isProfileOpen)} aria-expanded={isProfileOpen} aria-label="Account menu"
                  className="flex h-10 items-center gap-2 rounded-xl px-1.5 text-sm font-semibold text-ink-800 transition hover:bg-ink-100">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                    {(user?.firstName || 'U').charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden max-w-[8rem] truncate lg:inline">{user?.firstName || 'User'}</span>
                  <FiChevronDown size={16} className={`hidden text-ink-500 transition lg:inline ${isProfileOpen ? 'rotate-180' : ''}`} />
                </button>
                {isProfileOpen && (
                  <div className="absolute right-0 top-12 z-50 w-64 animate-fade-up rounded-2xl border border-ink-100 bg-white p-2 shadow-pop">
                    <div className="mb-1 border-b border-ink-100 px-3 pb-3 pt-2">
                      <p className="truncate font-semibold text-ink-900">{user?.firstName} {user?.lastName}</p>
                      <p className="truncate text-xs text-ink-500">{user?.email}</p>
                    </div>
                    {accountLinks.map((l) => (
                      <Link key={l.to} to={l.to} onClick={() => setIsProfileOpen(false)} className={menuItem}>{l.icon} {l.label}</Link>
                    ))}
                    <button type="button" onClick={handleLogout} className={`${menuItem} mt-1 text-red-700 hover:bg-red-50`}><FiLogOut /> Logout</button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="btn btn-primary btn-sm">Login</Link>
            )}

            <Link to="/wishlist" className="icon-btn relative hidden sm:inline-flex" aria-label={`Wishlist, ${wishlistCount} items`}>
              <FiHeart size={21} /><CountBadge count={wishlistCount} />
            </Link>
            <Link to="/cart" className="icon-btn relative" aria-label={`Cart, ${totalItems} items`}>
              <FiShoppingBag size={21} /><CountBadge count={totalItems} />
            </Link>
          </nav>
        </div>

        <div className="container pb-3 md:hidden"><SearchBar /></div>

        <nav aria-label="Categories" className="container hidden pb-2.5 lg:block">
          <div className="no-scrollbar -mx-3 flex items-center gap-1 overflow-x-auto">
            {categories.map((cat) => {
              const active = pathname === '/products' && currentCategory === String(cat.id)
              return (
                <Link key={cat.id} to={`/products?category=${cat.id}`}
                  className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition ${active ? 'bg-brand-50 text-brand-700' : 'text-ink-600 hover:bg-ink-100 hover:text-ink-900'}`}>
                  {cat.name}
                </Link>
              )
            })}
            <Link to="/products?deals=true" className="ml-auto flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold text-accent-600 transition hover:bg-accent-50">
              <FiZap aria-hidden="true" /> Today's deals
            </Link>
          </div>
        </nav>
      </header>

      {isMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" aria-label="Close menu" className="absolute inset-0 h-full w-full bg-ink-950/50 backdrop-blur-sm" onClick={() => setIsMenuOpen(false)} />
          <div className="relative flex h-full w-[19rem] max-w-[85vw] animate-slide-in flex-col overflow-y-auto bg-white p-4 shadow-pop">
            <div className="mb-4 flex items-center justify-between">
              <Logo />
              <button type="button" className="icon-btn" onClick={() => setIsMenuOpen(false)} aria-label="Close"><FiX size={22} /></button>
            </div>
            <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-ink-500">Shop</p>
            {categories.map((cat) => (
              <Link key={cat.id} to={`/products?category=${cat.id}`} className={menuItem}>
                <CategoryIcon name={cat.name} className="h-8 w-8 rounded-lg" /> {cat.name}
              </Link>
            ))}
            <Link to="/products?deals=true" className={`${menuItem} text-accent-700`}>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-50"><FiZap /></span> Today's deals
            </Link>
            <Link to="/categories" className={menuItem}><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink-100"><FiGrid /></span> All categories</Link>
            {isAuthenticated ? (
              <div className="mt-3 border-t border-ink-100 pt-3">
                <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-ink-500">Account</p>
                {accountLinks.map((l) => <Link key={l.to} to={l.to} onClick={() => setIsMenuOpen(false)} className={menuItem}>{l.icon} {l.label}</Link>)}
                <button type="button" onClick={handleLogout} className={`${menuItem} text-red-700`}><FiLogOut /> Logout</button>
              </div>
            ) : (
              <Link to="/login" className="btn btn-primary mt-4">Login</Link>
            )}
          </div>
        </div>
      )}
    </>
  )
}

export default Navbar
