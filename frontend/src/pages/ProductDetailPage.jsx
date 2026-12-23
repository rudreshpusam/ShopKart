import React, { useCallback, useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { addToCart } from '../redux/slices/cartSlice'
import { addToWishlist, removeFromWishlist } from '../redux/slices/wishlistSlice'
import productService from '../services/productService'
import reviewService from '../services/reviewService'
import { errorMessage } from '../services/api'
import { FiShoppingCart, FiHeart, FiShare2, FiTruck, FiShield, FiRefreshCw, FiThumbsUp, FiZap, FiEdit2, FiTrash2, FiCheckCircle } from 'react-icons/fi'
import Rating from '../components/Common/Rating'
import Loader from '../components/Common/Loader'
import ProductCard from '../components/ProductCard/ProductCard'
import { formatCurrency, formatDateShort } from '../utils/formatters'
import toast from 'react-hot-toast'

const emptyReview = { rating: 0, title: '', comment: '' }

const ProductDetailPage = () => {
  const { id } = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { isAuthenticated, user } = useSelector((state) => state.auth)
  const wishlistItems = useSelector((state) => state.wishlist.items)
  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [reviews, setReviews] = useState([])
  const [reviewPage, setReviewPage] = useState({ number: 0, totalPages: 1 })
  const [avgRating, setAvgRating] = useState(0)
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [activeTab, setActiveTab] = useState('description')
  const [reviewForm, setReviewForm] = useState(emptyReview)
  const [editingReviewId, setEditingReviewId] = useState(null)
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [helpfulDone, setHelpfulDone] = useState({})

  const isWishlisted = wishlistItems.some((p) => p.id === Number(id))
  const myReview = reviews.find((r) => r.userId === user?.id)
  const isAdmin = !!user?.roles?.includes('ROLE_ADMIN') // admins manage the store and don't shop or review

  const loadReviews = useCallback(async (page = 0) => {
    const [data, rating] = await Promise.all([
      reviewService.getProductReviews(id, page, 5),
      reviewService.getProductAverageRating(id)
    ])
    setReviews((prev) => (page === 0 ? data?.content || [] : [...prev, ...(data?.content || [])]))
    setReviewPage({ number: data?.number || 0, totalPages: data?.totalPages || 1 })
    setAvgRating(rating || 0)
  }, [id])

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setNotFound(false)
      setSelectedImage(0)
      setQuantity(1)
      try {
        const productData = await productService.getProductById(id)
        setProduct(productData)
        loadReviews(0).catch(() => {})
        if (productData.categoryId) {
          productService.getProductsByCategory(productData.categoryId)
            .then((list) => setRelated((list || []).filter((p) => p.id !== productData.id).slice(0, 4)))
            .catch(() => setRelated([]))
        }
      } catch (error) {
        setNotFound(true)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id, loadReviews])

  const requireLogin = (message) => {
    if (!isAuthenticated) {
      toast.error(message)
      navigate('/login', { state: { from: `/product/${id}` } })
      return false
    }
    return true
  }

  const handleAddToCart = async (buyNow = false) => {
    if (!requireLogin('Please login to add items to cart')) return
    try {
      await dispatch(addToCart({ productId: product.id, quantity })).unwrap()
      if (buyNow) navigate('/checkout')
      else toast.success('Added to cart!')
    } catch (error) {
      toast.error(typeof error === 'string' ? error : 'Failed to add to cart')
    }
  }

  const handleWishlist = async () => {
    if (!requireLogin('Please login to use the wishlist')) return
    try {
      await dispatch(isWishlisted ? removeFromWishlist(product.id) : addToWishlist(product.id)).unwrap()
      toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist')
    } catch (error) {
      toast.error(typeof error === 'string' ? error : 'Wishlist update failed')
    }
  }

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      toast.success('Link copied to clipboard')
    } catch {
      toast.error('Could not copy the link')
    }
  }

  const startEdit = (review) => {
    setEditingReviewId(review.id)
    setReviewForm({ rating: review.rating, title: review.title || '', comment: review.comment || '' })
    setShowReviewForm(true)
  }

  const submitReview = async (e) => {
    e.preventDefault()
    if (!requireLogin('Please login to write a review')) return
    if (!reviewForm.rating) {
      toast.error('Please select a star rating')
      return
    }
    setSubmitting(true)
    try {
      const payload = { productId: Number(id), ...reviewForm }
      if (editingReviewId) await reviewService.updateReview(editingReviewId, payload)
      else await reviewService.createReview(payload)
      toast.success(editingReviewId ? 'Review updated' : 'Thanks for your review!')
      setReviewForm(emptyReview)
      setEditingReviewId(null)
      setShowReviewForm(false)
      const fresh = await productService.getProductById(id)
      setProduct(fresh)
      await loadReviews(0)
    } catch (error) {
      toast.error(errorMessage(error, 'Could not save review'))
    } finally {
      setSubmitting(false)
    }
  }

  const deleteReview = async (reviewId) => {
    if (!window.confirm('Delete your review?')) return
    try {
      await reviewService.deleteReview(reviewId)
      toast.success('Review deleted')
      setProduct(await productService.getProductById(id))
      await loadReviews(0)
    } catch (error) {
      toast.error(errorMessage(error, 'Could not delete review'))
    }
  }

  const markHelpful = async (reviewId) => {
    if (!requireLogin('Please login to vote')) return
    try {
      await reviewService.markHelpful(reviewId)
      setHelpfulDone((h) => ({ ...h, [reviewId]: true }))
      setReviews((list) => list.map((r) => (r.id === reviewId ? { ...r, helpfulCount: (r.helpfulCount || 0) + 1 } : r)))
    } catch (error) {
      toast.error(errorMessage(error, 'Could not record your vote'))
    }
  }

  if (loading) return <div className="container mx-auto px-4 py-8"><Loader /></div>
  if (notFound || !product) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold mb-4">Product not found</h2>
        <Link to="/products" className="text-blue-600 underline">Browse products</Link>
      </div>
    )
  }

  const images = product.imageUrls?.length > 0 ? product.imageUrls : [product.imageUrl || 'https://placehold.co/400x400?text=No+Image']
  const outOfStock = !product.available || product.stockQuantity < 1
  const maxQty = Math.max(1, Math.min(10, product.stockQuantity || 1))
  const price = product.discountedPrice || product.price

  return (
    <div className="container mx-auto px-4 py-8">
      <nav className="text-sm text-gray-500 mb-4">
        <Link to="/" className="hover:text-blue-600">Home</Link> /{' '}
        {product.categoryId && (
          <><Link to={`/products?category=${product.categoryId}`} className="hover:text-blue-600">{product.categoryName}</Link> / </>
        )}
        <span className="text-gray-700">{product.name}</span>
      </nav>

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <div className="h-96 flex items-center justify-center mb-4 bg-gray-50 rounded-lg">
              <img src={images[selectedImage]} alt={product.name} className="max-h-full object-contain" />
            </div>
            {images.length > 1 && (
              <div className="flex space-x-2">
                {images.map((img, i) => (
                  <button key={i} onClick={() => setSelectedImage(i)}
                    className={`w-16 h-16 border-2 rounded ${i === selectedImage ? 'border-blue-500' : 'border-gray-200'}`}>
                    <img src={img} alt="" className="w-full h-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
            <p className="text-gray-500 mb-4">{product.brand}</p>

            <div className="flex items-center gap-2">
              <span className="bg-green-600 text-white text-sm px-2 py-0.5 rounded">{(product.averageRating || 0).toFixed(1)} ★</span>
              <span className="text-gray-500 text-sm">{product.totalReviews || 0} reviews</span>
            </div>

            <div className="my-6">
              <span className="text-4xl font-bold text-gray-800">{formatCurrency(price)}</span>
              {product.discountedPrice && Number(product.discountedPrice) < Number(product.price) && (
                <>
                  <span className="text-xl text-gray-500 line-through ml-3">{formatCurrency(product.price)}</span>
                  <span className="text-green-600 font-semibold ml-3">{product.discountPercent}% off</span>
                </>
              )}
            </div>

            <p className={`mb-4 font-medium ${outOfStock ? 'text-red-600' : product.stockQuantity < 5 ? 'text-orange-600' : 'text-green-600'}`}>
              {outOfStock ? 'Out of stock' : product.stockQuantity < 5 ? `Hurry, only ${product.stockQuantity} left!` : 'In stock'}
            </p>

            {isAdmin ? (
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <span className="text-sm text-gray-500 bg-gray-50 border rounded-lg px-4 py-3">
                You're signed in as an admin. Shopping is turned off for admin accounts.
              </span>
              <Link to="/admin/products" className="bg-blue-600 text-white px-4 py-3 rounded-lg font-semibold hover:bg-blue-700">Manage products</Link>
              <button onClick={handleShare} className="p-3 border rounded-lg hover:bg-gray-50" aria-label="Share">
                <FiShare2 size={20} />
              </button>
            </div>
            ) : (
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <div className="flex items-center border rounded">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-4 py-2 hover:bg-gray-100" disabled={outOfStock}>-</button>
                <span className="px-6 py-2 font-semibold">{quantity}</span>
                <button onClick={() => setQuantity(Math.min(maxQty, quantity + 1))} className="px-4 py-2 hover:bg-gray-100" disabled={outOfStock}>+</button>
              </div>
              <button onClick={() => handleAddToCart(false)} disabled={outOfStock}
                className="flex-1 min-w-[150px] bg-yellow-500 text-white py-3 rounded-lg font-semibold hover:bg-yellow-600 flex items-center justify-center space-x-2 disabled:opacity-50">
                <FiShoppingCart /><span>Add to Cart</span>
              </button>
              <button onClick={() => handleAddToCart(true)} disabled={outOfStock}
                className="flex-1 min-w-[150px] bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600 flex items-center justify-center space-x-2 disabled:opacity-50">
                <FiZap /><span>Buy Now</span>
              </button>
              <button onClick={handleWishlist} className={`p-3 border rounded-lg hover:bg-gray-50 ${isWishlisted ? 'text-red-500 border-red-300' : ''}`}
                aria-label="Toggle wishlist">
                <FiHeart size={20} className={isWishlisted ? 'fill-current' : ''} />
              </button>
              <button onClick={handleShare} className="p-3 border rounded-lg hover:bg-gray-50" aria-label="Share">
                <FiShare2 size={20} />
              </button>
            </div>
            )}

            <div className="flex flex-wrap items-center gap-6 text-sm text-gray-600 mb-6">
              <div className="flex items-center"><FiTruck className="mr-1" /> Free delivery above ₹500</div>
              {product.warranty && <div className="flex items-center"><FiShield className="mr-1" /> {product.warranty}</div>}
              {product.isReturnable !== false && (
                <div className="flex items-center"><FiRefreshCw className="mr-1" /> {product.returnDays || 7}-day returns</div>
              )}
            </div>
            {product.sellerName && <p className="text-sm text-gray-500">Sold by <span className="font-medium text-gray-700">{product.sellerName}</span></p>}
          </div>
        </div>

        <div className="mt-8 border-t pt-6">
          <div className="flex space-x-6 mb-4">
            {['description', 'specifications', 'reviews'].map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`pb-2 font-semibold capitalize ${activeTab === tab ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}>
                {tab}{tab === 'reviews' ? ` (${product.totalReviews || 0})` : ''}
              </button>
            ))}
          </div>

          {activeTab === 'description' && <p className="text-gray-600 whitespace-pre-line">{product.description || 'No description available.'}</p>}

          {activeTab === 'specifications' && (
            <table className="text-sm">
              <tbody>
                {[
                  ['Brand', product.brand], ['Category', product.categoryName], ['SKU', product.sku],
                  ['Color', product.color], ['Size', product.size], ['Weight', product.weight ? `${product.weight} kg` : null],
                  ['Warranty', product.warranty], ['Returns', product.isReturnable === false ? 'Not returnable' : `${product.returnDays || 7} days`]
                ].filter(([, v]) => v).map(([k, v]) => (
                  <tr key={k}><td className="pr-8 py-1 text-gray-500">{k}</td><td className="py-1">{v}</td></tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'reviews' && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <span className="text-4xl font-bold">{Number(avgRating || 0).toFixed(1)}</span>
                  <div>
                    <Rating rating={avgRating} showCount={false} />
                    <p className="text-sm text-gray-500">{product.totalReviews || 0} ratings</p>
                  </div>
                </div>
                {!isAdmin && !myReview && !showReviewForm && (
                  <button onClick={() => { if (requireLogin('Please login to write a review')) setShowReviewForm(true) }}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                    Write a review
                  </button>
                )}
              </div>

              {showReviewForm && (
                <form onSubmit={submitReview} className="bg-gray-50 rounded-lg p-4 mb-6 space-y-3">
                  <h3 className="font-semibold">{editingReviewId ? 'Edit your review' : 'Rate this product'}</h3>
                  <Rating rating={reviewForm.rating} interactive showCount={false} size="lg"
                    onChange={(r) => setReviewForm({ ...reviewForm, rating: r })} />
                  <input value={reviewForm.title} onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                    placeholder="Title (optional)" maxLength={100} className="w-full px-3 py-2 border rounded" />
                  <textarea value={reviewForm.comment} onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    placeholder="What did you like or dislike?" rows={4} maxLength={1000} className="w-full px-3 py-2 border rounded" />
                  <div className="flex gap-2">
                    <button type="submit" disabled={submitting} className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50">
                      {submitting ? 'Saving...' : 'Submit'}
                    </button>
                    <button type="button" onClick={() => { setShowReviewForm(false); setEditingReviewId(null); setReviewForm(emptyReview) }}
                      className="px-4 py-2 border rounded">Cancel</button>
                  </div>
                </form>
              )}

              <div className="space-y-4">
                {reviews.length === 0 ? <p className="text-gray-500">No reviews yet. Be the first to review this product.</p> : reviews.map((review) => (
                  <div key={review.id} className="border-b pb-4">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="bg-green-600 text-white text-xs px-2 py-0.5 rounded">{review.rating} ★</span>
                      <h4 className="font-medium">{review.title}</h4>
                    </div>
                    {review.comment && <p className="text-gray-600 mb-2">{review.comment}</p>}
                    <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                      <span>{review.userName}</span>
                      {review.isVerifiedPurchase && <span className="flex items-center text-green-700"><FiCheckCircle className="mr-1" /> Certified Buyer</span>}
                      <span>{formatDateShort(review.createdAt)}</span>
                      {review.userId === user?.id ? (
                        <>
                          <button onClick={() => startEdit(review)} className="flex items-center text-blue-600"><FiEdit2 className="mr-1" /> Edit</button>
                          <button onClick={() => deleteReview(review.id)} className="flex items-center text-red-600"><FiTrash2 className="mr-1" /> Delete</button>
                        </>
                      ) : !isAdmin && (
                        <button onClick={() => markHelpful(review.id)} disabled={helpfulDone[review.id]}
                          className="flex items-center hover:text-blue-600 disabled:text-blue-600">
                          <FiThumbsUp className="mr-1" /> Helpful ({review.helpfulCount || 0})
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {reviewPage.number + 1 < reviewPage.totalPages && (
                  <button onClick={() => loadReviews(reviewPage.number + 1)} className="text-blue-600 font-medium">Load more reviews</button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Similar products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  )
}

export default ProductDetailPage
