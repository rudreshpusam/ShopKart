import React, { useEffect, Suspense, lazy } from 'react'
import { Routes, Route, useLocation, Navigate, Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'

// Components
import Navbar from './components/Navbar/Navbar'
import StaffBar from './components/Navbar/StaffBar'
import Footer from './components/Common/Footer'
import MiniCart from './components/Cart/MiniCart'
import Logo from './components/Common/Logo'
import Loader from './components/Common/Loader'
import ErrorBoundary from './components/Common/ErrorBoundary'

// Redux
import { fetchCart } from './redux/slices/cartSlice'
import { fetchWishlist } from './redux/slices/wishlistSlice'
import { fetchCategories } from './redux/slices/categorySlice'

import { HOME, LOGIN, accountType } from './utils/roles'

// Lazy loaded pages for better performance
const HomePage = lazy(() => import('./pages/HomePage'))
const ProductListPage = lazy(() => import('./pages/ProductListPage'))
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'))
const CartPage = lazy(() => import('./pages/CartPage'))
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const RegisterPage = lazy(() => import('./pages/RegisterPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const OrdersPage = lazy(() => import('./pages/OrdersPage'))
const OrderDetailPage = lazy(() => import('./pages/OrderDetailPage'))
const WishlistPage = lazy(() => import('./pages/WishlistPage'))
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))
const TrackOrderPage = lazy(() => import('./pages/TrackOrderPage'))
const DemoPaymentPage = lazy(() => import('./pages/DemoPaymentPage'))
const PaymentsPage = lazy(() => import('./pages/PaymentsPage'))
const SellerDashboard = lazy(() => import('./pages/SellerDashboard'))
const CategoriesPage = lazy(() => import('./pages/CategoriesPage'))
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'))

// Scroll to top on route change
const ScrollToTop = () => {
  const { pathname } = useLocation()
  
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [pathname])
  
  return null
}

// Loading fallback for lazy pages
const PageLoader = () => (
  <div className="flex justify-center items-center min-h-[60vh]">
    <Loader text="Loading page..." />
  </div>
)

function App() {
  const dispatch = useDispatch()
  const { pathname, search } = useLocation()
  const { isAuthenticated, user } = useSelector((state) => state.auth)
  const type = isAuthenticated ? accountType(user) : null
  const isStaff = type === 'SELLER' || type === 'ADMIN'
  const isStaffLogin = pathname === LOGIN.SELLER || pathname === LOGIN.ADMIN
  const isAdminPage = type === 'ADMIN' && pathname.startsWith('/admin') // has its own sidebar

  // Sellers and admins work in their own area; the store is for customers and visitors
  const store = (page) => (isStaff ? <Navigate to={HOME[type]} replace /> : page)
  const signIn = (portal) => <Navigate to={LOGIN[portal]} replace state={{ from: pathname + search }} />
  const customerOnly = (page) => (isAuthenticated ? store(page) : signIn('CUSTOMER'))

  useEffect(() => {
    if (type === 'CUSTOMER') {
      dispatch(fetchCart())
      dispatch(fetchWishlist())
    }
    if (!isStaff) dispatch(fetchCategories())
  }, [type, isStaff, dispatch])

  return (
    <ErrorBoundary>
      <div className="flex min-h-screen flex-col">
        <ScrollToTop />
        
        {!isAdminPage && !isStaffLogin && (isStaff ? <StaffBar /> : <Navbar />)}
        {isStaffLogin && <div className="container pt-8"><Link to="/" className="inline-block rounded-lg" aria-label="Shopkart home"><Logo /></Link></div>}
        
        {/* Main Content */}
        <main className="flex-1">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={store(<HomePage />)} />
              <Route path="/products" element={store(<ProductListPage />)} />
              <Route path="/product/:id" element={store(<ProductDetailPage />)} />
              <Route path="/login" element={<LoginPage key="customer" />} />
              <Route path="/seller/login" element={<LoginPage key="seller" portal="SELLER" />} />
              <Route path="/admin/login" element={<LoginPage key="admin" portal="ADMIN" />} />
              <Route path="/register" element={store(<RegisterPage />)} />
              <Route path="/categories" element={store(<CategoriesPage />)} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              
              {/* Protected Routes */}
              <Route path="/cart" element={customerOnly(<CartPage />)} />
              <Route path="/checkout" element={customerOnly(<CheckoutPage />)} />
              <Route 
                path="/profile" 
                element={
                  isAuthenticated ? <ProfilePage /> : signIn('CUSTOMER')
                } 
              />
              <Route path="/orders" element={customerOnly(<OrdersPage />)} />
              <Route path="/order/:id" element={customerOnly(<OrderDetailPage />)} />
              <Route path="/wishlist" element={customerOnly(<WishlistPage />)} />
              
              <Route path="/track-order" element={customerOnly(<TrackOrderPage />)} />
              <Route path="/pay/:orderId" element={customerOnly(<DemoPaymentPage />)} />
              <Route path="/payments" element={customerOnly(<PaymentsPage />)} />
              <Route path="/seller" element={!isAuthenticated ? signIn('SELLER') : type === 'SELLER' ? <SellerDashboard /> : <Navigate to={HOME[type]} replace />} />

              {/* Admin Routes */}
              <Route 
                path="/admin/*" 
                element={
                  !isAuthenticated ? signIn('ADMIN') : type === 'ADMIN' ? <AdminDashboard /> : store(<NotFoundPage />)
                } 
              />
              
              {/* 404 Page */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>
        
        {!isAdminPage && !isStaff && !isStaffLogin && <Footer />}
        <MiniCart />
      </div>
    </ErrorBoundary>
  )
}

export default App