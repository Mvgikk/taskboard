using System.ComponentModel.DataAnnotations;

namespace TaskBoard.Api.DTOs.BoardStatuses;

public class ReorderBoardStatusesDto
{
    [Required]
    [MinLength(1)]
    public List<int> StatusIds { get; set; } = new();
}