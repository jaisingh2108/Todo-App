import { useState, useEffect } from 'react'
import { TodoItem, TodoStatus, CreateTodoDto } from '../types/todo'
import { validateTodoForm } from '../utils/validation'
import { normalizeStatus } from '../utils/status'

interface Props {
  existingTasks: TodoItem[]
  editingTask?: TodoItem | null
  onSubmit: (dto: CreateTodoDto) => void
  onCancel: () => void
  serverErrors?: Record<string, string>
}

const EMPTY: CreateTodoDto = { name: '', priority: 1, status: 0 }


export function TodoForm({ existingTasks, editingTask, onSubmit, onCancel, serverErrors }: Props) {
  const [form, setForm] = useState<CreateTodoDto>(EMPTY)
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (editingTask) {
      setForm({
        name: editingTask.name,
        priority: editingTask.priority,
        status: normalizeStatus(editingTask.status),
      })
    } else {
      setForm(EMPTY)
    }
    setTouched({})
    setClientErrors({})
  }, [editingTask])

  const validate = (current: CreateTodoDto) => {
    const result = validateTodoForm(current, existingTasks, editingTask?.id)
    setClientErrors(result.errors)
    return result.valid
  }

  const handleChange = <K extends keyof CreateTodoDto>(field: K, value: CreateTodoDto[K]) => {
    const updated = { ...form, [field]: value }
    setForm(updated)
    if (touched[field]) validate(updated)
  }

  const handleBlur = (field: string) => {
    setTouched((t) => ({ ...t, [field]: true }))
    validate(form)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setTouched({ name: true, priority: true, status: true })
    if (validate(form)) {
      onSubmit({ ...form, name: form.name.trim() })
    }
  }

  // Merge server + client errors (server takes precedence after submit)
  const errors = { ...clientErrors, ...serverErrors }

  return (
    <form onSubmit={handleSubmit} className="todo-form" noValidate>
      <h2>{editingTask ? 'Edit Task' : 'New Task'}</h2>

      <div className="field">
        <label htmlFor="name">Task Name *</label>
        <input
          id="name"
          type="text"
          value={form.name}
          onChange={(e) => handleChange('name', e.target.value)}
          onBlur={() => handleBlur('name')}
          placeholder="Enter task name"
          aria-describedby={errors.name ? 'name-error' : undefined}
          aria-invalid={!!errors.name}
          className={errors.name ? 'input-error' : ''}
          maxLength={200}
        />
        {errors.name && <span id="name-error" className="error-msg" role="alert">{errors.name}</span>}
      </div>

      <div className="field">
        <label htmlFor="priority">Priority *</label>
        <input
          id="priority"
          type="number"
          min={1}
          value={form.priority}
          onChange={(e) => handleChange('priority', parseInt(e.target.value, 10) || 0)}
          onBlur={() => handleBlur('priority')}
          aria-describedby={errors.priority ? 'priority-error' : undefined}
          aria-invalid={!!errors.priority}
          className={errors.priority ? 'input-error' : ''}
        />
        {errors.priority && <span id="priority-error" className="error-msg" role="alert">{errors.priority}</span>}
      </div>

      <div className="field">
        <label htmlFor="status">Status *</label>
        <select
          id="status"
          value={form.status}
          onChange={(e) => handleChange('status', Number(e.target.value) as TodoStatus)}
          onBlur={() => handleBlur('status')}
          className={errors.status ? 'input-error' : ''}
        >
          <option value={TodoStatus.NotStarted}>Not Started</option>
          <option value={TodoStatus.InProgress}>In Progress</option>
          <option value={TodoStatus.Completed}>Completed</option>
        </select>
        {errors.status && <span className="error-msg" role="alert">{errors.status}</span>}
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          {editingTask ? 'Save Changes' : 'Add Task'}
        </button>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}
