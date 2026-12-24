import React, { useRef } from 'react'
import { Link } from 'react-router-dom'
import { FiArrowRight, FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import ProductCard from '../ProductCard/ProductCard'

/** One horizontal, swipeable row of products. */
const ProductRail = ({ title, subtitle, products, viewAll }) => {
  const track = useRef(null)
  if (!products?.length) return null
  const scroll = (dir) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: 'smooth' })
  const arrow = 'icon-btn hidden border border-ink-200 bg-white lg:inline-flex'

  return (
    <section>
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold sm:text-2xl">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-ink-500">{subtitle}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {viewAll && <Link to={viewAll} className="btn btn-soft btn-sm">View all <FiArrowRight /></Link>}
          {products.length > 4 && (
            <>
              <button type="button" onClick={() => scroll(-1)} className={arrow} aria-label={`Scroll ${title} left`}><FiChevronLeft size={18} /></button>
              <button type="button" onClick={() => scroll(1)} className={arrow} aria-label={`Scroll ${title} right`}><FiChevronRight size={18} /></button>
            </>
          )}
        </div>
      </div>
      <div ref={track} className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-6 pt-1 sm:-mx-6 sm:scroll-px-6 sm:gap-5 sm:px-6 lg:mx-0 lg:scroll-px-0 lg:px-0">
        {products.map((p) => (
          <div key={p.id} className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[calc((100%-3.75rem)/4)]"><ProductCard product={p} /></div>
        ))}
      </div>
    </section>
  )
}

export default ProductRail
