using System.ComponentModel.DataAnnotations;
using TaskBoard.Api.Models.Enums;

namespace TaskBoard.Api.Models;

public class TaskItem
{
    public int Id { get; set; }

    [Required]
    [MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    [MaxLength(5000)]
    public string? Description { get; set; }

    public TaskPriority Priority { get; set; }
        = TaskPriority.Medium;

    public DateTime CreatedAt { get; set; }
        = DateTime.UtcNow;

    public DateTime? DueDate { get; set; }

    public int Position { get; set; }

    public int BoardStatusId { get; set; }

    public BoardStatus BoardStatus { get; set; } = null!;
}