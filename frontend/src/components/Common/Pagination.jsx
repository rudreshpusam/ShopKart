import React from 'react'
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi'

const Pagination = ({ 
  currentPage, 
  totalPages, 
  onPageChange,
  totalItems,
  itemsPerPage,
  showTotal = true
}) => {
  if (totalPages <= 1) return null

  const getPageNumbers = () => {
    const pages = []
    const maxVisible = 5
    let start = Math.max(1, currentPage - Math.floor(maxVisible / 2))
    let end = Math.min(totalPages, start + maxVisible - 1)

    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1)
    }

    // Add first page
    if (start > 1) {
      pages.push(1)
      if (start > 2) pages.push('...')
    }

    // Add visible pages
    for (let i = start; i <= end; i++) {
      pages.push(i)
    }

    // Add last page
    if (end < totalPages) {
      if (end < totalPages - 1) pages.push('...')
      pages.push(totalPages)
    }

    return pages
  }

  const startItem = (currentPage - 1) * itemsPerPage + 1
  const endItem = Math.min(currentPage * itemsPerPage, totalItems)

  const step = 'icon-btn border border-ink-200 bg-white'
  return (
    <nav aria-label="Pagination" className="flex flex-col items-center justify-between gap-4 sm:flex-row">
      {showTotal && totalItems > 0 && (
        <p className="text-sm text-ink-500">
          Showing <span className="font-semibold text-ink-800">{startItem}–{endItem}</span> of <span className="font-semibold text-ink-800">{totalItems}</span>
        </p>
      )}
      <div className="flex items-center gap-1.5">
        <button type="button" onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1} className={step} aria-label="Previous page"><FiChevronLeft size={18} /></button>
        {getPageNumbers().map((page, index) => (page === '...'
          ? <span key={`dots-${index}`} className="px-1 text-ink-500">…</span>
          : (
            <button key={page} type="button" onClick={() => onPageChange(page)} aria-current={currentPage === page ? 'page' : undefined}
              className={`h-10 w-10 rounded-xl text-sm font-semibold transition ${currentPage === page ? 'bg-brand-600 text-white' : 'text-ink-700 hover:bg-ink-100'}`}>{page}</button>
          )))}
        <button type="button" onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages} className={step} aria-label="Next page"><FiChevronRight size={18} /></button>
      </div>
    </nav>
  )
}

export default Pagination
