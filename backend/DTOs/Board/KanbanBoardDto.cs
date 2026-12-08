using TaskBoard.Api.DTOs.Projects;

namespace TaskBoard.Api.DTOs.Board;

public class KanbanBoardDto
{
    public ProjectDto Project { get; set; } = null!;

    public List<BoardColumnDto> Columns { get; set; } = new();
}