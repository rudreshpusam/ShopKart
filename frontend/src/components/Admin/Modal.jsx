import React, { useEffect } from 'react'
import { FiX } from 'react-icons/fi'

const Modal = ({ title, onClose, children, wide = false }) => {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 bg-ink-950/50 backdrop-blur-sm flex items-start justify-center overflow-y-auto p-4" onMouseDown={onClose}>
      <div className={`animate-fade-up rounded-2xl bg-white shadow-pop w-full ${wide ? 'max-w-3xl' : 'max-w-lg'} my-8`} role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-4 border-b border-ink-100 px-5 py-4 sm:px-6">
          <h3 className="text-lg font-bold">{title}</h3>
          <button onClick={onClose} type="button" className="icon-btn -mr-2" aria-label="Close"><FiX size={20} /></button>
        </div>
        <div className="p-5 sm:p-6">{children}</div>
      </div>
    </div>
  )
}

export const field = 'input mt-1.5'

export default Modal
