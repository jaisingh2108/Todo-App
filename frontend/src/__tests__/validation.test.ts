import { describe, it, expect } from 'vitest'
import { validateTodoForm } from '../utils/validation'
import type { TodoItem } from '../types/todo'
import { TodoStatus } from '../types/todo'

const existingTasks: TodoItem[] = [
  {
    id: 'abc-1',
    name: 'Existing Task',
    priority: 1,
    status: TodoStatus.NotStarted,
    createdAt: '',
    updatedAt: '',
  },
]

describe('validateTodoForm', () => {
  it('passes with valid input', () => {
    const result = validateTodoForm({ name: 'New Task', priority: 1, status: TodoStatus.NotStarted }, [])
    expect(result.valid).toBe(true)
    expect(result.errors).toEqual({})
  })

  it('fails when name is empty', () => {
    const result = validateTodoForm({ name: '', priority: 1, status: TodoStatus.NotStarted }, [])
    expect(result.valid).toBe(false)
    expect(result.errors.name).toMatch(/required/i)
  })

  it('fails when name is only whitespace', () => {
    const result = validateTodoForm({ name: '   ', priority: 1, status: TodoStatus.NotStarted }, [])
    expect(result.valid).toBe(false)
    expect(result.errors.name).toMatch(/required/i)
  })

  it('fails when name exceeds 200 characters', () => {
    const result = validateTodoForm({ name: 'x'.repeat(201), priority: 1, status: TodoStatus.NotStarted }, [])
    expect(result.valid).toBe(false)
    expect(result.errors.name).toMatch(/200/i)
  })

  it('fails on duplicate name (case-insensitive)', () => {
    const result = validateTodoForm(
      { name: 'existing task', priority: 1, status: TodoStatus.NotStarted },
      existingTasks
    )
    expect(result.valid).toBe(false)
    expect(result.errors.name).toMatch(/already exists/i)
  })

  it('allows same name when editing own record', () => {
    const result = validateTodoForm(
      { name: 'Existing Task', priority: 1, status: TodoStatus.NotStarted },
      existingTasks,
      'abc-1'
    )
    expect(result.valid).toBe(true)
  })

  it('fails when priority is 0', () => {
    const result = validateTodoForm({ name: 'Task', priority: 0, status: TodoStatus.NotStarted }, [])
    expect(result.valid).toBe(false)
    expect(result.errors.priority).toMatch(/positive/i)
  })

  it('fails when priority is negative', () => {
    const result = validateTodoForm({ name: 'Task', priority: -5, status: TodoStatus.NotStarted }, [])
    expect(result.valid).toBe(false)
    expect(result.errors.priority).toMatch(/positive/i)
  })

  it('fails when priority is a float', () => {
    const result = validateTodoForm({ name: 'Task', priority: 1.5, status: TodoStatus.NotStarted }, [])
    expect(result.valid).toBe(false)
    expect(result.errors.priority).toMatch(/whole/i)
  })

  it('passes with priority = 1', () => {
    const result = validateTodoForm({ name: 'Task', priority: 1, status: TodoStatus.NotStarted }, [])
    expect(result.valid).toBe(true)
  })

  it('collects multiple errors simultaneously', () => {
    const result = validateTodoForm({ name: '', priority: -1, status: TodoStatus.NotStarted }, [])
    expect(result.valid).toBe(false)
    expect(Object.keys(result.errors).length).toBeGreaterThanOrEqual(2)
  })
})
