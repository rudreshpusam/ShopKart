import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import productService from '../../services/productService'
import { errorMessage } from '../../services/api'

const initialState = {
  products: [],
  product: null,
  deals: [],
  topRated: [],
  newArrivals: [],
  searchResults: [],
  loading: false,
  error: null,
  pagination: {
    currentPage: 0,
    totalPages: 0,
    totalElements: 0,
    pageSize: 20
  },
  filters: {
    category: null,
    minPrice: null,
    maxPrice: null,
    brand: null,
    minRating: null
  }
}

/**
 * Loads the product list. Uses the paged endpoint when nothing narrows the list, and the
 * /filter endpoint (category + keyword + price/brand/rating) otherwise.
 */
export const fetchProducts = createAsyncThunk('products/fetchAll',
  async ({ page = 0, size = 20, search, category, deals, sort = 'createdAt,desc',
           minPrice, maxPrice, brand, minRating } = {}, thunkAPI) => {
  try {
    let response
    const filterCall = () => productService.filterProducts({
      keyword: search, categoryId: category, minPrice, maxPrice, brand, minRating
    })
    const hasFilters = search || category || minPrice || maxPrice || brand || minRating
    if (deals && hasFilters) {
      // Deals that also match the filters
      const [dealList, matches] = await Promise.all([productService.getDeals(), filterCall()])
      const matching = new Set(matches.map((p) => p.id))
      response = dealList.filter((p) => matching.has(p.id))
    } else if (deals) {
      response = await productService.getDeals()
    } else if (hasFilters) {
      response = await filterCall()
    } else {
      response = await productService.getAllProducts(page, size, sort)
    }
    return response
  } catch (error) {
    return thunkAPI.rejectWithValue(errorMessage(error, 'Failed to fetch products'))
  }
})

export const fetchProductById = createAsyncThunk('products/fetchById', async (id, thunkAPI) => {
  try {
    const response = await productService.getProductById(id)
    return response
  } catch (error) {
    return thunkAPI.rejectWithValue(errorMessage(error, 'Product not found'))
  }
})

export const fetchDeals = createAsyncThunk('products/fetchDeals', async (_, thunkAPI) => {
  try {
    const response = await productService.getDeals()
    return response
  } catch (error) {
    return thunkAPI.rejectWithValue(errorMessage(error, 'Failed to fetch deals'))
  }
})

export const fetchTopRated = createAsyncThunk('products/fetchTopRated', async (_, thunkAPI) => {
  try {
    const response = await productService.getTopRated()
    return response
  } catch (error) {
    return thunkAPI.rejectWithValue(errorMessage(error, 'Failed to fetch top rated'))
  }
})

export const searchProducts = createAsyncThunk('products/search', async (keyword, thunkAPI) => {
  try {
    const response = await productService.searchProducts(keyword)
    return response
  } catch (error) {
    return thunkAPI.rejectWithValue(errorMessage(error, 'Search failed'))
  }
})

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearProduct: (state) => {
      state.product = null
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    clearFilters: (state) => {
      state.filters = initialState.filters
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch All Products
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false
        const paged = !Array.isArray(action.payload)
        state.products = paged ? action.payload.content || [] : action.payload
        state.pagination = {
          currentPage: paged ? action.payload.number || 0 : 0,
          totalPages: paged ? action.payload.totalPages || 1 : 1,
          totalElements: paged ? action.payload.totalElements || 0 : action.payload.length,
          pageSize: paged ? action.payload.size || 20 : action.payload.length
        }
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Fetch by ID
      .addCase(fetchProductById.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.loading = false
        state.product = action.payload
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Fetch Deals
      .addCase(fetchDeals.fulfilled, (state, action) => {
        state.deals = action.payload || []
      })
      // Fetch Top Rated
      .addCase(fetchTopRated.fulfilled, (state, action) => {
        state.topRated = action.payload || []
      })
      // Search
      .addCase(searchProducts.fulfilled, (state, action) => {
        state.searchResults = action.payload || []
      })
  }
})

export const { clearProduct, setFilters, clearFilters } = productSlice.actions
export default productSlice.reducer