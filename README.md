# TODO Application

Full-stack task manager: **React + TypeScript + Redux** frontend, **ASP.NET Core 8** backend, in-memory storage. No Entity Framework.

---

## Project Structure

```
todo-app/
├── backend/
│   ├── TodoApp.sln
│   ├── TodoApi/                    # ASP.NET Core Web API
│   │   ├── Controllers/
│   │   │   └── TodosController.cs
│   │   ├── Models/
│   │   │   ├── TodoItem.cs
│   │   │   ├── TodoDtos.cs
│   │   │   └── ValidationResult.cs
│   │   ├── Repositories/
│   │   │   ├── ITodoRepository.cs
│   │   │   └── InMemoryTodoRepository.cs   ← ConcurrentDictionary, no EF
│   │   ├── Services/
│   │   │   ├── ITodoService.cs
│   │   │   └── TodoService.cs              ← all business/validation logic
│   │   └── Program.cs
│   └── TodoApi.Tests/              # xUnit + Moq + FluentAssertions
│       ├── InMemoryTodoRepositoryTests.cs
│       ├── TodoServiceTests.cs
│       └── TodosControllerIntegrationTests.cs  ← WebApplicationFactory
│
└── frontend/
    ├── src/
    │   ├── api/todoApi.ts           # fetch wrapper
    │   ├── components/
    │   │   ├── TodoForm.tsx
    │   │   ├── TodoList.tsx
    │   │   └── TodoRow.tsx
    │   ├── hooks/redux.ts
    │   ├── store/
    │   │   ├── index.ts
    │   │   └── todosSlice.ts        # Redux Toolkit slice + async thunks
    │   ├── types/todo.ts
    │   └── utils/validation.ts      # client-side validation
    ├── e2e/todo.spec.ts             # Playwright integration tests
    └── src/__tests__/               # Vitest unit tests
        ├── validation.test.ts
        ├── todosSlice.test.ts
        └── components/__tests__/
            ├── TodoForm.test.tsx
            └── TodoList.test.tsx
```

---

## Quick Start

### Backend

**Requirements:** .NET 8 SDK

```bash
cd backend
dotnet restore
dotnet run --project TodoApi
# API running at http://localhost:5000
# Swagger UI at http://localhost:5000/swagger
```

**Run backend tests:**
```bash
cd backend
dotnet test --logger "console;verbosity=normal"
```

### Frontend

**Requirements:** Node.js 18+

```bash
cd frontend
npm install
npm run dev
# App running at http://localhost:5173
```

**Run Vitest unit tests:**
```bash
npm test
# or with coverage:
npm run test:coverage
```

**Run Playwright integration tests:**
```bash
# Requires both backend + frontend running
npx playwright install chromium
npx playwright test
```

---

## API Reference

| Method | Endpoint             | Description                        |
|--------|----------------------|------------------------------------|
| GET    | `/api/todos`         | List all tasks (sorted by priority)|
| GET    | `/api/todos/{id}`    | Get single task                    |
| POST   | `/api/todos`         | Create a task                      |
| PUT    | `/api/todos/{id}`    | Update a task                      |
| DELETE | `/api/todos/{id}`    | Delete (completed tasks only)      |

### Create / Update body
```json
{
  "name": "My Task",
  "priority": 1,
  "status": "NotStarted"
}
```
Status values: `NotStarted` | `InProgress` | `Completed`

### Error response
```json
{
  "message": "Validation failed.",
  "errors": [
    { "field": "name", "message": "A task named 'X' already exists." }
  ]
}
```

---

## Validation Rules

| Rule | Client | Server |
|------|--------|--------|
| Name is required | ✅ | ✅ |
| Name ≤ 200 characters | ✅ | ✅ |
| Name must be unique (case-insensitive) | ✅ | ✅ |
| Priority must be a positive integer | ✅ | ✅ |
| Status must be valid enum | ✅ | ✅ |
| Only completed tasks can be deleted | ✅ (button disabled) | ✅ |

Business rules live in `TodoService.cs` (backend) and `validation.ts` (frontend). Both are designed for easy extension.

---

## Design Decisions

- **No Entity Framework** — `InMemoryTodoRepository` uses `ConcurrentDictionary<Guid, TodoItem>` (thread-safe)
- **Service layer** — all validation and business rules isolated in `TodoService`, not controllers
- **Redux Toolkit** — async thunks for API calls, slice for state; typed with `RootState` / `AppDispatch`
- **Dual validation** — client validates on blur + submit for fast UX; server re-validates every request
- **Extensibility** — `ValidateDto()` in the service and `validateTodoForm()` in the frontend are both single extension points for future rules

---

## Test Coverage

### Backend (xUnit)
- `InMemoryTodoRepositoryTests` — 10 tests covering CRUD and ordering
- `TodoServiceTests` — 8 tests covering validation, duplicate detection, delete guard
- `TodosControllerIntegrationTests` — 8 tests using `WebApplicationFactory<Program>` (real HTTP)

### Frontend (Vitest)
- `validation.test.ts` — 11 tests covering all validation rules
- `todosSlice.test.ts` — 9 tests covering Redux async thunks and state
- `TodoForm.test.tsx` — 9 tests covering form behaviour, errors, callbacks
- `TodoList.test.tsx` — 9 tests covering rendering, sorting, delete guard

### Integration (Playwright)
- 7 end-to-end scenarios covering full user flows
