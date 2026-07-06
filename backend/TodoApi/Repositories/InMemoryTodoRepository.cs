using System.Collections.Concurrent;
using TodoApi.Models;

namespace TodoApi.Repositories;

public class InMemoryTodoRepository : ITodoRepository
{
    private readonly ConcurrentDictionary<Guid, TodoItem> _store = new();

    public IEnumerable<TodoItem> GetAll() =>
        _store.Values.OrderBy(t => t.Priority).ThenBy(t => t.CreatedAt);

    public TodoItem? GetById(Guid id) =>
        _store.TryGetValue(id, out var item) ? item : null;

    public TodoItem Add(TodoItem item)
    {
        item.Id = Guid.NewGuid();
        item.CreatedAt = DateTime.UtcNow;
        item.UpdatedAt = DateTime.UtcNow;
        _store[item.Id] = item;
        return item;
    }

    public TodoItem? Update(Guid id, TodoItem updated)
    {
        if (!_store.TryGetValue(id, out var existing))
            return null;

        existing.Name = updated.Name;
        existing.Priority = updated.Priority;
        existing.Status = updated.Status;
        existing.UpdatedAt = DateTime.UtcNow;
        return existing;
    }

    public bool Delete(Guid id) => _store.TryRemove(id, out _);

    public bool ExistsByName(string name, Guid? excludeId = null) =>
        _store.Values.Any(t =>
            string.Equals(t.Name, name, StringComparison.OrdinalIgnoreCase) &&
            t.Id != excludeId);
}
