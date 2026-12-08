using System.ComponentModel.DataAnnotations;
using TaskBoard.Api.Models.Enums;

namespace TaskBoard.Api.DTOs.Tasks;

public class CreateTaskDto
{
    [Required]
    [MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    [MaxLength(5000)]
    public string? Description { get; set; }

    [EnumDataType(typeof(TaskPriority))]
    public TaskPriority Priority { get; set; }
        = TaskPriority.Medium;

    public DateTime? DueDate { get; set; }

    [Range(1, int.MaxValue)]
    public int BoardStatusId { get; set; }
}