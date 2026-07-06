//export type TodoStatus = 'NotStarted' | 'InProgress' | 'Completed'
export enum TodoStatus {
    NotStarted = 0,
    InProgress = 1,
    Completed = 2
}

export interface TodoItem {
  id: string
  name: string
  priority: number
  status: TodoStatus
  createdAt: string
  updatedAt: string
}

export interface CreateTodoDto {
  name: string
  priority: number
  status: TodoStatus
}

export interface UpdateTodoDto {
  name: string
  priority: number
  status: TodoStatus
}

export interface ApiValidationError {
  field: string
  message: string
}

export interface ApiErrorResponse {
  message: string
  errors: ApiValidationError[]
}

export interface ValidationResult {
  valid: boolean
  errors: Record<string, string>
}
