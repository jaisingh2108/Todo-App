using FluentAssertions;
using Moq;
using TodoApi.Models;
using TodoApi.Repositories;
using TodoApi.Services;
using Xunit;

namespace TodoApi.Tests;

public class TodoServiceTests
{
    private static (TodoService service, Mock<ITodoRepository> repoMock) CreateService()
    {
        var mock = new Mock<ITodoRepository>();
        return (new TodoService(mock.Object), mock);
    }

    [Fact]
    public void Create_ShouldReturnSuccess_WithValidInput()
    {
        var (service, repo) = CreateService();
        repo.Setup(r => r.ExistsByName("New Task", null)).Returns(false);
        repo.Setup(r => r.Add(It.IsAny<TodoItem>())).Returns(new TodoItem
        {
            Id = Guid.NewGuid(), Name = "New Task", Priority = 1, Status = TodoStatus.NotStarted
        });

        var result = service.Create(new CreateTodoDto { Name = "New Task", Priority = 1 });

        result.Success.Should().BeTrue();
        result.Data.Should().NotBeNull();
        result.Data!.Name.Should().Be("New Task");
    }

    [Fact]
    public void Create_ShouldFail_WhenNameIsEmpty()
    {
        var (service, _) = CreateService();
        var result = service.Create(new CreateTodoDto { Name = "", Priority = 1 });
        result.Success.Should().BeFalse();
        result.Errors.Should().Contain(e => e.Field == "name");
    }

    [Fact]
    public void Create_ShouldFail_WhenPriorityIsZeroOrNegative()
    {
        var (service, _) = CreateService();
        var result = service.Create(new CreateTodoDto { Name = "Task", Priority = 0 });
        result.Success.Should().BeFalse();
        result.Errors.Should().Contain(e => e.Field == "priority");
    }

    [Fact]
    public void Create_ShouldFail_WhenDuplicateName()
    {
        var (service, repo) = CreateService();
        repo.Setup(r => r.ExistsByName("Existing", null)).Returns(true);

        var result = service.Create(new CreateTodoDto { Name = "Existing", Priority = 1 });

        result.Success.Should().BeFalse();
        result.Errors.Should().Contain(e => e.Field == "name" && e.Message.Contains("already exists"));
    }

    [Fact]
    public void Update_ShouldReturnSuccess_WithValidInput()
    {
        var id = Guid.NewGuid();
        var (service, repo) = CreateService();
        repo.Setup(r => r.GetById(id)).Returns(new TodoItem { Id = id, Name = "Old" });
        repo.Setup(r => r.ExistsByName("New Name", id)).Returns(false);
        repo.Setup(r => r.Update(id, It.IsAny<TodoItem>())).Returns(new TodoItem
        {
            Id = id, Name = "New Name", Priority = 2, Status = TodoStatus.InProgress
        });

        var result = service.Update(id, new UpdateTodoDto { Name = "New Name", Priority = 2, Status = TodoStatus.InProgress });

        result.Success.Should().BeTrue();
        result.Data!.Name.Should().Be("New Name");
    }

    [Fact]
    public void Update_ShouldFail_WhenTaskNotFound()
    {
        var (service, repo) = CreateService();
        repo.Setup(r => r.GetById(It.IsAny<Guid>())).Returns((TodoItem?)null);

        var result = service.Update(Guid.NewGuid(), new UpdateTodoDto { Name = "X", Priority = 1 });

        result.Success.Should().BeFalse();
        result.Errors.Should().Contain(e => e.Field == "id");
    }

    [Fact]
    public void Delete_ShouldFail_WhenTaskNotCompleted()
    {
        var id = Guid.NewGuid();
        var (service, repo) = CreateService();
        repo.Setup(r => r.GetById(id)).Returns(new TodoItem
        {
            Id = id, Status = TodoStatus.InProgress
        });

        var result = service.Delete(id);

        result.Success.Should().BeFalse();
        result.Errors.Should().Contain(e => e.Field == "status");
    }

    [Fact]
    public void Delete_ShouldSucceed_WhenTaskIsCompleted()
    {
        var id = Guid.NewGuid();
        var (service, repo) = CreateService();
        repo.Setup(r => r.GetById(id)).Returns(new TodoItem
        {
            Id = id, Status = TodoStatus.Completed
        });
        repo.Setup(r => r.Delete(id)).Returns(true);

        var result = service.Delete(id);

        result.Success.Should().BeTrue();
        repo.Verify(r => r.Delete(id), Times.Once);
    }

    [Fact]
    public void Delete_ShouldFail_WhenTaskNotFound()
    {
        var (service, repo) = CreateService();
        repo.Setup(r => r.GetById(It.IsAny<Guid>())).Returns((TodoItem?)null);

        var result = service.Delete(Guid.NewGuid());

        result.Success.Should().BeFalse();
    }

    [Fact]
    public void GetAll_ShouldMapStatusToString()
    {
        var (service, repo) = CreateService();
        repo.Setup(r => r.GetAll()).Returns(new[]
        {
            new TodoItem { Id = Guid.NewGuid(), Name = "T1", Priority = 1, Status = TodoStatus.Completed }
        });

        var results = service.GetAll().ToList();
        results[0].Status.Should().Be("Completed");
    }
}
