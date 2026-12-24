import React, { useEffect, useId, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { FiClock, FiSearch, FiX } from 'react-icons/fi'
import productService from '../../services/productService'
import { STORAGE_KEYS } from '../../utils/constants'
import { formatCurrency } from '../../utils/formatters'
import CategoryIcon from '../ui/CategoryIcon'
import ProductImage from '../ui/ProductImage'
import { Spinner } from '../ui'

const MIN_CHARS = 2
const DEBOUNCE_MS = 250
const MAX_COMPLETIONS = 5
const MAX_SCOPES = 2
const MAX_CATEGORIES = 2
const MAX_PRODUCTS = 4
const MAX_POPULAR = 5
const MAX_RECENT = 5

const readRecent = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.RECENT_SEARCHES))
    return Array.isArray(saved) ? saved.filter((s) => typeof s === 'string') : []
  } catch {
    return []
  }
}

/** Names that start with the text come first, then names with a word that does, then the rest. */
const rank = (name, text) => {
  const n = name.toLowerCase()
  if (n.startsWith(text)) return 0
  return n.includes(` ${text}`) ? 1 : 2
}

/**
 * Search phrases that finish what was typed, taken from real product names and brands, so each one finds something.
 * "cri" gives "cricket" (the finished word) and "cricket bat english willow" (the rest of the name).
 */
const complete = (products, text) => {
  const hits = new Map() // phrase -> how many products it came from
  const add = (phrase) => { if (phrase !== text) hits.set(phrase, (hits.get(phrase) || 0) + 1) }
  products.forEach((p) => {
    const name = p.name.toLowerCase().replace(/\s*\(.*?\)/g, '').trim()
    const at = name.startsWith(text) ? 0 : name.indexOf(` ${text}`) + 1
    if (at > 0 || name.startsWith(text)) {
      const phrase = name.slice(at)
      const wordEnd = phrase.indexOf(' ', text.length)
      new Set([wordEnd < 0 ? phrase : phrase.slice(0, wordEnd), phrase]).forEach(add)
    }
    const brand = (p.brand || '').toLowerCase()
    if (brand.startsWith(text) && !name.startsWith(brand)) add(brand)
  })
  return [...hits].sort((a, b) => b[1] - a[1] || a[0].length - b[0].length).slice(0, MAX_COMPLETIONS).map(([phrase]) => phrase)
}

/** The typed part stays normal and the completion is bold, as in big store search boxes. */
const Completion = ({ phrase, typed }) => (
  phrase.startsWith(typed) ? <>{typed}<strong className="font-bold text-ink-900">{phrase.slice(typed.length)}</strong></> : phrase
)

const Highlight = ({ text, match }) => {
  const at = text.toLowerCase().indexOf(match)
  if (!match || at < 0) return text
  return <>{text.slice(0, at)}<mark className="bg-transparent font-bold text-brand-700">{text.slice(at, at + match.length)}</mark>{text.slice(at + match.length)}</>
}

