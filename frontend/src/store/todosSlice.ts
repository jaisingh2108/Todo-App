import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit'
import { todoApi } from '../api/todoApi'
import type { TodoItem, CreateTodoDto, UpdateTodoDto, ApiErrorResponse } from '../types/todo'

interface TodosState {
  items: TodoItem[]
  loading: boolean
  error: string | null
  apiErrors: ApiErrorResponse | null
}

const initialState: TodosState = {
  items: [],
  loading: false,
  error: null,
  apiErrors: null,
}

// Thunks
export const fetchTodos = createAsyncThunk('todos/fetchAll', async (_, { rejectWithValue }) => {
  try {
    return await todoApi.getAll()
  } catch (e) {
    return rejectWithValue(e)
  }
})

export const createTodo = createAsyncThunk(
  'todos/create',
  async (dto: CreateTodoDto, { rejectWithValue }) => {
    try {
      return await todoApi.create(dto)
    } catch (e) {
      return rejectWithValue(e)
    }
  }
)

export const updateTodo = createAsyncThunk(
  'todos/update',
  async ({ id, dto }: { id: string; dto: UpdateTodoDto }, { rejectWithValue }) => {
    try {
      return await todoApi.update(id, dto)
    } catch (e) {
      return rejectWithValue(e)
    }
  }
)

export const deleteTodo = createAsyncThunk(
  'todos/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await todoApi.delete(id)
      return id
    } catch (e) {
      return rejectWithValue(e)
    }
  }
)

const todosSlice = createSlice({
  name: 'todos',
  initialState,
  reducers: {
    clearApiErrors(state) {
      state.apiErrors = null
      state.error = null
    },
  },
  extraReducers: (builder) => {
    // fetchTodos
    builder
      .addCase(fetchTodos.pending, (state) => { state.loading = true; state.error = null })
      .addCase(fetchTodos.fulfilled, (state, action: PayloadAction<TodoItem[]>) => {
        state.loading = false
        state.items = action.payload
      })
      .addCase(fetchTodos.rejected, (state, action) => {
        state.loading = false
        state.error = 'Failed to load tasks.'
      })

    // createTodo
    builder
      .addCase(createTodo.pending, (state) => { state.loading = true; state.apiErrors = null })
      .addCase(createTodo.fulfilled, (state, action: PayloadAction<TodoItem>) => {
        state.loading = false
        state.items.push(action.payload)
      })
      .addCase(createTodo.rejected, (state, action) => {
        state.loading = false
        state.apiErrors = action.payload as ApiErrorResponse
      })

    // updateTodo
    builder
      .addCase(updateTodo.pending, (state) => { state.loading = true; state.apiErrors = null })
      .addCase(updateTodo.fulfilled, (state, action: PayloadAction<TodoItem>) => {
        state.loading = false
        const idx = state.items.findIndex((t) => t.id === action.payload.id)
        if (idx !== -1) state.items[idx] = action.payload
      })
      .addCase(updateTodo.rejected, (state, action) => {
        state.loading = false
        state.apiErrors = action.payload as ApiErrorResponse
      })

    // deleteTodo
    builder
      .addCase(deleteTodo.pending, (state) => { state.loading = true; state.apiErrors = null })
      .addCase(deleteTodo.fulfilled, (state, action: PayloadAction<string>) => {
        state.loading = false
        state.items = state.items.filter((t) => t.id !== action.payload)
      })
      .addCase(deleteTodo.rejected, (state, action) => {
        state.loading = false
        state.apiErrors = action.payload as ApiErrorResponse
      })
  },
})

export const { clearApiErrors } = todosSlice.actions
export default todosSlice.reducer
