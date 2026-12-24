import React, { useCallback, useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { addToCart } from '../redux/slices/cartSlice'
import { addToWishlist, removeFromWishlist } from '../redux/slices/wishlistSlice'
import productService from '../services/productService'
import reviewService from '../services/reviewService'
import orderService from '../services/orderService'
import { errorMessage } from '../services/api'
import { FiShoppingBag, FiHeart, FiShare2, FiTruck, FiShield, FiRefreshCw, FiThumbsUp, FiZap, FiEdit2, FiTrash2, FiCheckCircle, FiMinus, FiPlus, FiChevronRight, FiSearch, FiMessageSquare } from 'react-icons/fi'
import Rating from '../components/Common/Rating'
import ProductRail from '../components/Home/ProductRail'
import ProductImage from '../components/ui/ProductImage'
import { Badge, Button, EmptyState, Price, RatingChip } from '../components/ui'
import { formatDateShort, formatDeliveryDay } from '../utils/formatters'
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
  const [deliveryDates, setDeliveryDates] = useState(null)

  useEffect(() => {
    orderService.getDeliveryEstimates().then(setDeliveryDates).catch(() => {}) // the page works without it
  }, [])

  const isWishlisted = wishlistItems.some((p) => p.id === Number(id))
  const myReview = reviews.find((r) => r.userId === user?.id)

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

  if (loading) {
    return (
      <div className="container grid gap-8 py-10 lg:grid-cols-2" role="status" aria-label="Loading product">
        <div className="skeleton aspect-square" />
        <div className="space-y-4"><div className="skeleton h-4 w-24" /><div className="skeleton h-10 w-4/5" /><div className="skeleton h-6 w-1/3" /><div className="skeleton h-12 w-1/2" /><div className="skeleton h-40" /></div>
      </div>
    )
  }
  if (notFound || !product) {
    return (
      <div className="container py-16">
        <EmptyState icon={<FiSearch />} title="Product not found" text="It may have been removed or is no longer sold."><Button to="/products">Browse products</Button></EmptyState>
      </div>
    )
  }

  const images = product.imageUrls?.length > 0 ? product.imageUrls : [product.imageUrl]
  const outOfStock = !product.available || product.stockQuantity < 1
  const lowStock = !outOfStock && product.stockQuantity < 5
  const maxQty = Math.max(1, Math.min(10, product.stockQuantity || 1))
  const specs = [
    ['Brand', product.brand], ['Category', product.categoryName], ['SKU', product.sku],
    ['Color', product.color], ['Size', product.size], ['Weight', product.weight ? `${product.weight} kg` : null],
    ['Warranty', product.warranty], ['Returns', product.isReturnable === false ? 'Not returnable' : `${product.returnDays || 7} days`]
  ].filter(([, v]) => v)
  const perks = [
    [<FiTruck key="i" />, 'Free delivery above ₹500'],
    product.warranty && [<FiShield key="i" />, product.warranty],
    product.isReturnable !== false && [<FiRefreshCw key="i" />, `${product.returnDays || 7}-day returns`]
  ].filter(Boolean)
  const shareButton = <Button variant="secondary" onClick={handleShare} aria-label="Share" className="w-12 px-0"><FiShare2 size={18} /></Button>

  return (
    <div className="container py-6 sm:py-8">
      <nav aria-label="Breadcrumb" className="mb-5 flex min-w-0 items-center gap-1.5 text-sm text-ink-500">
        <Link to="/" className="hover:text-brand-600">Home</Link><FiChevronRight size={14} className="shrink-0" aria-hidden="true" />
        {product.categoryId && (
          <><Link to={`/products?category=${product.categoryId}`} className="shrink-0 hover:text-brand-600">{product.categoryName}</Link><FiChevronRight size={14} className="shrink-0" aria-hidden="true" /></>
        )}
        <span className="truncate text-ink-800" aria-current="page">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2 lg:gap-12">
        <div className="flex flex-col gap-3 sm:gap-4">
          <div className="card aspect-square overflow-hidden">
            <ProductImage src={images[selectedImage]} name={product.name} category={product.categoryName} variant={selectedImage} />
          </div>
          {images.length > 1 && (
            <div className="no-scrollbar flex gap-3 overflow-x-auto p-1">
              {images.map((img, i) => (
                <button key={i} type="button" onClick={() => setSelectedImage(i)} aria-label={`Show image ${i + 1}`} aria-pressed={i === selectedImage}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl transition ${i === selectedImage ? 'ring-2 ring-brand-600 ring-offset-2' : 'opacity-70 hover:opacity-100'}`}>
                  <ProductImage src={img} name={product.name} category={product.categoryName} variant={i} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-36">
          <p className="text-sm font-semibold text-brand-600">{product.brand}</p>
          <h1 className="mt-1.5 text-2xl font-extrabold leading-tight sm:text-4xl">{product.name}</h1>
          <button type="button" onClick={() => { setActiveTab('reviews'); document.getElementById('product-info')?.scrollIntoView({ behavior: 'smooth' }) }} className="mt-3 inline-flex items-center gap-2 rounded-lg">
            <RatingChip value={product.averageRating} />
            <span className="text-sm text-ink-500 underline-offset-4 hover:underline">{product.totalReviews || 0} {product.totalReviews === 1 ? 'review' : 'reviews'}</span>
          </button>

          <div className="card mt-5 p-5 sm:p-6">
            <Price product={product} size="lg" />
            <Badge tone={outOfStock ? 'danger' : lowStock ? 'accent' : 'success'} className="mt-4">
              <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" /> {outOfStock ? 'Out of stock' : lowStock ? `Hurry, only ${product.stockQuantity} left` : 'In stock'}
            </Badge>

            {!outOfStock && deliveryDates?.STANDARD && (
              <div className="mt-4 flex items-start gap-3 text-sm">
                <FiTruck size={18} className="mt-0.5 shrink-0 text-brand-600" aria-hidden="true" />
                <div>
                  <p className="text-ink-800">Delivery by <strong className="font-bold text-ink-900">{formatDeliveryDay(deliveryDates.STANDARD)}</strong></p>
                  <p className="mt-0.5 text-ink-500">Need it sooner? Choose a faster option at checkout and get it by {formatDeliveryDay(deliveryDates.SAME_DAY)}.</p>
                </div>
              </div>
            )}

                <div className="mt-5 flex items-center gap-4">
                  <span className="text-sm font-medium text-ink-700">Quantity</span>
                  <div className="flex items-center rounded-xl border border-ink-200">
                    <button type="button" onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={outOfStock || quantity <= 1} className="icon-btn" aria-label="Decrease quantity"><FiMinus /></button>
                    <span className="w-8 text-center font-semibold text-ink-900" aria-live="polite">{quantity}</span>
                    <button type="button" onClick={() => setQuantity(Math.min(maxQty, quantity + 1))} disabled={outOfStock || quantity >= maxQty} className="icon-btn" aria-label="Increase quantity"><FiPlus /></button>
                  </div>
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <Button size="lg" variant="soft" onClick={() => handleAddToCart(false)} disabled={outOfStock} icon={<FiShoppingBag />}>Add to cart</Button>
                  <Button size="lg" onClick={() => handleAddToCart(true)} disabled={outOfStock} icon={<FiZap />}>Buy now</Button>
                </div>
                <div className="mt-3 flex gap-3">
                  <Button variant="secondary" onClick={handleWishlist} aria-pressed={isWishlisted} className="flex-1"
                    icon={<FiHeart size={18} className={isWishlisted ? 'fill-current text-red-600' : ''} />}>{isWishlisted ? 'Saved to wishlist' : 'Save to wishlist'}</Button>
                  {shareButton}
                </div>

            <ul className="mt-6 space-y-3 border-t border-ink-100 pt-5 text-sm text-ink-700">
              {perks.map(([icon, text]) => <li key={text} className="flex items-center gap-3"><span className="text-brand-600">{icon}</span>{text}</li>)}
            </ul>
          </div>
          {product.sellerName && <p className="mt-4 text-sm text-ink-500">Sold by <span className="font-semibold text-ink-800">{product.sellerName}</span></p>}
        </div>
      </div>

      <section id="product-info" className="card mt-10 scroll-mt-40 p-5 sm:p-8">
        <div role="tablist" aria-label="Product information" className="no-scrollbar mb-6 flex gap-6 overflow-x-auto border-b border-ink-100">
          {['description', 'specifications', 'reviews'].map((tab) => (
            <button key={tab} type="button" role="tab" aria-selected={activeTab === tab} onClick={() => setActiveTab(tab)}
              className={`-mb-px whitespace-nowrap border-b-2 pb-3 text-sm font-semibold capitalize transition sm:text-base ${activeTab === tab ? 'border-brand-600 text-brand-700' : 'border-transparent text-ink-500 hover:text-ink-800'}`}>
              {tab}{tab === 'reviews' ? ` (${product.totalReviews || 0})` : ''}
            </button>
          ))}
        </div>

        {activeTab === 'description' && <p className="max-w-3xl whitespace-pre-line leading-relaxed text-ink-600">{product.description || 'No description available.'}</p>}

        {activeTab === 'specifications' && (
          <dl className="grid gap-x-12 text-sm sm:grid-cols-2">
            {specs.map(([k, v]) => <div key={k} className="flex justify-between gap-6 border-b border-ink-100 py-3.5"><dt className="text-ink-500">{k}</dt><dd className="text-right font-medium text-ink-900">{v}</dd></div>)}
          </dl>
        )}

        {activeTab === 'reviews' && (
          <div>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              {reviews.length > 0 ? (
                <div className="flex items-center gap-4">
                  <span className="font-display text-5xl font-extrabold text-ink-900">{Number(avgRating || 0).toFixed(1)}</span>
                  <div><Rating rating={avgRating} showCount={false} /><p className="mt-1 text-sm text-ink-500">{product.totalReviews || 0} {product.totalReviews === 1 ? 'review' : 'reviews'}</p></div>
                </div>
              ) : <p className="flex items-center gap-3 text-ink-500"><FiMessageSquare size={20} /> No reviews yet. Be the first to review this product.</p>}
              {!myReview && !showReviewForm && (
                <Button variant="soft" onClick={() => { if (requireLogin('Please login to write a review')) setShowReviewForm(true) }} icon={<FiEdit2 />}>Write a review</Button>
              )}
            </div>

            {showReviewForm && (
              <form onSubmit={submitReview} className="mb-8 space-y-4 rounded-2xl bg-ink-50 p-5">
                <h3 className="font-bold">{editingReviewId ? 'Edit your review' : 'Rate this product'}</h3>
                <Rating rating={reviewForm.rating} interactive showCount={false} size="lg" onChange={(r) => setReviewForm({ ...reviewForm, rating: r })} />
                <input value={reviewForm.title} onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })} aria-label="Review title" placeholder="Title (optional)" maxLength={100} className="input" />
                <textarea value={reviewForm.comment} onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })} aria-label="Your review" placeholder="What did you like or dislike?" rows={4} maxLength={1000} className="input" />
                <div className="flex gap-3">
                  <Button type="submit" loading={submitting}>{submitting ? 'Saving...' : 'Submit'}</Button>
                  <Button variant="secondary" onClick={() => { setShowReviewForm(false); setEditingReviewId(null); setReviewForm(emptyReview) }}>Cancel</Button>
                </div>
              </form>
            )}

            <div className="divide-y divide-ink-100">
              {reviews.map((review) => (
                <article key={review.id} className="py-5 first:pt-0">
                  <div className="flex items-center gap-2.5"><RatingChip value={review.rating} /><h3 className="font-semibold">{review.title}</h3></div>
                  {review.comment && <p className="mt-2 leading-relaxed text-ink-600">{review.comment}</p>}
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-500">
                    <span className="font-medium text-ink-700">{review.userName}</span>
                    {review.isVerifiedPurchase && <span className="flex items-center gap-1 text-emerald-700"><FiCheckCircle /> Verified purchase</span>}
                    <span>{formatDateShort(review.createdAt)}</span>
                    {review.userId === user?.id ? (
                      <>
                        <button type="button" onClick={() => startEdit(review)} className="link flex items-center gap-1"><FiEdit2 /> Edit</button>
                        <button type="button" onClick={() => deleteReview(review.id)} className="flex items-center gap-1 font-medium text-red-700 hover:underline"><FiTrash2 /> Delete</button>
                      </>
                    ) : (
                      <button type="button" onClick={() => markHelpful(review.id)} disabled={helpfulDone[review.id]} className="flex items-center gap-1 font-medium hover:text-brand-600 disabled:text-brand-600">
                        <FiThumbsUp /> Helpful ({review.helpfulCount || 0})
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
            {reviewPage.number + 1 < reviewPage.totalPages && <Button variant="secondary" className="mt-4" onClick={() => loadReviews(reviewPage.number + 1)}>Load more reviews</Button>}
          </div>
        )}
      </section>

      <div className="mt-14"><ProductRail title="Similar products" products={related} viewAll={`/products?category=${product.categoryId}`} /></div>
    </div>
  )
}

export default ProductDetailPage
