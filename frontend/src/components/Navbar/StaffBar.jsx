import React from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { FiGrid, FiLogOut, FiUser } from 'react-icons/fi'
import { logout } from '../../redux/slices/authSlice'
import { HOME, LOGIN, accountType } from '../../utils/roles'
import Logo from '../Common/Logo'

/** Top bar for sellers, and for admins outside the admin panel: no search, cart or categories. */
const StaffBar = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user } = useSelector((state) => state.auth)
  const type = accountType(user)
  const home = HOME[type]

  const handleLogout = () => {
    dispatch(logout())
    navigate(LOGIN[type])
  }

  const item = 'flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold transition'
  const link = ({ isActive }) => `${item} ${isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-700 hover:bg-ink-100'}`
  return (
    <header className="sticky top-0 z-40 border-b border-ink-200/70 bg-white/85 backdrop-blur-xl">
      <div className="container flex h-16 items-center justify-between gap-3">
        <Link to={home} className="rounded-lg" aria-label="Dashboard"><Logo suffix={type === 'ADMIN' ? 'Admin' : 'Seller'} /></Link>
        <nav aria-label="Account" className="flex items-center gap-1">
          <NavLink to={home} className={link} aria-label="Dashboard"><FiGrid size={18} /> <span className="hidden sm:inline">Dashboard</span></NavLink>
          <NavLink to="/profile" className={link} aria-label="My profile"><FiUser size={18} /> <span className="hidden sm:inline">My profile</span></NavLink>
          <button type="button" onClick={handleLogout} className={`${item} text-red-700 hover:bg-red-50`} aria-label="Logout"><FiLogOut size={18} /> <span className="hidden sm:inline">Logout</span></button>
        </nav>
      </div>
    </header>
  )
}

export default StaffBar
