import React, { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, useLocation } from 'react-router-dom'
import { FiShoppingBag, FiX } from 'react-icons/fi'
import ProductImage from '../ui/ProductImage'
import { Button } from '../ui'
import { formatCurrency } from '../../utils/formatters'
import { accountType } from '../../utils/roles'

const HIDDEN_ON = ['/cart', '/checkout', '/login', '/register']
const MAX_THUMBS = 3

/** Floating cart summary for customers: a card in the corner on desktop, a slim bar on phones. */
const MiniCart = () => {
  const { pathname } = useLocation()
  const { isAuthenticated, user } = useSelector((state) => state.auth)
  const { items, totalItems, totalAmount, finalAmount } = useSelector((state) => state.cart)
  const [collapsed, setCollapsed] = useState(false)
  const previousCount = useRef(totalItems)

  // Adding something brings a closed card back
  useEffect(() => {
    if (totalItems > previousCount.current) setCollapsed(false)
    previousCount.current = totalItems
  }, [totalItems])

  const isCustomer = isAuthenticated && accountType(user) === 'CUSTOMER'
  if (!isCustomer || items.length === 0 || HIDDEN_ON.includes(pathname) || pathname.startsWith('/pay/')) return null

  const countText = `${totalItems} ${totalItems === 1 ? 'item' : 'items'}`
  // The cart API lists the newest item last
  const thumbs = items.slice(-MAX_THUMBS).reverse()

  return (
    <>
      {/* Room below the footer, so the block never hides the end of a page */}
      <div className="h-24 bg-ink-900" aria-hidden="true" />
      {collapsed ? (
        <button type="button" onClick={() => setCollapsed(false)} aria-label={`Show cart, ${countText}`}
          className="fixed bottom-4 right-4 z-30 flex h-14 w-14 animate-fade-up items-center justify-center rounded-full bg-brand-600 text-white shadow-pop transition hover:bg-brand-700 sm:bottom-6 sm:right-6">
          <FiShoppingBag size={22} aria-hidden="true" />
          <span className="absolute -right-1 -top-1 flex h-6 min-w-[1.5rem] items-center justify-center rounded-full bg-ink-900 px-1.5 text-xs font-bold">{totalItems}</span>
        </button>
      ) : (
        <aside aria-label="Your cart"
          className="fixed inset-x-3 bottom-3 z-30 flex animate-fade-up items-center gap-3 rounded-2xl border border-ink-100 bg-white p-2.5 shadow-pop sm:inset-x-auto sm:bottom-6 sm:right-6 sm:p-3">
          <Link to="/cart" className="flex shrink-0 -space-x-5" tabIndex={-1} aria-hidden="true">
            {thumbs.map((item, i) => (
              <span key={item.id} style={{ zIndex: MAX_THUMBS - i }} className={`relative h-11 w-11 overflow-hidden rounded-xl border-2 border-white ${i > 0 ? 'hidden sm:block' : ''}`}>
                <ProductImage src={item.productImage} name={item.productName} />
              </span>
            ))}
          </Link>
          <div key={totalItems} className="min-w-0 flex-1 animate-pop pr-1" aria-live="polite">
            <p className="text-xs text-ink-500">{countText} in cart</p>
            <p className="font-bold text-ink-900">{formatCurrency(finalAmount || totalAmount)}</p>
          </div>
          <Button to="/cart" className="shrink-0">View cart</Button>
          <button type="button" onClick={() => setCollapsed(true)} className="icon-btn -ml-1 shrink-0" aria-label="Hide cart summary"><FiX size={18} /></button>
        </aside>
      )}
    </>
  )
}

export default MiniCart
