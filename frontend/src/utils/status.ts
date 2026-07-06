import { TodoStatus } from '../types/todo'

export const TODO_STATUS_LABELS: Record<TodoStatus, string> = {
  [TodoStatus.NotStarted]: 'Not Started',
  [TodoStatus.InProgress]: 'In Progress',
  [TodoStatus.Completed]: 'Completed',
}

export function normalizeStatus(status: TodoStatus | string): TodoStatus {
  if (typeof status === 'number') return status

  switch (status) {
    case 'NotStarted':
    case '0':
      return TodoStatus.NotStarted
    case 'InProgress':
    case '1':
      return TodoStatus.InProgress
    case 'Completed':
    case '2':
      return TodoStatus.Completed
    default:
      return TodoStatus.NotStarted
  }
}

export function todoStatusLabel(status: TodoStatus | string): string {
  return TODO_STATUS_LABELS[normalizeStatus(status)] ?? 'Unknown'
}