/** Navbar search: completions, categories and products while typing; recent searches and top rated products while empty. */
const SearchBar = () => {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1) // highlighted option, -1 = none
  const [recent, setRecent] = useState(readRecent)
  const [popular, setPopular] = useState(null) // loaded the first time the box is focused
  const [result, setResult] = useState({ text: '', products: [], failed: false })
  const categories = useSelector((state) => state.categories.categories) || []
  const listId = useId()
  const rootRef = useRef(null)
  const inputRef = useRef(null)
  const navigate = useNavigate()
  const { pathname, search } = useLocation()

  const text = query.trim()
  const lower = text.toLowerCase()
  const searching = text.length >= MIN_CHARS

  // Like other stores, keep the current search in the box on its results page
  useEffect(() => {
    setQuery((pathname === '/products' && new URLSearchParams(search).get('search')) || '')
  }, [pathname, search])

  useEffect(() => {
    if (!searching) return undefined
    let stale = false // a newer keystroke replaced this request
    const timer = setTimeout(() => {
      productService.filterProducts({ keyword: text })
        .then((products) => { if (!stale) setResult({ text, products, failed: false }) })
        .catch(() => { if (!stale) setResult({ text, products: [], failed: true }) })
    }, DEBOUNCE_MS)
    return () => { stale = true; clearTimeout(timer) }
  }, [text, searching])

  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => { if (!rootRef.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  const loading = searching && result.text !== text
  // While the next answer loads, narrow down the last one instead of flashing an empty list
  const found = !searching ? [] : !loading ? result.products
    : result.text && lower.startsWith(result.text.toLowerCase())
      ? result.products.filter((p) => `${p.name} ${p.brand || ''}`.toLowerCase().includes(lower)) : []

  const completions = complete(found, lower)
  const scopePhrase = completions[0] || lower
  const scopes = [...new Map(found.filter((p) => p.categoryId && p.name.toLowerCase().includes(scopePhrase)).map((p) => [p.categoryId, p.categoryName]))].slice(0, MAX_SCOPES)
  const matchingCategories = searching
    ? categories.filter((c) => `${c.name} ${c.description || ''}`.toLowerCase().includes(lower))
      .sort((a, b) => rank(a.name, lower) - rank(b.name, lower)).slice(0, MAX_CATEGORIES)
    : []
  const products = [...found].sort((a, b) => rank(a.name, lower) - rank(b.name, lower)).slice(0, MAX_PRODUCTS)

  // fill = what the arrow keys put in the box; an option either runs a search or opens a page (to)
  const searchOption = (type, phrase) => ({ type, key: `${type}-${phrase}`, fill: phrase, search: phrase })
  const productOption = (p) => ({ type: 'product', key: `product-${p.id}`, fill: p.name, item: p, to: `/product/${p.id}` })
  let options = []
  if (searching) {
    options = [
      searchOption('typed', text),
      ...completions.map((phrase) => searchOption('completion', phrase)),
      ...scopes.map(([id, name]) => ({ type: 'scope', key: `scope-${id}`, fill: scopePhrase, category: name, search: scopePhrase, categoryId: id })),
      ...matchingCategories.map((c) => ({ type: 'category', key: `category-${c.id}`, fill: c.name, item: c, to: `/products?category=${c.id}` })),
      ...products.map(productOption)
    ]
  } else if (!text) {
    options = [...recent.map((phrase) => searchOption('recent', phrase)), ...(popular || []).map(productOption)]
  }
  const firstProduct = options.findIndex((o) => o.type === 'product')
  const nothingFound = searching && !loading && options.length === 1

  const showPanel = open && options.length > 0

  const close = () => { setOpen(false); setActive(-1) }

  const saveRecent = (list) => {
    setRecent(list)
    try { localStorage.setItem(STORAGE_KEYS.RECENT_SEARCHES, JSON.stringify(list)) } catch { /* storage is full or blocked */ }
  }

  const go = (to) => {
    navigate(to)
    close()
    inputRef.current?.blur()
  }

  const runSearch = (value, categoryId) => {
    setQuery(value)
    // Re-read: the desktop and mobile boxes share the saved list
    saveRecent([value, ...readRecent().filter((r) => r.toLowerCase() !== value.toLowerCase())].slice(0, MAX_RECENT))
    go(`/products?search=${encodeURIComponent(value)}${categoryId ? `&category=${categoryId}` : ''}`)
  }

  const choose = (option) => (option.search ? runSearch(option.search, option.categoryId) : go(option.to))

  const handleFocus = () => {
    setRecent(readRecent())
    setOpen(true)
    if (!popular) productService.getTopRated().then((list) => setPopular(list.slice(0, MAX_POPULAR))).catch(() => {})
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (showPanel && options[active]) choose(options[active])
    else if (text) runSearch(text)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') { close(); return }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    if (!showPanel) { setOpen(true); return }
    // One extra stop (-1) returns to the typed text
    const stops = options.length + 1
    const next = ((active + 1 + (e.key === 'ArrowDown' ? 1 : -1) + stops) % stops) - 1
    setActive(next)
    document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: 'nearest' })
  }

  const rowIcon = { typed: FiSearch, completion: FiSearch, scope: FiSearch, recent: FiClock }
  const heading = 'px-3 pb-1 pt-2 text-xs font-semibold text-ink-500'

  const renderOption = (option, i) => {
    const Icon = rowIcon[option.type]
    return (
      <React.Fragment key={option.key}>
        {i === firstProduct && <p role="presentation" className={`${heading} ${i > 0 ? 'mt-1 border-t border-ink-100 pt-3' : ''}`}>{searching ? 'Products' : 'Top rated products'}</p>}
        <div role="presentation" onMouseMove={() => setActive(-1)} className={`flex items-center rounded-xl hover:bg-ink-50 ${i === active ? 'bg-brand-50' : ''}`}>
          <div id={`${listId}-${i}`} role="option" aria-selected={i === active} onClick={() => choose(option)}
            className="flex min-h-[2.75rem] min-w-0 flex-1 cursor-pointer items-center gap-3 px-3 py-1.5 text-sm text-ink-700">
            {Icon && <Icon size={16} className="shrink-0 text-ink-400" aria-hidden="true" />}
            {option.type === 'typed' && <span className="min-w-0 truncate">Search for “{option.search}”</span>}
            {option.type === 'completion' && <span className="min-w-0 truncate"><Completion phrase={option.search} typed={lower} /></span>}
            {option.type === 'scope' && <span className="min-w-0 truncate"><Completion phrase={option.search} typed={lower} /> <span className="text-brand-700">in {option.category}</span></span>}
            {option.type === 'recent' && <span className="min-w-0 truncate">{option.search}</span>}
            {option.type === 'category' && (
              <>
                <CategoryIcon name={option.item.name} className="h-8 w-8 shrink-0 rounded-lg" />
                <span className="min-w-0 flex-1 truncate"><Highlight text={option.item.name} match={lower} /></span>
                <span className="text-xs text-ink-500">Category</span>
              </>
            )}
            {option.type === 'product' && (
              <>
                <span className="h-10 w-10 shrink-0 overflow-hidden rounded-lg"><ProductImage src={option.item.imageUrl} name={option.item.name} category={option.item.categoryName} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-ink-900"><Highlight text={option.item.name} match={lower} /></span>
                  <span className="block truncate text-xs text-ink-500">{option.item.brand}</span>
                </span>
                <span className="shrink-0 font-semibold text-ink-900">{formatCurrency(option.item.discountedPrice || option.item.price)}</span>
              </>
            )}
          </div>
          {option.type === 'recent' && (
            <button type="button" onClick={() => { setActive(-1); saveRecent(recent.filter((r) => r !== option.search)) }} className="icon-btn shrink-0" aria-label={`Remove ${option.search} from recent searches`}><FiX size={16} /></button>
          )}
        </div>
      </React.Fragment>
    )
  }

  let status = ''
  if (loading && found.length === 0) status = 'Searching...'
  else if (searching && result.failed) status = 'Suggestions are unavailable. Press Enter to search.'
  else if (nothingFound) status = 'No matching products'

  return (
    <form ref={rootRef} onSubmit={handleSubmit} role="search" className="relative w-full"
      onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close() }}>
      <FiSearch size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" aria-hidden="true" />
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-label="Search products"
        aria-autocomplete="list"
        aria-expanded={showPanel}
        aria-controls={showPanel ? listId : undefined}
        aria-activedescendant={showPanel && active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        enterKeyHint="search"
        value={showPanel && options[active] ? options[active].fill : query}
        onChange={(e) => { setQuery(e.target.value); setActive(-1); setOpen(true) }}
        onFocus={handleFocus}
        onClick={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder="Search products"
        className="h-11 w-full rounded-full border border-transparent bg-ink-100 pl-11 pr-24 text-base text-ink-900 transition placeholder:text-ink-500 hover:bg-ink-200/60 focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100 sm:text-sm"
      />
      <button type="submit" className="absolute right-1.5 top-1.5 h-8 rounded-full bg-ink-900 px-4 text-xs font-semibold text-white transition hover:bg-brand-700">Search</button>

      {showPanel && (
        <div onMouseDown={(e) => e.preventDefault()} className="absolute inset-x-0 top-full z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-2xl border border-ink-100 bg-white p-2 shadow-pop">
          {options[0].type === 'recent' && (
            <div className="flex items-center justify-between pr-3">
              <span className={heading}>Recent searches</span>
              <button type="button" onClick={() => saveRecent([])} className="link text-xs">Clear all</button>
            </div>
          )}
          <div id={listId} role="listbox" aria-label={searching ? 'Search suggestions' : 'Recent searches and top rated products'}>{options.map(renderOption)}</div>
          <p role="status" className={status ? 'flex items-center gap-2 px-3 py-2.5 text-sm text-ink-500' : 'sr-only'}>{status === 'Searching...' && <Spinner />}{status}</p>
        </div>
      )}
    </form>
  )
}

export default SearchBar
