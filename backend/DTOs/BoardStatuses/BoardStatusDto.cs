namespace TaskBoard.Api.DTOs.BoardStatuses;

public class BoardStatusDto
{
    public int Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public string Color { get; set; } = string.Empty;

    public int Position { get; set; }

    public int ProjectId { get; set; }
}