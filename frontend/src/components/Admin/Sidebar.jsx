import React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import {
  FiHome, FiPackage, FiShoppingCart, FiUsers, FiDollarSign, FiLogOut, FiGrid, FiPercent, FiBell, FiArrowLeft, FiUser
} from 'react-icons/fi'
import { logout } from '../../redux/slices/authSlice'
import { clearCartState } from '../../redux/slices/cartSlice'
import { resetWishlist } from '../../redux/slices/wishlistSlice'

const menuItems = [
  { name: 'Dashboard', icon: <FiHome size={20} />, path: '/admin' },
  { name: 'Products', icon: <FiPackage size={20} />, path: '/admin/products' },
  { name: 'Orders', icon: <FiShoppingCart size={20} />, path: '/admin/orders' },
  { name: 'Users', icon: <FiUsers size={20} />, path: '/admin/users' },
  { name: 'Categories', icon: <FiGrid size={20} />, path: '/admin/categories' },
  { name: 'Payments', icon: <FiDollarSign size={20} />, path: '/admin/payments' },
  { name: 'Coupons', icon: <FiPercent size={20} />, path: '/admin/coupons' },
  { name: 'Notifications', icon: <FiBell size={20} />, path: '/admin/notifications' }
]

const Sidebar = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const isActive = (path) => (path === '/admin'
    ? location.pathname === '/admin' || location.pathname === '/admin/'
    : location.pathname.startsWith(path))

  const handleLogout = () => {
    dispatch(logout())
    dispatch(clearCartState())
    dispatch(resetWishlist())
    navigate('/login')
  }

  return (
    <aside className="w-64 bg-gray-900 text-white min-h-screen flex flex-col flex-shrink-0">
      <div className="p-6 border-b border-gray-700">
        <h2 className="text-2xl font-bold">Flipkart Admin</h2>
        <p className="text-sm text-gray-400 mt-1">Management Panel</p>
      </div>
      <nav className="mt-4 flex-1">
        {menuItems.map((item) => (
          <Link key={item.path} to={item.path}
            className={`flex items-center px-6 py-3 text-gray-300 hover:bg-gray-800 hover:text-white transition-colors ${
              isActive(item.path) ? 'bg-gray-800 text-white border-l-4 border-blue-500' : ''}`}>
            <span className="mr-3">{item.icon}</span>
            <span>{item.name}</span>
          </Link>
        ))}
      </nav>
      <div className="p-6 border-t border-gray-700 space-y-3">
        <Link to="/profile" className="flex items-center text-gray-300 hover:text-white"><FiUser size={20} className="mr-3" /> My Profile</Link>
        <Link to="/" className="flex items-center text-gray-300 hover:text-white"><FiArrowLeft size={20} className="mr-3" /> View store</Link>
        <button onClick={handleLogout} className="flex items-center text-gray-300 hover:text-white w-full">
          <FiLogOut size={20} className="mr-3" /> Logout
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
