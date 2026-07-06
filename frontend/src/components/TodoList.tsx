import type { TodoItem } from '../types/todo'
import { TodoRow } from './TodoRow'

interface Props {
  tasks: TodoItem[]
  onEdit: (task: TodoItem) => void
  onDelete: (task: TodoItem) => void
  emptyMessage?: string
}

export function TodoList({ tasks, onEdit, onDelete, emptyMessage = 'No tasks yet. Add your first task above.' }: Props) {
  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <p>{emptyMessage}</p>
      </div>
    )
  }

  const sorted = [...tasks].sort((a, b) => a.priority - b.priority || a.name.localeCompare(b.name))

  return (
    <div className="table-wrapper">
      <table className="todo-table" aria-label="Task list">
        <thead>
          <tr>
            <th scope="col" className="col-name">Name</th>
            <th scope="col" className="col-priority">Priority</th>
            <th scope="col" className="col-status">Status</th>
            <th scope="col" className="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((task) => (
            <TodoRow key={task.id} task={task} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
