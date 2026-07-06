using TodoApi.Models;
using TodoApi.Repositories;

namespace TodoApi.Services;

public class TodoService : ITodoService
{
    private readonly ITodoRepository _repo;

    public TodoService(ITodoRepository repo) => _repo = repo;

    public IEnumerable<TodoItemDto> GetAll() =>
        _repo.GetAll().Select(Map);

    public TodoItemDto? GetById(Guid id)
    {
        var item = _repo.GetById(id);
        return item == null ? null : Map(item);
    }

    public ServiceResult<TodoItemDto> Create(CreateTodoDto dto)
    {
        var errors = ValidateDto(dto.Name, dto.Priority);
        if (errors.Count > 0)
            return new ServiceResult<TodoItemDto>(false, null, errors);

        if (_repo.ExistsByName(dto.Name))
            return new ServiceResult<TodoItemDto>(false, null, new List<ApiValidationError>
            {
                new() { Field = "name", Message = $"A task named '{dto.Name}' already exists." }
            });

        var item = _repo.Add(new TodoItem
        {
            Name = dto.Name.Trim(),
            Priority = dto.Priority,
            Status = dto.Status
        });

        return new ServiceResult<TodoItemDto>(true, Map(item));
    }

    public ServiceResult<TodoItemDto> Update(Guid id, UpdateTodoDto dto)
    {
        if (_repo.GetById(id) == null)
            return new ServiceResult<TodoItemDto>(false, null, new List<ApiValidationError>
            {
                new() { Field = "id", Message = "Task not found." }
            });

        var errors = ValidateDto(dto.Name, dto.Priority);
        if (errors.Count > 0)
            return new ServiceResult<TodoItemDto>(false, null, errors);

        if (_repo.ExistsByName(dto.Name, excludeId: id))
            return new ServiceResult<TodoItemDto>(false, null, new List<ApiValidationError>
            {
                new() { Field = "name", Message = $"A task named '{dto.Name}' already exists." }
            });

        var updated = _repo.Update(id, new TodoItem
        {
            Name = dto.Name.Trim(),
            Priority = dto.Priority,
            Status = dto.Status
        });

        return new ServiceResult<TodoItemDto>(true, Map(updated!));
    }

    public ServiceResult<bool> Delete(Guid id)
    {
        var item = _repo.GetById(id);
        if (item == null)
            return new ServiceResult<bool>(false, false, new List<ApiValidationError>
            {
                new() { Field = "id", Message = "Task not found." }
            });

        if (item.Status != TodoStatus.Completed)
            return new ServiceResult<bool>(false, false, new List<ApiValidationError>
            {
                new() { Field = "status", Message = "Only completed tasks can be deleted." }
            });

        _repo.Delete(id);
        return new ServiceResult<bool>(true, true);
    }

    // Extensible validation — add future rules here
    private static List<ApiValidationError> ValidateDto(string name, int priority)
    {
        var errors = new List<ApiValidationError>();

        if (string.IsNullOrWhiteSpace(name))
            errors.Add(new() { Field = "name", Message = "Name is required." });
        else if (name.Trim().Length > 200)
            errors.Add(new() { Field = "name", Message = "Name must not exceed 200 characters." });

        if (priority < 1)
            errors.Add(new() { Field = "priority", Message = "Priority must be a positive integer." });

        return errors;
    }

    private static TodoItemDto Map(TodoItem item) => new()
    {
        Id = item.Id,
        Name = item.Name,
        Priority = item.Priority,
        Status = item.Status.ToString(),
        CreatedAt = item.CreatedAt,
        UpdatedAt = item.UpdatedAt
    };
}
