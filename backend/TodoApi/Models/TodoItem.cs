namespace TodoApi.Models;

public enum TodoStatus
{
    NotStarted,
    InProgress,
    Completed
}

public class TodoItem
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = string.Empty;
    public int Priority { get; set; }
    public TodoStatus Status { get; set; } = TodoStatus.NotStarted;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
