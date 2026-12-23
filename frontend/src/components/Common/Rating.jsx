import React from 'react'
import { FiStar } from 'react-icons/fi'

const Rating = ({ 
  rating = 0, 
  totalReviews = 0, 
  size = 'md',
  showCount = true,
  interactive = false,
  onChange = null
}) => {
  const stars = [1, 2, 3, 4, 5]
  
  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-lg',
    lg: 'text-2xl',
    xl: 'text-3xl'
  }

  const starSize = {
    sm: 14,
    md: 18,
    lg: 24,
    xl: 32
  }

  return (
    <div className="flex items-center space-x-1">
      <div className="flex">
        {stars.map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => interactive && onChange && onChange(star)}
            className={`${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'} 
              transition-transform ${sizeClasses[size]}`}
            disabled={!interactive}
          >
            <FiStar
              size={starSize[size]}
              className={`${
                star <= rating
                  ? 'text-yellow-400 fill-current'
                  : star - 0.5 <= rating
                  ? 'text-yellow-400 fill-current opacity-50'
                  : 'text-gray-300'
              }`}
            />
          </button>
        ))}
      </div>
      
      {showCount && totalReviews > 0 && (
        <span className="text-gray-500 text-sm ml-2">
          ({totalReviews.toLocaleString()} {totalReviews === 1 ? 'review' : 'reviews'})
        </span>
      )}
    </div>
  )
}

export default Rating