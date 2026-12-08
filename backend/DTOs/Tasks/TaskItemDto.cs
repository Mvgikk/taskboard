using TaskBoard.Api.Models.Enums;

namespace TaskBoard.Api.DTOs.Tasks;

public class TaskItemDto
{
    public int Id { get; set; }

    public string Title { get; set; } = string.Empty;

    public string? Description { get; set; }

    public TaskPriority Priority { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime? DueDate { get; set; }

    public int Position { get; set; }

    public int BoardStatusId { get; set; }
}