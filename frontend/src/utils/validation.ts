import type { CreateTodoDto, ValidationResult, TodoItem } from '../types/todo'

export function validateTodoForm(
  dto: Partial<CreateTodoDto>,
  existingTasks: TodoItem[],
  editingId?: string
): ValidationResult {
  const errors: Record<string, string> = {}

  // Rule 1: Name is required
  if (!dto.name || dto.name.trim().length === 0) {
    errors.name = 'Name is required.'
  } else if (dto.name.trim().length > 200) {
    errors.name = 'Name must not exceed 200 characters.'
  } else {
    // Rule 2: Unique name check
    const duplicate = existingTasks.find(
      (t) =>
        t.name.toLowerCase() === dto.name!.trim().toLowerCase() &&
        t.id !== editingId
    )
    if (duplicate) {
      errors.name = `A task named "${dto.name.trim()}" already exists.`
    }
  }

  // Rule 3: Priority must be a positive integer
  const priorityNum = Number(dto.priority)
  if (dto.priority === undefined || dto.priority === null || dto.priority === ('' as unknown)) {
    errors.priority = 'Priority is required.'
  } else if (!Number.isInteger(priorityNum) || priorityNum < 1) {
    errors.priority = 'Priority must be a positive whole number.'
  }

  // Rule 4: Status is required (always set via select, but guard anyway)
  if (dto.status === undefined || dto.status === null || dto.status === ('' as unknown)) {
    errors.status = 'Status is required.'
  }

  return { valid: Object.keys(errors).length === 0, errors }
}
