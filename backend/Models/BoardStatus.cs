using System.ComponentModel.DataAnnotations;

namespace TaskBoard.Api.Models;

public class BoardStatus
{
    public int Id { get; set; }

    [Required]
    [MaxLength(50)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [MaxLength(7)]
    public string Color { get; set; } = "#94a3b8";

    public int Position { get; set; }

    public int ProjectId { get; set; }

    public Project Project { get; set; } = null!;

    public ICollection<TaskItem> Tasks { get; set; }
        = new List<TaskItem>();
}