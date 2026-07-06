using FluentAssertions;
using TodoApi.Models;
using TodoApi.Repositories;
using Xunit;

namespace TodoApi.Tests;

public class InMemoryTodoRepositoryTests
{
    private static InMemoryTodoRepository CreateRepo() => new();

    private static TodoItem SampleItem(string name = "Test Task") => new()
    {
        Name = name,
        Priority = 1,
        Status = TodoStatus.NotStarted
    };

    [Fact]
    public void Add_ShouldAssignIdAndReturnItem()
    {
        var repo = CreateRepo();
        var item = repo.Add(SampleItem());
        item.Id.Should().NotBe(Guid.Empty);
        item.Name.Should().Be("Test Task");
    }

    [Fact]
    public void GetAll_ShouldReturnAllItems()
    {
        var repo = CreateRepo();
        repo.Add(SampleItem("A"));
        repo.Add(SampleItem("B"));
        repo.GetAll().Should().HaveCount(2);
    }

    [Fact]
    public void GetById_ShouldReturnItem_WhenExists()
    {
        var repo = CreateRepo();
        var added = repo.Add(SampleItem());
        var found = repo.GetById(added.Id);
        found.Should().NotBeNull();
        found!.Name.Should().Be("Test Task");
    }

    [Fact]
    public void GetById_ShouldReturnNull_WhenNotExists()
    {
        var repo = CreateRepo();
        repo.GetById(Guid.NewGuid()).Should().BeNull();
    }

    [Fact]
    public void Update_ShouldModifyItem()
    {
        var repo = CreateRepo();
        var added = repo.Add(SampleItem());
        var updated = repo.Update(added.Id, new TodoItem
        {
            Name = "Updated",
            Priority = 2,
            Status = TodoStatus.InProgress
        });
        updated.Should().NotBeNull();
        updated!.Name.Should().Be("Updated");
        updated.Priority.Should().Be(2);
        updated.Status.Should().Be(TodoStatus.InProgress);
    }

    [Fact]
    public void Update_ShouldReturnNull_WhenNotExists()
    {
        var repo = CreateRepo();
        repo.Update(Guid.NewGuid(), new TodoItem { Name = "X" }).Should().BeNull();
    }

    [Fact]
    public void Delete_ShouldRemoveItem()
    {
        var repo = CreateRepo();
        var added = repo.Add(SampleItem());
        repo.Delete(added.Id).Should().BeTrue();
        repo.GetById(added.Id).Should().BeNull();
    }

    [Fact]
    public void Delete_ShouldReturnFalse_WhenNotExists()
    {
        var repo = CreateRepo();
        repo.Delete(Guid.NewGuid()).Should().BeFalse();
    }

    [Fact]
    public void ExistsByName_ShouldReturnTrue_WhenNameExists()
    {
        var repo = CreateRepo();
        var added = repo.Add(SampleItem("Unique Task"));
        repo.ExistsByName("Unique Task").Should().BeTrue();
        repo.ExistsByName("unique task").Should().BeTrue(); // case-insensitive
    }

    [Fact]
    public void ExistsByName_ShouldReturnFalse_WhenExcludingOwnId()
    {
        var repo = CreateRepo();
        var added = repo.Add(SampleItem("Unique Task"));
        repo.ExistsByName("Unique Task", excludeId: added.Id).Should().BeFalse();
    }

    [Fact]
    public void GetAll_ShouldReturnOrderedByPriorityThenCreatedAt()
    {
        var repo = CreateRepo();
        repo.Add(new TodoItem { Name = "Low", Priority = 5 });
        repo.Add(new TodoItem { Name = "High", Priority = 1 });
        repo.Add(new TodoItem { Name = "Mid", Priority = 3 });
        var result = repo.GetAll().ToList();
        result[0].Name.Should().Be("High");
        result[1].Name.Should().Be("Mid");
        result[2].Name.Should().Be("Low");
    }
}
