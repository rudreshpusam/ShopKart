import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import wishlistService from '../../services/wishlistService'
import { errorMessage } from '../../services/api'
import { fetchCart } from './cartSlice'

const initialState = {
  items: [], // ProductResponse objects
  totalItems: 0,
  loading: false,
  error: null
}

export const fetchWishlist = createAsyncThunk('wishlist/fetch', async (_, thunkAPI) => {
  try {
    return await wishlistService.getWishlist()
  } catch (error) {
    return thunkAPI.rejectWithValue(errorMessage(error, 'Failed to fetch wishlist'))
  }
})

export const addToWishlist = createAsyncThunk('wishlist/add', async (productId, thunkAPI) => {
  try {
    await wishlistService.addToWishlist(productId)
    thunkAPI.dispatch(fetchWishlist())
    return productId
  } catch (error) {
    return thunkAPI.rejectWithValue(errorMessage(error, 'Failed to add to wishlist'))
  }
})

export const removeFromWishlist = createAsyncThunk('wishlist/remove', async (productId, thunkAPI) => {
  try {
    await wishlistService.removeFromWishlist(productId)
    return productId
  } catch (error) {
    return thunkAPI.rejectWithValue(errorMessage(error, 'Failed to remove from wishlist'))
  }
})

export const moveWishlistItemToCart = createAsyncThunk('wishlist/moveToCart', async (productId, thunkAPI) => {
  try {
    await wishlistService.moveToCart(productId)
    thunkAPI.dispatch(fetchCart())
    return productId
  } catch (error) {
    return thunkAPI.rejectWithValue(errorMessage(error, 'Failed to move to cart'))
  }
})

export const clearWishlist = createAsyncThunk('wishlist/clear', async (_, thunkAPI) => {
  try {
    await wishlistService.clearWishlist()
    return true
  } catch (error) {
    return thunkAPI.rejectWithValue(errorMessage(error, 'Failed to clear wishlist'))
  }
})

const removeItem = (state, productId) => {
  state.items = state.items.filter((p) => p.id !== productId)
  state.totalItems = state.items.length
}

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    resetWishlist: () => initialState
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.pending, (state) => { state.loading = true })
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.loading = false
        state.items = Array.isArray(action.payload) ? action.payload : []
        state.totalItems = state.items.length
      })
      .addCase(fetchWishlist.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(removeFromWishlist.fulfilled, (state, action) => removeItem(state, action.payload))
      .addCase(moveWishlistItemToCart.fulfilled, (state, action) => removeItem(state, action.payload))
      .addCase(clearWishlist.fulfilled, (state) => {
        state.items = []
        state.totalItems = 0
      })
  }
})

export const { resetWishlist } = wishlistSlice.actions
export default wishlistSlice.reducer
