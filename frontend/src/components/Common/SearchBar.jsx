import React, { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiSearch, FiX, FiClock } from 'react-icons/fi'

const SearchBar = ({ 
  placeholder = 'Search for products, brands and more...',
  onSearch,
  className = ''
}) => {
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [recentSearches, setRecentSearches] = useState([])
  const inputRef = useRef(null)
  const suggestionsRef = useRef(null)
  const navigate = useNavigate()

  // Popular suggestions (static for demo)
  const popularSearches = [
    'Mobile Phones', 'Laptops', 'Shoes', 'T-shirts',
    'Watches', 'Headphones', 'Books', 'Toys'
  ]

  useEffect(() => {
    // Load recent searches from localStorage
    const saved = localStorage.getItem('recentSearches')
    if (saved) {
      setRecentSearches(JSON.parse(saved))
    }

    // Close suggestions on outside click
    const handleClickOutside = (event) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleInputChange = (e) => {
    const value = e.target.value
    setQuery(value)
    
    if (value.length > 0) {
      // Filter suggestions
      const filtered = popularSearches.filter(item =>
        item.toLowerCase().includes(value.toLowerCase())
      )
      setSuggestions(filtered)
      setShowSuggestions(true)
    } else {
      setSuggestions([])
      setShowSuggestions(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (query.trim()) {
      saveRecentSearch(query.trim())
      if (onSearch) {
        onSearch(query.trim())
      } else {
        navigate(`/products?search=${encodeURIComponent(query.trim())}`)
      }
      setShowSuggestions(false)
    }
  }

  const handleSuggestionClick = (suggestion) => {
    setQuery(suggestion)
    saveRecentSearch(suggestion)
    if (onSearch) {
      onSearch(suggestion)
    } else {
      navigate(`/products?search=${encodeURIComponent(suggestion)}`)
    }
    setShowSuggestions(false)
    inputRef.current?.blur()
  }

  const saveRecentSearch = (search) => {
    const updated = [search, ...recentSearches.filter(s => s !== search)].slice(0, 5)
    setRecentSearches(updated)
    localStorage.setItem('recentSearches', JSON.stringify(updated))
  }

  const clearRecentSearches = () => {
    setRecentSearches([])
    localStorage.removeItem('recentSearches')
  }

  const clearQuery = () => {
    setQuery('')
    setSuggestions([])
    inputRef.current?.focus()
  }

  return (
    <div className={`relative ${className}`} ref={suggestionsRef}>
      <form onSubmit={handleSubmit}>
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={handleInputChange}
            onFocus={() => setShowSuggestions(true)}
            placeholder={placeholder}
            className="w-full pl-10 pr-12 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
          />
          <FiSearch className="absolute left-3 top-3 text-gray-400" size={18} />
          
          {query && (
            <button
              type="button"
              onClick={clearQuery}
              className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
            >
              <FiX size={18} />
            </button>
          )}
        </div>
      </form>

      {/* Suggestions Dropdown */}
      {showSuggestions && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
          {/* Recent Searches */}
          {!query && recentSearches.length > 0 && (
            <div className="p-3">
              <div className="flex justify-between items-center mb-2">
                <h4 className="text-sm font-semibold text-gray-700">Recent Searches</h4>
                <button
                  onClick={clearRecentSearches}
                  className="text-xs text-blue-600 hover:text-blue-800"
                >
                  Clear All
                </button>
              </div>
              {recentSearches.map((search, index) => (
                <button
                  key={index}
                  onClick={() => handleSuggestionClick(search)}
                  className="flex items-center w-full px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded"
                >
                  <FiClock className="mr-2 text-gray-400" size={14} />
                  {search}
                </button>
              ))}
            </div>
          )}

          {/* Suggestions */}
          {query && suggestions.length > 0 && (
            <div className="p-3">
              <h4 className="text-sm font-semibold text-gray-700 mb-2">Suggestions</h4>
              {suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="flex items-center w-full px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded"
                >
                  <FiSearch className="mr-2 text-gray-400" size={14} />
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          {/* Popular Searches */}
          {!query && recentSearches.length === 0 && (
            <div className="p-3">
              <h4 className="text-sm font-semibold text-gray-700 mb-2">Popular Searches</h4>
              <div className="flex flex-wrap gap-2">
                {popularSearches.slice(0, 8).map((search, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(search)}
                    className="px-3 py-1 text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-full"
                  >
                    {search}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* No Results */}
          {query && suggestions.length === 0 && (
            <div className="p-6 text-center">
              <p className="text-gray-500 text-sm">No results found for "{query}"</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default SearchBar