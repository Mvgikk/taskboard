using System.ComponentModel.DataAnnotations;

namespace TaskBoard.Api.DTOs.Tasks;

public class MoveTaskDto
{
    [Range(1, int.MaxValue)]
    public int TargetStatusId { get; set; }

    [Range(0, int.MaxValue)]
    public int Position { get; set; }
}