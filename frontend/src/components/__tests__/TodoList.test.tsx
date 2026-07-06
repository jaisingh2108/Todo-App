import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { TodoList } from '../TodoList'
import { TodoRow } from '../TodoRow'
import { TodoStatus, type TodoItem } from '../../types/todo'

const makeTask = (overrides: Partial<TodoItem> = {}): TodoItem => ({
  id: '1',
  name: 'Sample Task',
  priority: 1,
  status: TodoStatus.NotStarted,
  createdAt: '',
  updatedAt: '',
  ...overrides,
})

describe('TodoList', () => {
  it('shows empty state when no tasks', () => {
    render(<TodoList tasks={[]} onEdit={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument()
  })

  it('renders a table with tasks', () => {
    render(<TodoList tasks={[makeTask()]} onEdit={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(screen.getByText('Sample Task')).toBeInTheDocument()
  })

  it('renders multiple tasks sorted by priority', () => {
    const tasks = [
      makeTask({ id: '1', name: 'Low Priority', priority: 5 }),
      makeTask({ id: '2', name: 'High Priority', priority: 1 }),
    ]
    render(<TodoList tasks={tasks} onEdit={vi.fn()} onDelete={vi.fn()} />)
    const rows = screen.getAllByRole('row').slice(1) // skip header
    expect(rows[0]).toHaveTextContent('High Priority')
    expect(rows[1]).toHaveTextContent('Low Priority')
  })
})

describe('TodoRow', () => {
  it('renders task name, priority, and status badge', () => {
    render(
      <table><tbody>
        <TodoRow task={makeTask({ status: TodoStatus.InProgress })} onEdit={vi.fn()} onDelete={vi.fn()} />
      </tbody></table>
    )
    expect(screen.getByText('Sample Task')).toBeInTheDocument()
    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.getByText('In Progress')).toBeInTheDocument()
  })

  it('calls onEdit when Edit button clicked', () => {
    const onEdit = vi.fn()
    const task = makeTask()
    render(<table><tbody><TodoRow task={task} onEdit={onEdit} onDelete={vi.fn()} /></tbody></table>)
    fireEvent.click(screen.getByRole('button', { name: /edit/i }))
    expect(onEdit).toHaveBeenCalledWith(task)
  })

  it('Delete button is disabled for non-completed tasks', () => {
    render(
      <table><tbody>
        <TodoRow task={makeTask({ status:  TodoStatus.NotStarted})} onEdit={vi.fn()} onDelete={vi.fn()} />
      </tbody></table>
    )
    expect(screen.getByRole('button', { name: /delete/i })).toBeDisabled()
  })

  it('Delete button is enabled for completed tasks', () => {
    render(
      <table><tbody>
        <TodoRow task={makeTask({ status: TodoStatus.Completed })} onEdit={vi.fn()} onDelete={vi.fn()} />
      </tbody></table>
    )
    expect(screen.getByRole('button', { name: /delete/i })).not.toBeDisabled()
  })

  it('calls onDelete when deleting a completed task', () => {
    const onDelete = vi.fn()
    const task = makeTask({ status: TodoStatus.Completed})
    render(<table><tbody><TodoRow task={task} onEdit={vi.fn()} onDelete={onDelete} /></tbody></table>)
    fireEvent.click(screen.getByRole('button', { name: /delete/i }))
    expect(onDelete).toHaveBeenCalledWith(task)
  })

  it('applies strikethrough style for completed tasks', () => {
    render(
      <table><tbody>
        <TodoRow task={makeTask({ status: TodoStatus.Completed })} onEdit={vi.fn()} onDelete={vi.fn()} />
      </tbody></table>
    )
    expect(screen.getByText('Sample Task')).toHaveClass('strikethrough')
  })
})
