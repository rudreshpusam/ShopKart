import React from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { FiShoppingBag } from 'react-icons/fi'
import { Button, EmptyState } from '../ui'

const EmptyCart = () => {
  const { categories } = useSelector((state) => state.categories)
  const popular = (categories || []).filter((c) => !c.parentId).slice(0, 4)
  return (
    <EmptyState icon={<FiShoppingBag />} title="Your cart is empty" text="Looks like you haven't added anything yet. Browse the store and find something you love.">
      <Button to="/products">Start shopping</Button>
      <Button to="/wishlist" variant="secondary">View wishlist</Button>
      {popular.length > 0 && (
        <div className="mt-6 w-full">
          <p className="mb-3 text-sm font-semibold text-ink-700">Popular categories</p>
          <div className="flex flex-wrap justify-center gap-2">
            {popular.map((c) => <Link key={c.id} to={`/products?category=${c.id}`} className="chip">{c.name}</Link>)}
          </div>
        </div>
      )}
    </EmptyState>
  )
}

export default EmptyCart
