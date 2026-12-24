import React from 'react'

const Logo = ({ light = false, suffix }) => (
  <span className="inline-flex items-center gap-2.5">
    <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#5533e0" />
      <path d="M11 15h18l1.6 14.2a2.5 2.5 0 0 1-2.5 2.8H11.9a2.5 2.5 0 0 1-2.5-2.8z" fill="#fff" />
      <path d="M15 18v-4a5 5 0 0 1 10 0v4" fill="none" stroke="#ff7d3d" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
    <span className={`font-display text-xl font-extrabold tracking-tight ${light ? 'text-white' : 'text-ink-900'}`}>
      Shopkart{suffix && <span className={`ml-1.5 text-sm font-semibold ${light ? 'text-ink-300' : 'text-ink-500'}`}>{suffix}</span>}
    </span>
  </span>
)

export default Logo
