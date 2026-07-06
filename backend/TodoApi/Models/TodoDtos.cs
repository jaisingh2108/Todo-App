using System.ComponentModel.DataAnnotations;

namespace TodoApi.Models;

public class CreateTodoDto
{
    [Required(ErrorMessage = "Name is required.")]
    [StringLength(200, MinimumLength = 1, ErrorMessage = "Name must be between 1 and 200 characters.")]
    public string Name { get; set; } = string.Empty;

    [Range(1, int.MaxValue, ErrorMessage = "Priority must be a positive integer.")]
    public int Priority { get; set; } = 1;

    public TodoStatus Status { get; set; } = TodoStatus.NotStarted;
}

public class UpdateTodoDto
{
    [Required(ErrorMessage = "Name is required.")]
    [StringLength(200, MinimumLength = 1, ErrorMessage = "Name must be between 1 and 200 characters.")]
    public string Name { get; set; } = string.Empty;

    [Range(1, int.MaxValue, ErrorMessage = "Priority must be a positive integer.")]
    public int Priority { get; set; }

    public TodoStatus Status { get; set; }
}

public class TodoItemDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public int Priority { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
