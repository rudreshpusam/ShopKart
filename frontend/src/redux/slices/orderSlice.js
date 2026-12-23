import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import orderService from '../../services/orderService'
import { errorMessage } from '../../services/api'

const initialState = {
  orders: [],
  order: null,
  pagination: { currentPage: 0, totalPages: 1, totalElements: 0 },
  loading: false,
  error: null
}

export const createOrder = createAsyncThunk('orders/create', async (orderData, thunkAPI) => {
  try {
    const response = await orderService.createOrder(orderData)
    return response
  } catch (error) {
    return thunkAPI.rejectWithValue(errorMessage(error, 'Failed to create order'))
  }
})

export const fetchOrders = createAsyncThunk('orders/fetchAll', async ({ page = 0, size = 10 } = {}, thunkAPI) => {
  try {
    const response = await orderService.getUserOrders(page, size)
    return response
  } catch (error) {
    return thunkAPI.rejectWithValue(errorMessage(error, 'Failed to fetch orders'))
  }
})

export const fetchOrderById = createAsyncThunk('orders/fetchById', async (id, thunkAPI) => {
  try {
    const response = await orderService.getOrderById(id)
    return response
  } catch (error) {
    return thunkAPI.rejectWithValue(errorMessage(error, 'Order not found'))
  }
})

export const cancelOrder = createAsyncThunk('orders/cancel', async (orderId, thunkAPI) => {
  try {
    const response = await orderService.cancelOrder(orderId)
    return response
  } catch (error) {
    return thunkAPI.rejectWithValue(errorMessage(error, 'Failed to cancel order'))
  }
})

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearOrder: (state) => {
      state.order = null
    }
  },
  extraReducers: (builder) => {
    builder
      // Create Order
      .addCase(createOrder.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.loading = false
        state.orders.unshift(action.payload)
        state.order = action.payload
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Fetch Orders
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false
        state.orders = action.payload.content || action.payload || []
        state.pagination = {
          currentPage: action.payload.number || 0,
          totalPages: action.payload.totalPages || 1,
          totalElements: action.payload.totalElements || state.orders.length
        }
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Fetch by ID
      .addCase(fetchOrderById.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.loading = false
        state.order = action.payload
      })
      .addCase(fetchOrderById.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Cancel Order
      .addCase(cancelOrder.fulfilled, (state, action) => {
        const index = state.orders.findIndex(o => o.id === action.payload.id)
        if (index !== -1) {
          state.orders[index] = action.payload
        }
        state.order = action.payload
      })
  }
})

export const { clearOrder } = orderSlice.actions
export default orderSlice.reducer