import React from 'react'
import { ProductArt } from './ProductImage'

// Tint behind each category's illustration; categories added by an admin get the neutral one
const TINTS = [
  [/electronic|mobile|laptop|audio/, 'bg-sky-100'],
  [/fashion/, 'bg-rose-100'],
  [/home|furniture/, 'bg-amber-100'],
  [/beauty|personal/, 'bg-fuchsia-100'],
  [/sport|fitness/, 'bg-emerald-100'],
  [/book/, 'bg-brand-100']
]

const CategoryIcon = ({ name = '', className = 'h-16 w-16 rounded-2xl' }) => (
  <span aria-hidden="true" className={`flex shrink-0 items-center justify-center overflow-hidden ${TINTS.find(([re]) => re.test(name.toLowerCase()))?.[1] || 'bg-ink-100'} ${className}`}>
    <ProductArt plain name={name} className="h-full w-full" />
  </span>
)

export default CategoryIcon
