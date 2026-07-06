import { useEffect, useState } from 'react'
import { TodoForm } from './components/TodoForm'
import { TodoList } from './components/TodoList'
import { useAppDispatch, useAppSelector } from './hooks/redux'
import { fetchTodos, createTodo, updateTodo, deleteTodo, clearApiErrors } from './store/todosSlice'
import type { TodoItem, CreateTodoDto } from './types/todo'

export default function App() {
  const dispatch = useAppDispatch()
  const { items, loading, error, apiErrors } = useAppSelector((s) => s.todos)
  const [editingTask, setEditingTask] = useState<TodoItem | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; msg: string } | null>(null)

  useEffect(() => {
    dispatch(fetchTodos())
  }, [dispatch])

  const notify = (type: 'success' | 'error', msg: string) => {
    setNotification({ type, msg })
    setTimeout(() => setNotification(null), 4000)
  }

  const handleOpenNew = () => {
    setEditingTask(null)
    dispatch(clearApiErrors())
    setShowForm(true)
  }

  const handleEdit = (task: TodoItem) => {
    setEditingTask(task)
    dispatch(clearApiErrors())
    setShowForm(true)
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingTask(null)
    dispatch(clearApiErrors())
  }


  const handleSubmit = async (dto: CreateTodoDto) => {
    let result
    
    if (editingTask) {
      result = await dispatch(updateTodo({ id: editingTask.id, dto }))
    } else {
      result = await dispatch(createTodo(dto))
    }

    if (result.meta.requestStatus === 'fulfilled') {
      notify('success', editingTask ? 'Task updated.' : 'Task created.')
      setShowForm(false)
      setEditingTask(null)
    }
    // errors surfaced via apiErrors in Redux state
  }

  const handleDelete = async (task: TodoItem) => {
    const result = await dispatch(deleteTodo(task.id))
    if (result.meta.requestStatus === 'fulfilled') {
      notify('success', 'Task deleted.')
    } else {
      notify('error', 'Could not delete task.')
    }
  }

  const emptyMessage = items.length === 0
    ? 'No tasks yet. Add your first task above.'
    : 'No tasks yet. Add your first task above.'

  // Convert apiErrors array to field-keyed map for the form
  const serverFieldErrors: Record<string, string> = {}
  if (apiErrors?.errors) {
    for (const e of apiErrors.errors) {
      serverFieldErrors[e.field] = e.message
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Task Manager</h1>
        <p className="subtitle">Keep track of what needs to get done.</p>
      </header>

      <main className="app-main">
        <div className="toolbar">
          <span className="task-count">{items.length} task{items.length !== 1 ? 's' : ''}</span>
          <div className="toolbar-actions">
            {notification && (
              <div className={`toolbar-notification notification notification-${notification.type}`} role="status">
                {notification.msg}
              </div>
            )}

            {error && (
              <div className="toolbar-notification notification notification-error" role="alert">
                {error}
              </div>
            )}

            {!showForm && (
              <button className="btn btn-primary" onClick={handleOpenNew}>
                + New Task
              </button>
            )}
          </div>
        </div>

        {showForm && (
          <div className="form-panel">
            <TodoForm
              existingTasks={items}
              editingTask={editingTask}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
              serverErrors={serverFieldErrors}
            />
          </div>
        )}

        {loading && <div className="loading" aria-live="polite">Loading…</div>}

        <TodoList
          tasks={items}
          onEdit={handleEdit}
          onDelete={handleDelete}
          emptyMessage={emptyMessage}
        />
      </main>
    </div>
  )
}
