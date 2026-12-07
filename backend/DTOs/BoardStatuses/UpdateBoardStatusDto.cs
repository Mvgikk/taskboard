using System.ComponentModel.DataAnnotations;

namespace TaskBoard.Api.DTOs.BoardStatuses;

public class UpdateBoardStatusDto
{
    [Required]
    [MaxLength(50)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [RegularExpression("^#[0-9A-Fa-f]{6}$")]
    public string Color { get; set; } = string.Empty;
}