import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { fetchWishlist, removeFromWishlist, moveWishlistItemToCart, clearWishlist } from '../redux/slices/wishlistSlice'
import { FiHeart, FiShoppingBag, FiTrash2 } from 'react-icons/fi'
import ProductImage from '../components/ui/ProductImage'
import { Button, EmptyState, PageHeader, Price, ProductGridSkeleton } from '../components/ui'
import toast from 'react-hot-toast'

const WishlistPage = () => {
  const dispatch = useDispatch()
  const { items, loading } = useSelector((state) => state.wishlist)

  useEffect(() => {
    dispatch(fetchWishlist())
  }, [dispatch])

  const run = async (action, success) => {
    try {
      await dispatch(action).unwrap()
      toast.success(success)
    } catch (error) {
      toast.error(typeof error === 'string' ? error : 'Something went wrong')
    }
  }

  if (loading && (!items || items.length === 0)) return <div className="container py-10"><ProductGridSkeleton count={4} /></div>

  return (
    <div className="container py-8 sm:py-10">
      <PageHeader title="My wishlist" count={`${items?.length || 0} ${items?.length === 1 ? 'item' : 'items'}`}
        actions={items?.length > 0 && (
          <Button variant="dangerSoft" size="sm" onClick={() => window.confirm('Remove everything from your wishlist?') && run(clearWishlist(), 'Wishlist cleared')}>Clear wishlist</Button>
        )} />

      {!items || items.length === 0 ? (
        <EmptyState icon={<FiHeart />} title="Your wishlist is empty" text="Tap the heart on any product to save it here."><Button to="/products">Browse products</Button></EmptyState>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {items.map((product) => {
            const outOfStock = !product.available || product.stockQuantity < 1
            return (
              <article key={product.id} className="card group relative flex flex-col p-2.5 transition duration-300 hover:shadow-lift sm:p-3">
                <div className="aspect-square overflow-hidden rounded-xl">
                  <ProductImage src={product.imageUrl || product.imageUrls?.[0]} name={product.name} category={product.categoryName}
                    className={`transition duration-500 group-hover:scale-105 ${outOfStock ? 'opacity-50 grayscale' : ''}`} />
                </div>
                <button type="button" onClick={() => run(removeFromWishlist(product.id), 'Removed from wishlist')} aria-label={`Remove ${product.name}`}
                  className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink-600 shadow-card transition hover:text-red-600"><FiTrash2 /></button>
                <div className="flex flex-1 flex-col px-1 pb-1 pt-3.5">
                  <p className="text-xs font-medium text-ink-500">{product.brand}</p>
                  <h2 className="mb-2 mt-0.5 line-clamp-2 text-sm font-semibold"><Link to={`/product/${product.id}`} className="after:absolute after:inset-0 after:rounded-2xl after:content-['']">{product.name}</Link></h2>
                  <Price product={product} showPercent={false} />
                  {outOfStock && <p className="mt-1 text-xs font-semibold text-red-700">Out of stock</p>}
                  <div className="mt-auto pt-3">
                    <Button variant="soft" className="relative z-10 w-full !px-2" disabled={outOfStock} onClick={() => run(moveWishlistItemToCart(product.id), 'Moved to cart')} icon={<FiShoppingBag className="hidden sm:block" />}>Move to cart</Button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default WishlistPage
