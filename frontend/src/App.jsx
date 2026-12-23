import React, { useEffect, Suspense, lazy } from 'react'
import { Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Toaster } from 'react-hot-toast'

// Components
import Navbar from './components/Navbar/Navbar'
import Footer from './components/Common/Footer'
import Loader from './components/Common/Loader'
import ErrorBoundary from './components/Common/ErrorBoundary'

// Redux
import { fetchCart } from './redux/slices/cartSlice'
import { fetchWishlist } from './redux/slices/wishlistSlice'
import { fetchCategories } from './redux/slices/categorySlice'

// Styles
import './App.css'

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
  const { pathname } = useLocation()
  const isAdminPage = pathname.startsWith('/admin')
  const { isAuthenticated } = useSelector((state) => state.auth)
  const { user } = useSelector((state) => state.auth)
  const isAdmin = !!user?.roles?.includes('ROLE_ADMIN')
  const isSeller = !!user?.roles?.includes('ROLE_SELLER')

  // Shopping pages are for customers: guests go to login, admins go to their panel
  const customerOnly = (page) => (!isAuthenticated ? <LoginPage /> : isAdmin ? <Navigate to="/admin" replace /> : page)

  // Load initial data when authenticated
  useEffect(() => {
    if (isAuthenticated && !isAdmin) {
      dispatch(fetchCart())
      dispatch(fetchWishlist())
    }
    dispatch(fetchCategories())
  }, [isAuthenticated, isAdmin, dispatch])


  return (
    <ErrorBoundary>
      <div className="app">
        <ScrollToTop />
        
        {/* Navbar - Hide on admin pages */}
        {!isAdminPage && <Navbar />}
        
        {/* Main Content */}
        <main className="min-h-screen">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/products" element={<ProductListPage />} />
              <Route path="/product/:id" element={<ProductDetailPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              
              {/* Protected Routes */}
              <Route path="/cart" element={customerOnly(<CartPage />)} />
              <Route path="/checkout" element={customerOnly(<CheckoutPage />)} />
              <Route 
                path="/profile" 
                element={
                  isAuthenticated ? <ProfilePage /> : <LoginPage />
                } 
              />
              <Route path="/orders" element={customerOnly(<OrdersPage />)} />
              <Route path="/order/:id" element={customerOnly(<OrderDetailPage />)} />
              <Route path="/wishlist" element={customerOnly(<WishlistPage />)} />
              
              <Route path="/track-order" element={customerOnly(<TrackOrderPage />)} />
              <Route path="/payments" element={customerOnly(<PaymentsPage />)} />
              <Route path="/seller" element={!isAuthenticated ? <LoginPage /> : isSeller ? <SellerDashboard /> : <Navigate to="/" replace />} />

              {/* Admin Routes */}
              <Route 
                path="/admin/*" 
                element={
                  isAuthenticated && user?.roles?.includes('ROLE_ADMIN') 
                    ? <AdminDashboard /> 
                    : <NotFoundPage />
                } 
              />
              
              {/* 404 Page */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>
        
        {/* Footer - Hide on admin pages */}
        {!isAdminPage && <Footer />}
        
        {/* Toast Notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#363636',
              color: '#fff',
              fontSize: '14px',
              borderRadius: '8px',
              padding: '12px 16px'
            },
            success: {
              iconTheme: {
                primary: '#4ade80',
                secondary: '#fff'
              },
              style: {
                background: '#f0fdf4',
                color: '#166534',
                border: '1px solid #bbf7d0'
              }
            },
            error: {
              iconTheme: {
                primary: '#f87171',
                secondary: '#fff'
              },
              style: {
                background: '#fef2f2',
                color: '#991b1b',
                border: '1px solid #fecaca'
              }
            }
          }}
        />
      </div>
    </ErrorBoundary>
  )
}

export default App