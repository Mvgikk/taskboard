using System.ComponentModel.DataAnnotations;

namespace TaskBoard.Api.DTOs.Projects;

public class CreateProjectDto
{
    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [MaxLength(10)]
    [RegularExpression("^[A-Za-z][A-Za-z0-9]*$")]
    public string Key { get; set; } = string.Empty;

    [MaxLength(1000)]
    public string? Description { get; set; }
}