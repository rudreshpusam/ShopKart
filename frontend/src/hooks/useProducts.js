import { useSelector, useDispatch } from 'react-redux'
import { fetchProducts, fetchProductById } from '../redux/slices/productSlice'
import { useState, useEffect, useCallback, useMemo } from 'react'
import productService from '../services/productService'

const useProducts = () => {
  const dispatch = useDispatch()
  const { products, product, loading, error } = useSelector((state) => state.products)
  const [deals, setDeals] = useState([])
  const [topRated, setTopRated] = useState([])
  const [featured, setFeatured] = useState([])
  const [categories, setCategories] = useState([])
  const [searchResults, setSearchResults] = useState([])
  const [filteredProducts, setFilteredProducts] = useState([])
  const [pagination, setPagination] = useState({
    currentPage: 0,
    totalPages: 0,
    totalElements: 0,
    pageSize: 20
  })

  // Fetch all products with pagination
  const loadProducts = useCallback(async (page = 0, size = 20, sortBy = 'createdAt') => {
    try {
      const result = await dispatch(fetchProducts({ page, size, sort: sortBy })).unwrap()
      setPagination({
        currentPage: result.number || page,
        totalPages: result.totalPages || 1,
        totalElements: result.totalElements || result.length,
        pageSize: result.size || size
      })
      return result
    } catch (error) {
      console.error('Failed to load products:', error)
      return null
    }
  }, [dispatch])

  // Fetch single product by ID
  const loadProduct = useCallback(async (id) => {
    try {
      return await dispatch(fetchProductById(id)).unwrap()
    } catch (error) {
      console.error('Failed to load product:', error)
      return null
    }
  }, [dispatch])

  // Search products
  const searchProducts = useCallback(async (keyword) => {
    try {
      const results = await productService.searchProducts(keyword)
      setSearchResults(results)
      return results
    } catch (error) {
      console.error('Search failed:', error)
      return []
    }
  }, [])

  // Filter products
  const filterProducts = useCallback(async (filters) => {
    const { minPrice, maxPrice, brand, minRating, categoryId } = filters
    
    try {
      let results
      if (categoryId) {
        results = await productService.getProductsByCategory(categoryId)
      } else {
        results = await productService.getAllProducts()
      }
      
      // Client-side filtering
      let filtered = results.content || results
      
      if (minPrice) {
        filtered = filtered.filter(p => (p.discountedPrice || p.price) >= minPrice)
      }
      if (maxPrice) {
        filtered = filtered.filter(p => (p.discountedPrice || p.price) <= maxPrice)
      }
      if (brand) {
        filtered = filtered.filter(p => p.brand?.toLowerCase().includes(brand.toLowerCase()))
      }
      if (minRating) {
        filtered = filtered.filter(p => (p.averageRating || 0) >= minRating)
      }
      
      setFilteredProducts(filtered)
      return filtered
    } catch (error) {
      console.error('Filter failed:', error)
      return []
    }
  }, [])

  // Load deals and top-rated
  const loadSpecialProducts = useCallback(async () => {
    try {
      const [dealsData, topRatedData] = await Promise.all([
        productService.getDeals(),
        productService.getTopRated()
      ])
      setDeals(dealsData || [])
      setTopRated(topRatedData || [])
    } catch (error) {
      console.error('Failed to load special products:', error)
    }
  }, [])

  // Sort products
  const sortProducts = useCallback((productsList, sortBy) => {
    const sorted = [...productsList]
    
    switch (sortBy) {
      case 'price_asc':
        sorted.sort((a, b) => (a.discountedPrice || a.price) - (b.discountedPrice || b.price))
        break
      case 'price_desc':
        sorted.sort((a, b) => (b.discountedPrice || b.price) - (a.discountedPrice || a.price))
        break
      case 'rating':
        sorted.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0))
        break
      case 'newest':
        sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        break
      case 'discount':
        sorted.sort((a, b) => (b.discountPercent || 0) - (a.discountPercent || 0))
        break
      default:
        break
    }
    
    return sorted
  }, [])

  // Get product statistics
  const getProductStats = useMemo(() => {
    const allProducts = products?.content || products || []
    return {
      total: allProducts.length,
      inStock: allProducts.filter(p => p.available && p.stockQuantity > 0).length,
      outOfStock: allProducts.filter(p => !p.available || p.stockQuantity === 0).length,
      averagePrice: allProducts.length > 0 
        ? allProducts.reduce((sum, p) => sum + (p.discountedPrice || p.price || 0), 0) / allProducts.length 
        : 0,
      brands: [...new Set(allProducts.map(p => p.brand).filter(Boolean))]
    }
  }, [products])

  return {
    // State
    products: products?.content || products || [],
    product,
    deals,
    topRated,
    featured,
    searchResults,
    filteredProducts,
    loading,
    error,
    pagination,
    productStats: getProductStats,

    // Actions
    loadProducts,
    loadProduct,
    searchProducts,
    filterProducts,
    loadSpecialProducts,
    sortProducts,
    setFilteredProducts
  }
}

export default useProducts