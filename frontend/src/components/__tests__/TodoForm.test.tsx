import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TodoForm } from '../TodoForm'
import { TodoStatus, type TodoItem } from '../../types/todo'

const mockTasks: TodoItem[] = [
  { id: '1', name: 'Existing Task', priority: 1, status: TodoStatus.InProgress, createdAt: '', updatedAt: '' },
]

describe('TodoForm', () => {
  it('renders all fields', () => {
    render(<TodoForm existingTasks={[]} onSubmit={vi.fn()} onCancel={vi.fn()} />)
    expect(screen.getByLabelText(/task name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/priority/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/status/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /add task/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument()
  })

  it('shows "Edit Task" heading when editingTask is provided', () => {
    render(
      <TodoForm
        existingTasks={[]}
        editingTask={mockTasks[0]}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
      />
    )
    expect(screen.getByRole('heading', { name: /edit task/i })).toBeInTheDocument()
    expect(screen.getByDisplayValue('Existing Task')).toBeInTheDocument()
  })

  it('shows name error when submitting empty name', async () => {
    render(<TodoForm existingTasks={[]} onSubmit={vi.fn()} onCancel={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: /add task/i }))
    await waitFor(() => {
      expect(screen.getByText(/name is required/i)).toBeInTheDocument()
    })
  })

  it('shows duplicate name error', async () => {
    const user = userEvent.setup()
    render(<TodoForm existingTasks={mockTasks} onSubmit={vi.fn()} onCancel={vi.fn()} />)
    await user.type(screen.getByLabelText(/task name/i), 'Existing Task')
    fireEvent.click(screen.getByRole('button', { name: /add task/i }))
    await waitFor(() => {
      expect(screen.getByText(/already exists/i)).toBeInTheDocument()
    })
  })

  it('shows priority error when priority is 0', async () => {
    const user = userEvent.setup()
    render(<TodoForm existingTasks={[]} onSubmit={vi.fn()} onCancel={vi.fn()} />)
    await user.clear(screen.getByLabelText(/priority/i))
    await user.type(screen.getByLabelText(/priority/i), '0')
    fireEvent.click(screen.getByRole('button', { name: /add task/i }))
    await waitFor(() => {
      expect(screen.getByText(/positive/i)).toBeInTheDocument()
    })
  })

  it('calls onSubmit with trimmed name when form is valid', async () => {
    const onSubmit = vi.fn()
    const user = userEvent.setup()
    render(<TodoForm existingTasks={[]} onSubmit={onSubmit} onCancel={vi.fn()} />)
    await user.type(screen.getByLabelText(/task name/i), '  Valid Task  ')
    fireEvent.click(screen.getByRole('button', { name: /add task/i }))
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'Valid Task', priority: 1, status: TodoStatus.NotStarted })
      )
    })
  })

  it('calls onCancel when cancel button clicked', () => {
    const onCancel = vi.fn()
    render(<TodoForm existingTasks={[]} onSubmit={vi.fn()} onCancel={onCancel} />)
    fireEvent.click(screen.getByRole('button', { name: /cancel/i }))
    expect(onCancel).toHaveBeenCalledOnce()
  })

  it('displays server-side errors', () => {
    render(
      <TodoForm
        existingTasks={[]}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
        serverErrors={{ name: 'Server says name is taken.' }}
      />
    )
    expect(screen.getByText('Server says name is taken.')).toBeInTheDocument()
  })

  it('resets form when editingTask changes to null', async () => {
    const { rerender } = render(
      <TodoForm existingTasks={[]} editingTask={mockTasks[0]} onSubmit={vi.fn()} onCancel={vi.fn()} />
    )
    expect(screen.getByDisplayValue('Existing Task')).toBeInTheDocument()
    rerender(<TodoForm existingTasks={[]} editingTask={null} onSubmit={vi.fn()} onCancel={vi.fn()} />)
    await waitFor(() => {
      expect(screen.getByLabelText(/task name/i)).toHaveValue('')
    })
  })
})
