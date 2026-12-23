import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { logout } from '../../redux/slices/authSlice'
import { fetchCart, clearCartState } from '../../redux/slices/cartSlice'
import { resetWishlist } from '../../redux/slices/wishlistSlice'
import { FiShoppingCart, FiUser, FiHeart, FiSearch, FiLogOut, FiPackage, FiMenu, FiX, FiChevronDown, FiGrid, FiCreditCard } from 'react-icons/fi'
import homeService from '../../services/homeService'
import './Navbar.css'

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [isScrolled, setIsScrolled] = useState(false)
  const { user, isAuthenticated } = useSelector((state) => state.auth)
  const { totalItems } = useSelector((state) => state.cart)
  const { categories: allCategories } = useSelector((state) => state.categories)
  const [suggestions, setSuggestions] = useState([])
  const isAdmin = user?.roles?.includes('ROLE_ADMIN')
  const isSeller = user?.roles?.includes('ROLE_SELLER')
  const dispatch = useDispatch()
  const navigate = useNavigate()

  useEffect(() => {
    if (isAuthenticated && !isAdmin) {
      dispatch(fetchCart())
    }
  }, [isAuthenticated, isAdmin, dispatch])

  useEffect(() => {
    homeService.getSearchSuggestions().then(setSuggestions).catch(() => setSuggestions([]))
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`)
      setSearchQuery('')
    }
  }

  const handleLogout = () => {
    dispatch(logout())
    dispatch(clearCartState())
    dispatch(resetWishlist())
    setIsProfileOpen(false)
    navigate('/')
  }

  const iconFor = (name = '') => {
    const n = name.toLowerCase()
    if (n.includes('electronic') || n.includes('mobile')) return '📱'
    if (n.includes('fashion')) return '👗'
    if (n.includes('home')) return '🏠'
    if (n.includes('beauty')) return '💄'
    if (n.includes('sport')) return '⚽'
    if (n.includes('book')) return '📚'
    return '🛍️'
  }
  // Top-level categories from the backend; links use the category id the API expects
  const categories = (allCategories || [])
    .filter((c) => !c.parentId)
    .map((c) => ({ id: c.id, name: c.name, icon: iconFor(c.name) }))

  return (
    <nav className={`navbar ${isScrolled ? 'navbar-scrolled' : ''}`}>
      {/* Top Bar */}
      <div className="navbar-top">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center text-xs text-gray-300 py-2">
            <div className="flex space-x-4">
              <span>📞 Customer Care: 1800-123-456</span>
              <span className="hidden sm:inline">✉️ support@flipkartclone.com</span>
            </div>
            <div className="flex space-x-4">
              {isAdmin
                ? <Link to="/admin" className="hover:text-white">Admin Panel</Link>
                : <Link to="/track-order" className="hover:text-white">Track Order</Link>}
              <Link to="/categories" className="hover:text-white">All Categories</Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="navbar-main">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Mobile Menu Button */}
            <button
              className="lg:hidden text-white mr-4"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>

            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2 flex-shrink-0">
              <span className="text-2xl font-bold text-white">Flipkart</span>
              <span className="text-xs text-yellow-300 italic hidden sm:inline">Clone</span>
            </Link>

            {/* Search Bar - Desktop */}
            <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-2xl mx-8">
              <div className="relative w-full">
                <input
                  type="text"
                  list="search-suggestions"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for products, brands and more"
                  className="search-input w-full px-4 py-2 rounded-sm text-gray-800 focus:outline-none"
                />
                <datalist id="search-suggestions">
                  {suggestions.map((s) => <option key={s} value={s} />)}
                </datalist>
                <button type="submit" className="absolute right-2 top-2 text-blue-600">
                  <FiSearch size={20} />
                </button>
              </div>
            </form>

            {/* Navigation Icons */}
            <div className="flex items-center space-x-4 md:space-x-6">
              {/* User Menu */}
              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="nav-icon-btn flex items-center space-x-1"
                  >
                    <FiUser size={20} />
                    <span className="hidden lg:inline text-sm">{user?.firstName || 'User'}</span>
                    <FiChevronDown size={14} className="hidden lg:inline" />
                  </button>

                  {isProfileOpen && (
                    <div className="profile-dropdown">
                      <div className="p-4 border-b">
                        <p className="font-semibold">{user?.firstName} {user?.lastName}</p>
                        <p className="text-sm text-gray-500">{user?.email}</p>
                      </div>
                      <Link to="/profile" className="dropdown-item" onClick={() => setIsProfileOpen(false)}>
                        <FiUser size={16} /> My Profile
                      </Link>
                      {!isAdmin && (
                        <>
                          <Link to="/orders" className="dropdown-item" onClick={() => setIsProfileOpen(false)}>
                            <FiPackage size={16} /> My Orders
                          </Link>
                          <Link to="/wishlist" className="dropdown-item" onClick={() => setIsProfileOpen(false)}>
                            <FiHeart size={16} /> Wishlist
                          </Link>
                          <Link to="/payments" className="dropdown-item" onClick={() => setIsProfileOpen(false)}>
                            <FiCreditCard size={16} /> My Payments
                          </Link>
                        </>
                      )}
                      {isSeller && (
                        <Link to="/seller" className="dropdown-item text-blue-600" onClick={() => setIsProfileOpen(false)}>
                          <FiGrid size={16} /> Seller Dashboard
                        </Link>
                      )}
                      {isAdmin && (
                        <Link to="/admin" className="dropdown-item text-blue-600" onClick={() => setIsProfileOpen(false)}>
                          <FiGrid size={16} /> Admin Panel
                        </Link>
                      )}
                      <hr />
                      <button onClick={handleLogout} className="dropdown-item text-red-600 w-full text-left">
                        <FiLogOut size={16} /> Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link to="/login" className="nav-login-btn">
                  Login
                </Link>
              )}

              {isAdmin ? (
                /* Admins manage the store; they don't shop */
                <Link to="/admin" className="nav-icon-btn">
                  <FiGrid size={20} />
                  <span className="hidden lg:inline text-sm ml-1">Admin Panel</span>
                </Link>
              ) : (
                <>
                  {/* Wishlist */}
                  <Link to="/wishlist" className="nav-icon-btn hidden sm:flex">
                    <FiHeart size={20} />
                    <span className="hidden lg:inline text-sm ml-1">Wishlist</span>
                  </Link>

                  {/* Cart */}
                  <Link to="/cart" className="nav-icon-btn relative">
                    <FiShoppingCart size={20} />
                    <span className="hidden lg:inline text-sm ml-1">Cart</span>
                    {totalItems > 0 && (
                      <span className="cart-badge">
                        {totalItems > 99 ? '99+' : totalItems}
                      </span>
                    )}
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Category Navigation - Desktop */}
      <div className="navbar-categories hidden lg:block">
        <div className="container mx-auto px-4">
          <div className="flex space-x-8 py-2 overflow-x-auto">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                to={`/products?category=${cat.id}`}
                className="category-link flex items-center space-x-2 whitespace-nowrap"
              >
                <span>{cat.icon}</span>
                <span>{cat.name}</span>
              </Link>
            ))}
            <Link to="/products?deals=true" className="category-link text-yellow-300 whitespace-nowrap">
              🔥 Deals of the Day
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="mobile-menu lg:hidden">
          {/* Mobile Search */}
          <form onSubmit={handleSearch} className="p-4">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full px-4 py-2 rounded text-gray-800"
              />
              <button type="submit" className="absolute right-2 top-2 text-blue-600">
                <FiSearch size={20} />
              </button>
            </div>
          </form>

          {/* Mobile Links */}
          <div className="px-4 pb-4 space-y-2">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                to={`/products?category=${cat.id}`}
                className="mobile-link"
                onClick={() => setIsMenuOpen(false)}
              >
                <span>{cat.icon}</span>
                <span>{cat.name}</span>
              </Link>
            ))}
            {!isAdmin && (
              <>
                <Link to="/wishlist" className="mobile-link" onClick={() => setIsMenuOpen(false)}>
                  <FiHeart size={18} /> Wishlist
                </Link>
                <Link to="/orders" className="mobile-link" onClick={() => setIsMenuOpen(false)}>
                  <FiPackage size={18} /> My Orders
                </Link>
              </>
            )}
            {isSeller && (
              <Link to="/seller" className="mobile-link" onClick={() => setIsMenuOpen(false)}>
                <FiGrid size={18} /> Seller Dashboard
              </Link>
            )}
            {isAdmin && (
              <Link to="/admin" className="mobile-link" onClick={() => setIsMenuOpen(false)}>
                <FiGrid size={18} /> Admin Panel
              </Link>
            )}
            {isAuthenticated && (
              <button onClick={handleLogout} className="mobile-link text-red-500 w-full">
                <FiLogOut size={18} /> Logout
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}

export default Navbar