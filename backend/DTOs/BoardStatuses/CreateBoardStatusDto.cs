using System.ComponentModel.DataAnnotations;

namespace TaskBoard.Api.DTOs.BoardStatuses;

public class CreateBoardStatusDto
{
    [Required]
    [MaxLength(50)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [RegularExpression("^#[0-9A-Fa-f]{6}$")]
    public string Color { get; set; } = "#94a3b8";
}