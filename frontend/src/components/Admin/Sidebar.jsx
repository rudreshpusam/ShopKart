import React, { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import {
  FiHome, FiPackage, FiShoppingCart, FiUsers, FiDollarSign, FiLogOut, FiGrid, FiPercent, FiBell, FiUser, FiMenu, FiX
} from 'react-icons/fi'
import { logout } from '../../redux/slices/authSlice'
import { clearCartState } from '../../redux/slices/cartSlice'
import { resetWishlist } from '../../redux/slices/wishlistSlice'
import Logo from '../Common/Logo'

const menuItems = [
  { name: 'Dashboard', icon: <FiHome size={18} />, path: '/admin' },
  { name: 'Products', icon: <FiPackage size={18} />, path: '/admin/products' },
  { name: 'Orders', icon: <FiShoppingCart size={18} />, path: '/admin/orders' },
  { name: 'Users', icon: <FiUsers size={18} />, path: '/admin/users' },
  { name: 'Categories', icon: <FiGrid size={18} />, path: '/admin/categories' },
  { name: 'Payments', icon: <FiDollarSign size={18} />, path: '/admin/payments' },
  { name: 'Coupons', icon: <FiPercent size={18} />, path: '/admin/coupons' },
  { name: 'Notifications', icon: <FiBell size={18} />, path: '/admin/notifications' }
]

const Sidebar = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [open, setOpen] = useState(false) // drawer on small screens

  useEffect(() => { setOpen(false) }, [location.pathname])
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const isActive = (path) => (path === '/admin'
    ? location.pathname === '/admin' || location.pathname === '/admin/'
    : location.pathname.startsWith(path))

  const handleLogout = () => {
    dispatch(logout())
    dispatch(clearCartState())
    dispatch(resetWishlist())
    navigate('/admin/login')
  }

  const item = 'flex min-h-[2.75rem] w-full items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition'
  const idle = 'text-ink-300 hover:bg-white/10 hover:text-white'
  const content = (
    <>
      <div className="flex h-16 shrink-0 items-center justify-between px-5"><Logo light suffix="Admin" />
        <button type="button" onClick={() => setOpen(false)} className="p-2 text-ink-300 hover:text-white lg:hidden" aria-label="Close menu"><FiX size={20} /></button>
      </div>
      <nav aria-label="Admin" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {menuItems.map((m) => (
          <Link key={m.path} to={m.path} aria-current={isActive(m.path) ? 'page' : undefined} className={`${item} ${isActive(m.path) ? 'bg-brand-600 text-white' : idle}`}>{m.icon} {m.name}</Link>
        ))}
      </nav>
      <div className="space-y-1 border-t border-white/10 px-3 py-4">
        <Link to="/profile" className={`${item} ${idle}`}><FiUser size={18} /> My Profile</Link>
        <button type="button" onClick={handleLogout} className={`${item} ${idle}`}><FiLogOut size={18} /> Logout</button>
      </div>
    </>
  )

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-ink-900 lg:flex">{content}</aside>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-ink-100 bg-white/90 px-4 backdrop-blur-xl lg:hidden">
        <button type="button" onClick={() => setOpen(true)} className="icon-btn -ml-2" aria-label="Open menu" aria-expanded={open}><FiMenu size={22} /></button>
        <Logo suffix="Admin" />
      </header>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <button type="button" aria-label="Close menu" className="absolute inset-0 h-full w-full bg-ink-950/60" onClick={() => setOpen(false)} />
          <div className="relative flex h-full w-72 max-w-[85vw] animate-slide-in flex-col bg-ink-900">{content}</div>
        </div>
      )}
    </>
  )
}

export default Sidebar
