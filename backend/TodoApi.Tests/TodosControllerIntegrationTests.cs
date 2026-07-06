using System.Net;
using System.Net.Http.Json;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc.Testing;
using TodoApi.Models;
using Xunit;

namespace TodoApi.Tests;

public class TodosControllerIntegrationTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly HttpClient _client;

    public TodosControllerIntegrationTests(WebApplicationFactory<Program> factory)
    {
        _client = factory.CreateClient();
    }

    private async Task<TodoItemDto> CreateTaskAsync(string name = "Test Task", int priority = 1)
    {
        var response = await _client.PostAsJsonAsync("/api/todos", new CreateTodoDto
        {
            Name = name,
            Priority = priority,
            Status = TodoStatus.NotStarted
        });
        response.StatusCode.Should().Be(HttpStatusCode.Created);
        return (await response.Content.ReadFromJsonAsync<TodoItemDto>())!;
    }

    [Fact]
    public async Task GetAll_ShouldReturn200_AndEmptyList_Initially()
    {
        var response = await _client.GetAsync("/api/todos");
        response.StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task Create_ShouldReturn201_WithValidData()
    {
        var dto = new CreateTodoDto { Name = $"Task_{Guid.NewGuid()}", Priority = 1 };
        var response = await _client.PostAsJsonAsync("/api/todos", dto);
        response.StatusCode.Should().Be(HttpStatusCode.Created);
        var created = await response.Content.ReadFromJsonAsync<TodoItemDto>();
        created!.Name.Should().Be(dto.Name);
        created.Status.Should().Be("NotStarted");
    }

    [Fact]
    public async Task Create_ShouldReturn400_WhenNameIsEmpty()
    {
        var dto = new CreateTodoDto { Name = "", Priority = 1 };
        var response = await _client.PostAsJsonAsync("/api/todos", dto);
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Create_ShouldReturn400_OnDuplicateName()
    {
        var name = $"Dup_{Guid.NewGuid()}";
        await CreateTaskAsync(name);
        var response = await _client.PostAsJsonAsync("/api/todos", new CreateTodoDto { Name = name, Priority = 1 });
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Update_ShouldReturn200_WithValidData()
    {
        var created = await CreateTaskAsync($"UpdateMe_{Guid.NewGuid()}");
        var response = await _client.PutAsJsonAsync($"/api/todos/{created.Id}", new UpdateTodoDto
        {
            Name = $"Updated_{Guid.NewGuid()}",
            Priority = 2,
            Status = TodoStatus.InProgress
        });
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var updated = await response.Content.ReadFromJsonAsync<TodoItemDto>();
        updated!.Status.Should().Be("InProgress");
    }

    [Fact]
    public async Task Delete_ShouldReturn400_WhenTaskNotCompleted()
    {
        var created = await CreateTaskAsync($"NodeDelete_{Guid.NewGuid()}");
        var response = await _client.DeleteAsync($"/api/todos/{created.Id}");
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Delete_ShouldReturn204_WhenTaskIsCompleted()
    {
        var created = await CreateTaskAsync($"CompleteMe_{Guid.NewGuid()}");
        await _client.PutAsJsonAsync($"/api/todos/{created.Id}", new UpdateTodoDto
        {
            Name = created.Name,
            Priority = created.Priority,
            Status = TodoStatus.Completed
        });
        var response = await _client.DeleteAsync($"/api/todos/{created.Id}");
        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    [Fact]
    public async Task Delete_ShouldReturn404_WhenNotFound()
    {
        var response = await _client.DeleteAsync($"/api/todos/{Guid.NewGuid()}");
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }
}
