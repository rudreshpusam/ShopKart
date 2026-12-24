import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { addToCart } from '../../redux/slices/cartSlice'
import { addToWishlist, removeFromWishlist } from '../../redux/slices/wishlistSlice'
import { FiHeart, FiPlus, FiShoppingBag } from 'react-icons/fi'
import toast from 'react-hot-toast'
import ProductImage from '../ui/ProductImage'
import { Badge, Price, RatingChip, Spinner } from '../ui'

const ProductCard = ({ product, viewMode = 'grid' }) => {
  const [isAdding, setIsAdding] = useState(false)
  const dispatch = useDispatch()
  const { isAuthenticated } = useSelector((state) => state.auth)
  const wishlistItems = useSelector((state) => state.wishlist.items)

  const {
    id,
    name,
    description,
    price,
    discountedPrice,
    discountPercent,
    imageUrl,
    imageUrls,
    brand,
    averageRating,
    totalReviews,
    categoryName,
    stockQuantity,
    available
  } = product || {}

  const isWishlisted = wishlistItems.some((p) => p.id === id)
  const image = imageUrl || imageUrls?.[0]
  const outOfStock = !available || stockQuantity < 1
  const saving = discountedPrice && Number(discountedPrice) < Number(price) ? discountPercent : 0

  const handleAddToCart = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart')
      return
    }

    if (outOfStock) {
      toast.error('Product is out of stock')
      return
    }

    setIsAdding(true)
    try {
      await dispatch(addToCart({ 
        productId: id, 
        quantity: 1 
      })).unwrap()
      toast.success('Added to cart!')
    } catch (error) {
      toast.error(typeof error === 'string' ? error : 'Failed to add to cart')
    } finally {
      setIsAdding(false)
    }
  }

  const handleWishlist = (e) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (!isAuthenticated) {
      toast.error('Please login to add to wishlist')
      return
    }
    
    const action = isWishlisted ? removeFromWishlist(id) : addToWishlist(id)
    dispatch(action).unwrap()
      .then(() => toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist'))
      .catch((err) => toast.error(typeof err === 'string' ? err : 'Wishlist update failed'))
  }

  const heart = (
    <button type="button" onClick={handleWishlist} aria-pressed={isWishlisted}
      aria-label={isWishlisted ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
      className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-card backdrop-blur transition hover:scale-105 ${isWishlisted ? 'text-red-600' : 'text-ink-600 hover:text-red-600'}`}>
      <FiHeart size={18} className={isWishlisted ? 'fill-current' : ''} />
    </button>
  )
  // The product link covers the whole card; the buttons sit above it
  const title = <Link to={`/product/${id}`} className="rounded-lg after:absolute after:inset-0 after:rounded-2xl after:content-['']">{name}</Link>
  const stockNote = outOfStock ? 'Out of stock' : stockQuantity < 5 ? `Only ${stockQuantity} left` : null

  if (viewMode === 'list') {
    return (
      <article className="card group relative flex gap-4 p-3 transition duration-300 hover:shadow-lift sm:gap-6 sm:p-4">
        <div className="h-28 w-28 shrink-0 overflow-hidden rounded-xl sm:h-44 sm:w-44">
          <ProductImage src={image} name={name} category={categoryName} className={outOfStock ? 'opacity-50 grayscale' : ''} />
        </div>
        <div className="flex min-w-0 flex-1 flex-col py-1">
          <p className="text-xs font-medium text-ink-500">{brand}</p>
          <h3 className="mt-0.5 line-clamp-2 text-base font-bold sm:text-lg">{title}</h3>
          <RatingChip value={averageRating} count={totalReviews} className="mt-2" />
          {description && <p className="mt-2 hidden text-sm text-ink-500 sm:line-clamp-2">{description}</p>}
          <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
            <div><Price product={product} />{stockNote && <p className="mt-1 text-xs font-semibold text-accent-700">{stockNote}</p>}</div>
            <div className="flex items-center gap-2">
                {heart}
                <button type="button" onClick={handleAddToCart} disabled={outOfStock || isAdding} className="btn btn-primary relative z-10">
                  {isAdding ? <Spinner /> : <FiShoppingBag />} <span className="hidden sm:inline">Add to cart</span><span className="sm:hidden">Add</span>
                </button>
            </div>
          </div>
        </div>
      </article>
    )
  }

  return (
    <article className="card group relative flex h-full flex-col p-2.5 transition duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-3">
      <div className="relative aspect-square overflow-hidden rounded-xl">
        <ProductImage src={image} name={name} category={categoryName}
          className={`transition duration-500 group-hover:scale-105 ${outOfStock ? 'opacity-50 grayscale' : ''}`} />
        {saving > 0 && <Badge tone="deal" className="absolute left-2 top-2">-{saving}%</Badge>}
        {stockNote && <Badge tone="overlay" className="absolute bottom-2 left-2">{stockNote}</Badge>}
      </div>
      <div className="absolute right-4 top-4 sm:right-5 sm:top-5">{heart}</div>

      <div className="flex flex-1 flex-col px-1 pb-1 pt-3.5 sm:px-1.5">
        <p className="truncate text-xs font-medium text-ink-500">{brand}</p>
        <h3 className="mb-2 mt-0.5 line-clamp-2 min-h-[2.6em] text-sm font-semibold leading-snug sm:text-[15px]">{title}</h3>
        <RatingChip value={averageRating} count={totalReviews} />
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <Price product={product} showPercent={false} />
            <button type="button" onClick={handleAddToCart} disabled={outOfStock || isAdding} aria-label={`Add ${name} to cart`} title="Add to cart"
              className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white transition hover:bg-brand-700 active:scale-95 disabled:bg-ink-200 disabled:text-ink-500">
              {isAdding ? <Spinner /> : <FiPlus size={20} />}
            </button>
        </div>
      </div>
    </article>
  )
}

export default ProductCard
