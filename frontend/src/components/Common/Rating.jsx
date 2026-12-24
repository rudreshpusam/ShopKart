import React from 'react'
import { FiStar } from 'react-icons/fi'

const STAR_SIZE = { sm: 14, md: 18, lg: 28, xl: 32 }

const Rating = ({ rating = 0, totalReviews = 0, size = 'md', showCount = true, interactive = false, onChange = null }) => {
  const stars = [1, 2, 3, 4, 5].map((star) => {
    const icon = (
      <FiStar size={STAR_SIZE[size]} aria-hidden="true"
        className={star - 0.5 <= rating ? `fill-current text-amber-400 ${star <= rating ? '' : 'opacity-50'}` : 'text-ink-300'} />
    )
    return interactive
      ? <button key={star} type="button" aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`} aria-pressed={star === rating}
          onClick={() => onChange?.(star)} className="rounded-md p-1 transition hover:scale-110">{icon}</button>
      : <span key={star}>{icon}</span>
  })
  return (
    <div className="flex items-center gap-2">
      <div className="flex" {...(interactive ? {} : { role: 'img', 'aria-label': `${rating} out of 5 stars` })}>{stars}</div>
      {showCount && totalReviews > 0 && (
        <span className="text-sm text-ink-500">({totalReviews.toLocaleString()} {totalReviews === 1 ? 'review' : 'reviews'})</span>
      )}
    </div>
  )
}

export default Rating
