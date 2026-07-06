namespace TodoApi.Models;

public class ApiValidationError
{
    public string Field { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
}

public class ApiErrorResponse
{
    public string Message { get; set; } = string.Empty;
    public List<ApiValidationError> Errors { get; set; } = new();
}
