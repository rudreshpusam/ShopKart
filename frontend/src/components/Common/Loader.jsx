import React from 'react'

const Loader = ({ fullScreen = false, text = 'Loading...' }) => (
  <div role="status" className={`flex flex-col items-center justify-center ${fullScreen ? 'fixed inset-0 z-50 bg-white/90' : 'py-20'}`}>
    <span className="h-10 w-10 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" />
    <p className="mt-4 text-sm text-ink-500">{text}</p>
  </div>
)

export default Loader
