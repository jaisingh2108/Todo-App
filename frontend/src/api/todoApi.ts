import type { TodoItem, CreateTodoDto, UpdateTodoDto, ApiErrorResponse } from '../types/todo'

const BASE = '/api/todos'

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const err: ApiErrorResponse = await res.json().catch(() => ({
      message: `HTTP ${res.status}`,
      errors: [],
    }))
    throw err
  }
  if (res.status === 204) return undefined as T
  return res.json()
}

export const todoApi = {
  getAll(): Promise<TodoItem[]> {
    return fetch(BASE).then((r) => handleResponse<TodoItem[]>(r))
  },

  create(dto: CreateTodoDto): Promise<TodoItem> {
    return fetch(BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dto),
    }).then((r) => handleResponse<TodoItem>(r))
  },

  update(id: string, dto: UpdateTodoDto): Promise<TodoItem> {
    return fetch(`${BASE}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dto),
    }).then((r) => handleResponse<TodoItem>(r))
  },

  delete(id: string): Promise<void> {
    return fetch(`${BASE}/${id}`, { method: 'DELETE' }).then((r) =>
      handleResponse<void>(r)
    )
  },
}
