import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import categoryService from '../../services/categoryService'
import { errorMessage } from '../../services/api'

const initialState = {
  categories: [],
  category: null,
  subCategories: [],
  loading: false,
  error: null
}

export const fetchCategories = createAsyncThunk('categories/fetchAll', async (_, thunkAPI) => {
  try {
    const response = await categoryService.getAllCategories()
    return response
  } catch (error) {
    return thunkAPI.rejectWithValue(errorMessage(error, 'Failed to fetch categories'))
  }
})

export const fetchCategoryById = createAsyncThunk('categories/fetchById', async (id, thunkAPI) => {
  try {
    const response = await categoryService.getCategoryById(id)
    return response
  } catch (error) {
    return thunkAPI.rejectWithValue(errorMessage(error, 'Category not found'))
  }
})

export const fetchSubCategories = createAsyncThunk('categories/fetchSub', async (parentId, thunkAPI) => {
  try {
    const response = await categoryService.getSubCategories(parentId)
    return response
  } catch (error) {
    return thunkAPI.rejectWithValue(errorMessage(error, 'Failed to fetch subcategories'))
  }
})

const categorySlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {
    clearCategory: (state) => {
      state.category = null
      state.subCategories = []
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => { state.loading = true })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false
        state.categories = action.payload || []
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(fetchCategoryById.fulfilled, (state, action) => {
        state.category = action.payload
      })
      .addCase(fetchSubCategories.fulfilled, (state, action) => {
        state.subCategories = action.payload || []
      })
  }
})

export const { clearCategory } = categorySlice.actions
export default categorySlice.reducer