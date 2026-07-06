import { TodoStatus, type TodoItem } from '../types/todo'
import { normalizeStatus, todoStatusLabel } from '../utils/status'

interface Props {
  task: TodoItem
  onEdit: (task: TodoItem) => void
  onDelete: (task: TodoItem) => void
}

const STATUS_CLASS: Record<TodoStatus, string> = {
  [TodoStatus.NotStarted]: 'badge-gray',
  [TodoStatus.InProgress]: 'badge-blue',
  [TodoStatus.Completed]: 'badge-green',
}

export function TodoRow({ task, onEdit, onDelete }: Props) {
  const statusValue = normalizeStatus(task.status)
  const isCompleted = statusValue === TodoStatus.Completed
  const statusLabel = todoStatusLabel(task.status)
  
  return (
    <tr className={isCompleted ? 'row-completed' : ''}>
      <td className="col-name">
        <span className={isCompleted ? 'strikethrough' : ''}>{task.name}</span>
      </td>
      <td className="col-priority">{task.priority}</td>
      <td className="col-status">
        <span className={`badge ${STATUS_CLASS[statusValue] ?? ''}`}>
          {statusLabel}
        </span>
      </td>
      <td className="col-actions">
        <button
          className="btn btn-sm btn-secondary"
          onClick={() => onEdit(task)}
          aria-label={`Edit ${task.name}`}
        >
          Edit
        </button>
        <button
          className={`btn btn-sm ${isCompleted ? 'btn-danger' : 'btn-disabled'}`}
          onClick={() => isCompleted && onDelete(task)}
          disabled={!isCompleted}
          title={isCompleted ? 'Delete task' : 'Only completed tasks can be deleted'}
          aria-label={`Delete ${task.name}`}
        >
          Delete
        </button>
      </td>
    </tr>
  )
}
