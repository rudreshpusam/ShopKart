// API Configuration
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'
export const API_TIMEOUT = 10000

// App Info
export const APP_NAME = 'Flipkart Clone'
export const APP_VERSION = '1.0.0'
export const APP_DESCRIPTION = 'Online Shopping - Best Deals on Electronics, Fashion & More'

// Currency
export const CURRENCY = '₹'
export const CURRENCY_SYMBOL = '₹'
export const LOCALE = 'en-IN'

// Shipping
export const FREE_SHIPPING_THRESHOLD = 500
export const STANDARD_SHIPPING_CHARGE = 40
export const EXPRESS_SHIPPING_CHARGE = 100
export const TAX_RATE = 0.18 // 18% GST

// Pagination
export const DEFAULT_PAGE_SIZE = 20
export const DEFAULT_PAGE = 0
export const MAX_PAGE_SIZE = 50

// Product
export const MAX_QUANTITY_PER_ITEM = 10
export const MIN_STOCK_THRESHOLD = 5
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
export const MAX_IMAGE_SIZE = 10 * 1024 * 1024 // 10MB

// Order Status
export const ORDER_STATUS = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  PROCESSING: 'PROCESSING',
  SHIPPED: 'SHIPPED',
  OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
  RETURNED: 'RETURNED',
  REFUNDED: 'REFUNDED',
  FAILED: 'FAILED'
}

export const ORDER_STATUS_COLORS = {
  PENDING: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Pending' },
  CONFIRMED: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Confirmed' },
  PROCESSING: { bg: 'bg-purple-100', text: 'text-purple-800', label: 'Processing' },
  SHIPPED: { bg: 'bg-indigo-100', text: 'text-indigo-800', label: 'Shipped' },
  OUT_FOR_DELIVERY: { bg: 'bg-teal-100', text: 'text-teal-800', label: 'Out for Delivery' },
  DELIVERED: { bg: 'bg-green-100', text: 'text-green-800', label: 'Delivered' },
  CANCELLED: { bg: 'bg-red-100', text: 'text-red-800', label: 'Cancelled' },
  RETURNED: { bg: 'bg-orange-100', text: 'text-orange-800', label: 'Returned' },
  REFUNDED: { bg: 'bg-cyan-100', text: 'text-cyan-800', label: 'Refunded' },
  FAILED: { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Failed' }
}

// Payment Methods
export const PAYMENT_METHODS = {
  CREDIT_CARD: 'Credit Card',
  DEBIT_CARD: 'Debit Card',
  NET_BANKING: 'Net Banking',
  UPI: 'UPI',
  CASH_ON_DELIVERY: 'Cash on Delivery',
  WALLET: 'Wallet',
  EMI: 'EMI'
}

// Payment Status
export const PAYMENT_STATUS = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
  REFUNDED: 'REFUNDED',
  PARTIALLY_REFUNDED: 'PARTIALLY_REFUNDED',
  CANCELLED: 'CANCELLED'
}

// User Roles
export const ROLES = {
  CUSTOMER: 'ROLE_CUSTOMER',
  SELLER: 'ROLE_SELLER',
  ADMIN: 'ROLE_ADMIN'
}

// Routes
export const ROUTES = {
  HOME: '/',
  PRODUCTS: '/products',
  PRODUCT_DETAIL: '/product/:id',
  CART: '/cart',
  CHECKOUT: '/checkout',
  LOGIN: '/login',
  REGISTER: '/register',
  PROFILE: '/profile',
  ORDERS: '/orders',
  ORDER_DETAIL: '/order/:id',
  WISHLIST: '/wishlist',
  ADMIN: '/admin',
  NOT_FOUND: '*'
}

// Local Storage Keys
export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER: 'user',
  CART: 'cart',
  WISHLIST: 'wishlist',
  RECENT_SEARCHES: 'recentSearches',
  THEME: 'theme'
}

// Messages
export const MESSAGES = {
  LOGIN_REQUIRED: 'Please login to continue',
  ADDED_TO_CART: 'Added to cart successfully!',
  REMOVED_FROM_CART: 'Removed from cart',
  ORDER_PLACED: 'Order placed successfully!',
  PROFILE_UPDATED: 'Profile updated successfully',
  PASSWORD_CHANGED: 'Password changed successfully',
  SOMETHING_WRONG: 'Something went wrong. Please try again.',
  NETWORK_ERROR: 'Network error. Please check your connection.',
  SESSION_EXPIRED: 'Session expired. Please login again.'
}

// Categories with icons
export const CATEGORIES = [
  { id: 1, name: 'Electronics', icon: '📱', slug: 'electronics' },
  { id: 2, name: 'Fashion', icon: '👗', slug: 'fashion' },
  { id: 3, name: 'Home & Furniture', icon: '🏠', slug: 'home-furniture' },
  { id: 4, name: 'Beauty & Personal Care', icon: '💄', slug: 'beauty' },
  { id: 5, name: 'Sports & Fitness', icon: '⚽', slug: 'sports' },
  { id: 6, name: 'Books & Stationery', icon: '📚', slug: 'books' },
  { id: 7, name: 'Toys & Games', icon: '🎮', slug: 'toys' },
  { id: 8, name: 'Groceries', icon: '🛒', slug: 'groceries' }
]

// Sort Options
export const SORT_OPTIONS = [
  { value: 'popularity', label: 'Popularity' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'newest', label: 'Newest First' },
  { value: 'discount', label: 'Best Discount' }
]

// Banner Data
export const BANNERS = [
  {
    id: 1,
    title: 'Big Billion Days',
    subtitle: 'Up to 70% off',
    image: '/images/banner1.jpg',
    link: '/products?deals=true',
    color: 'from-blue-600 to-purple-600'
  },
  {
    id: 2,
    title: 'New Arrivals',
    subtitle: 'Latest Collection',
    image: '/images/banner2.jpg',
    link: '/products?sort=newest',
    color: 'from-green-600 to-teal-600'
  },
  {
    id: 3,
    title: 'Electronics Sale',
    subtitle: 'Starting from ₹299',
    image: '/images/banner3.jpg',
    link: '/products?category=1',
    color: 'from-orange-600 to-red-600'
  }
]

// Features
export const FEATURES = [
  { icon: '🚚', title: 'Free Shipping', description: 'On orders above ₹500' },
  { icon: '🔒', title: 'Secure Payment', description: '100% secure transactions' },
  { icon: '↩️', title: 'Easy Returns', description: '30-day return policy' },
  { icon: '💬', title: '24/7 Support', description: 'Round the clock assistance' }
]