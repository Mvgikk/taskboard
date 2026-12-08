using Microsoft.EntityFrameworkCore;
using TaskBoard.Api.Data;
using TaskBoard.Api.DTOs.Board;
using TaskBoard.Api.DTOs.Projects;
using TaskBoard.Api.DTOs.Tasks;
using TaskBoard.Api.Exceptions;

namespace TaskBoard.Api.Services;

public class BoardService
{
    private readonly ApplicationDbContext _context;

    public BoardService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<KanbanBoardDto> GetBoardAsync(
        int projectId)
    {
        var board = await _context.Projects
            .Where(p => p.Id == projectId)
            .Select(p => new KanbanBoardDto
            {
                Project = new ProjectDto
                {
                    Id = p.Id,
                    Name = p.Name,
                    Key = p.Key,
                    Description = p.Description,
                    CreatedAt = p.CreatedAt
                },

                Columns = p.Statuses
                    .OrderBy(s => s.Position)
                    .ThenBy(s => s.Id)
                    .Select(s => new BoardColumnDto
                    {
                        Id = s.Id,
                        Name = s.Name,
                        Color = s.Color,
                        Position = s.Position,

                        Tasks = s.Tasks
                            .OrderBy(t => t.Position)
                            .ThenBy(t => t.Id)
                            .Select(t => new TaskItemDto
                            {
                                Id = t.Id,
                                Title = t.Title,
                                Description = t.Description,
                                Priority = t.Priority,
                                CreatedAt = t.CreatedAt,
                                DueDate = t.DueDate,
                                Position = t.Position,
                                BoardStatusId = t.BoardStatusId
                            })
                            .ToList()
                    })
                    .ToList()
            })
            .FirstOrDefaultAsync();

        return board ?? throw new NotFoundException(
            $"Project with ID {projectId} was not found."
        );
    }
}