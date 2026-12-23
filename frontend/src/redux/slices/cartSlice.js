import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import cartService from '../../services/cartService'
import { errorMessage } from '../../services/api'

const initialState = {
  items: [],
  totalItems: 0,
  totalAmount: 0,
  discount: 0,
  couponCode: null,
  finalAmount: 0,
  loading: false,
  error: null
}

const thunk = (type, call, fallback) =>
  createAsyncThunk(type, async (arg, thunkAPI) => {
    try {
      return await call(arg)
    } catch (error) {
      return thunkAPI.rejectWithValue(errorMessage(error, fallback))
    }
  })

export const fetchCart = thunk('cart/fetchCart', () => cartService.getCart(), 'Failed to fetch cart')
export const addToCart = thunk('cart/addToCart', (item) => cartService.addToCart(item), 'Failed to add item')
export const updateCartItem = thunk('cart/updateCartItem',
  ({ itemId, quantity }) => cartService.updateCartItem(itemId, quantity), 'Failed to update item')
export const removeFromCart = thunk('cart/removeFromCart', (itemId) => cartService.removeFromCart(itemId), 'Failed to remove item')
export const clearCart = thunk('cart/clearCart', () => cartService.clearCart(), 'Failed to clear cart')
export const applyCoupon = thunk('cart/applyCoupon', (code) => cartService.applyCoupon(code), 'Invalid coupon')
export const removeCoupon = thunk('cart/removeCoupon', () => cartService.removeCoupon(), 'Failed to remove coupon')

/** Copies a CartResponse from the API into the slice. */
const setCart = (state, cart) => {
  state.loading = false
  state.error = null
  state.items = cart?.items || []
  state.totalItems = cart?.totalItems || 0
  state.totalAmount = Number(cart?.totalAmount || 0)
  state.discount = Number(cart?.discount || 0)
  state.couponCode = cart?.couponCode || null
  state.finalAmount = Number(cart?.finalAmount ?? cart?.totalAmount ?? 0)
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    clearCartState: () => initialState
  },
  extraReducers: (builder) => {
    for (const t of [fetchCart, addToCart, updateCartItem, removeFromCart, applyCoupon, removeCoupon]) {
      builder.addCase(t.fulfilled, (state, action) => setCart(state, action.payload))
    }
    builder
      .addCase(fetchCart.pending, (state) => { state.loading = true })
      .addCase(addToCart.pending, (state) => { state.loading = true })
      .addCase(clearCart.fulfilled, () => initialState)
      .addMatcher(
        (action) => action.type.startsWith('cart/') && action.type.endsWith('/rejected'),
        (state, action) => {
          state.loading = false
          state.error = action.payload
        }
      )
  }
})

export const { clearCartState } = cartSlice.actions
export default cartSlice.reducer
