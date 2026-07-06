import { describe, it, expect, vi, beforeEach } from 'vitest'
import { configureStore } from '@reduxjs/toolkit'
import todosReducer, {
  fetchTodos,
  createTodo,
  updateTodo,
  deleteTodo,
  clearApiErrors,
} from '../store/todosSlice'
import { TodoStatus } from '../types/todo'
import type { TodoItem } from '../types/todo'
import * as api from '../api/todoApi'

vi.mock('../api/todoApi')

const mockTask: TodoItem = {
  id: '1',
  name: 'Test Task',
  priority: 1,
  status: TodoStatus.NotStarted,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
}

function makeStore() {
  return configureStore({ reducer: { todos: todosReducer } })
}

describe('todosSlice', () => {
  beforeEach(() => { vi.clearAllMocks() })

  describe('initial state', () => {
    it('has correct initial state', () => {
      const store = makeStore()
      expect(store.getState().todos).toEqual({
        items: [],
        loading: false,
        error: null,
        apiErrors: null,
      })
    })
  })

  describe('clearApiErrors', () => {
    it('clears errors', () => {
      const store = makeStore()
      // Manually inject errors via rejected action
      store.dispatch({ type: 'todos/create/rejected', payload: { message: 'err', errors: [] } })
      store.dispatch(clearApiErrors())
      expect(store.getState().todos.apiErrors).toBeNull()
      expect(store.getState().todos.error).toBeNull()
    })
  })

  describe('fetchTodos', () => {
    it('sets items on success', async () => {
      vi.mocked(api.todoApi.getAll).mockResolvedValue([mockTask])
      const store = makeStore()
      await store.dispatch(fetchTodos())
      expect(store.getState().todos.items).toHaveLength(1)
      expect(store.getState().todos.items[0].name).toBe('Test Task')
      expect(store.getState().todos.loading).toBe(false)
    })

    it('sets error on failure', async () => {
      vi.mocked(api.todoApi.getAll).mockRejectedValue(new Error('Network'))
      const store = makeStore()
      await store.dispatch(fetchTodos())
      expect(store.getState().todos.error).toBe('Failed to load tasks.')
      expect(store.getState().todos.items).toHaveLength(0)
    })
  })

  describe('createTodo', () => {
    it('appends new item on success', async () => {
      vi.mocked(api.todoApi.create).mockResolvedValue(mockTask)
      const store = makeStore()
      await store.dispatch(createTodo({ name: 'Test Task', priority: 1, status: TodoStatus.NotStarted }))
      expect(store.getState().todos.items).toHaveLength(1)
    })

    it('stores apiErrors on failure', async () => {
      const errPayload = { message: 'Validation failed.', errors: [{ field: 'name', message: 'Already exists.' }] }
      vi.mocked(api.todoApi.create).mockRejectedValue(errPayload)
      const store = makeStore()
      await store.dispatch(createTodo({ name: 'Dup', priority: 1, status: TodoStatus.NotStarted }))
      expect(store.getState().todos.apiErrors).toEqual(errPayload)
      expect(store.getState().todos.items).toHaveLength(0)
    })
  })

  describe('updateTodo', () => {
    it('replaces item in list on success', async () => {
      const updated = { ...mockTask, name: 'Updated', priority: 2 }
      vi.mocked(api.todoApi.getAll).mockResolvedValue([mockTask])
      vi.mocked(api.todoApi.update).mockResolvedValue(updated)
      const store = makeStore()
      await store.dispatch(fetchTodos())
      await store.dispatch(updateTodo({ id: '1', dto: { name: 'Updated', priority: 2, status: TodoStatus.NotStarted } }))
      const items = store.getState().todos.items
      expect(items[0].name).toBe('Updated')
      expect(items[0].priority).toBe(2)
    })
  })

  describe('deleteTodo', () => {
    it('removes item from list on success', async () => {
      vi.mocked(api.todoApi.getAll).mockResolvedValue([mockTask])
      vi.mocked(api.todoApi.delete).mockResolvedValue()
      const store = makeStore()
      await store.dispatch(fetchTodos())
      expect(store.getState().todos.items).toHaveLength(1)
      await store.dispatch(deleteTodo('1'))
      expect(store.getState().todos.items).toHaveLength(0)
    })

    it('stores apiErrors when deletion is rejected by server', async () => {
      const errPayload = { message: 'Validation failed.', errors: [{ field: 'status', message: 'Only completed tasks can be deleted.' }] }
      vi.mocked(api.todoApi.delete).mockRejectedValue(errPayload)
      const store = makeStore()
      await store.dispatch(deleteTodo('1'))
      expect(store.getState().todos.apiErrors).toEqual(errPayload)
    })
  })
})
