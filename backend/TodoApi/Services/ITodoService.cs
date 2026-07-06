using TodoApi.Models;

namespace TodoApi.Services;

public record ServiceResult<T>(bool Success, T? Data, List<ApiValidationError>? Errors = null);

public interface ITodoService
{
    IEnumerable<TodoItemDto> GetAll();
    TodoItemDto? GetById(Guid id);
    ServiceResult<TodoItemDto> Create(CreateTodoDto dto);
    ServiceResult<TodoItemDto> Update(Guid id, UpdateTodoDto dto);
    ServiceResult<bool> Delete(Guid id);
}
