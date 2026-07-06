using TodoApi.Models;

namespace TodoApi.Repositories;

public interface ITodoRepository
{
    IEnumerable<TodoItem> GetAll();
    TodoItem? GetById(Guid id);
    TodoItem Add(TodoItem item);
    TodoItem? Update(Guid id, TodoItem item);
    bool Delete(Guid id);
    bool ExistsByName(string name, Guid? excludeId = null);
}
