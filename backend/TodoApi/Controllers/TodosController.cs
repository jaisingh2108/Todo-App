using Microsoft.AspNetCore.Mvc;
using TodoApi.Models;
using TodoApi.Services;

namespace TodoApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TodosController : ControllerBase
{
    private readonly ITodoService _service;

    public TodosController(ITodoService service) => _service = service;

    /// <summary>GET /api/todos — List all tasks</summary>
    [HttpGet]
    public IActionResult GetAll() => Ok(_service.GetAll());

    /// <summary>GET /api/todos/{id} — Get single task</summary>
    [HttpGet("{id:guid}")]
    public IActionResult GetById(Guid id)
    {
        var item = _service.GetById(id);
        return item == null ? NotFound() : Ok(item);
    }

    /// <summary>POST /api/todos — Create a task</summary>
    [HttpPost]
    public IActionResult Create([FromBody] CreateTodoDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(BuildModelStateError());

        var result = _service.Create(dto);
        if (!result.Success)
            return BadRequest(new ApiErrorResponse { Message = "Validation failed.", Errors = result.Errors! });

        return CreatedAtAction(nameof(GetById), new { id = result.Data!.Id }, result.Data);
    }

    /// <summary>PUT /api/todos/{id} — Update a task</summary>
    [HttpPut("{id:guid}")]
    public IActionResult Update(Guid id, [FromBody] UpdateTodoDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(BuildModelStateError());

        var result = _service.Update(id, dto);
        if (!result.Success)
        {
            bool notFound = result.Errors?.Any(e => e.Field == "id") == true;
            if (notFound) return NotFound();
            return BadRequest(new ApiErrorResponse { Message = "Validation failed.", Errors = result.Errors! });
        }

        return Ok(result.Data);
    }

    /// <summary>DELETE /api/todos/{id} — Delete a completed task</summary>
    [HttpDelete("{id:guid}")]
    public IActionResult Delete(Guid id)
    {
        var result = _service.Delete(id);
        if (!result.Success)
        {
            bool notFound = result.Errors?.Any(e => e.Field == "id") == true;
            if (notFound) return NotFound();
            return BadRequest(new ApiErrorResponse { Message = "Validation failed.", Errors = result.Errors! });
        }
        return NoContent();
    }

    private ApiErrorResponse BuildModelStateError() => new()
    {
        Message = "Validation failed.",
        Errors = ModelState
            .Where(e => e.Value?.Errors.Count > 0)
            .SelectMany(e => e.Value!.Errors.Select(err => new ApiValidationError
            {
                Field = e.Key.ToLowerInvariant(),
                Message = err.ErrorMessage
            }))
            .ToList()
    };
}
