using TaskBoard.Api.DTOs.Tasks;

namespace TaskBoard.Api.DTOs.Board;

public class BoardColumnDto
{
    public int Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public string Color { get; set; } = string.Empty;

    public int Position { get; set; }

    public List<TaskItemDto> Tasks { get; set; } = new();
}