using Microsoft.EntityFrameworkCore;
using TaskBoard.Api.Data;
using TaskBoard.Api.DTOs.BoardStatuses;
using TaskBoard.Api.Exceptions;
using TaskBoard.Api.Models;

namespace TaskBoard.Api.Services;

public class BoardStatusService
{
    private readonly ApplicationDbContext _context;

    public BoardStatusService(ApplicationDbContext context)
    {
        _context = context;
    }

    private static BoardStatusDto MapToDto(BoardStatus status)
    {
        return new BoardStatusDto
        {
            Id = status.Id,
            Name = status.Name,
            Color = status.Color,
            Position = status.Position,
            ProjectId = status.ProjectId
        };
    }

    private async Task EnsureProjectExistsAsync(int projectId)
    {
        var exists = await _context.Projects
            .AnyAsync(p => p.Id == projectId);

        if (!exists)
        {
            throw new NotFoundException(
                $"Project with ID {projectId} was not found."
            );
        }
    }

    private async Task<BoardStatus> FindStatusAsync(
        int projectId,
        int id)
    {
        var status = await _context.BoardStatuses
            .FirstOrDefaultAsync(s =>
                s.Id == id && s.ProjectId == projectId);

        return status ?? throw new NotFoundException(
            $"Status with ID {id} was not found in project {projectId}."
        );
    }

    public async Task<List<BoardStatusDto>> GetAllAsync(
    int projectId)
    {
        await EnsureProjectExistsAsync(projectId);

        return await _context.BoardStatuses
            .Where(s => s.ProjectId == projectId)
            .OrderBy(s => s.Position)
            .Select(s => new BoardStatusDto
            {
                Id = s.Id,
                Name = s.Name,
                Color = s.Color,
                Position = s.Position,
                ProjectId = s.ProjectId
            })
            .ToListAsync();
    }

    public async Task<BoardStatusDto> GetByIdAsync(
    int projectId,
    int id)
    {
        var status = await FindStatusAsync(projectId, id);

        return MapToDto(status);
    }

    public async Task<BoardStatusDto> CreateAsync(
    int projectId,
    CreateBoardStatusDto dto)
    {
        await EnsureProjectExistsAsync(projectId);

        var name = dto.Name.Trim();

        var nameExists = await _context.BoardStatuses
            .AnyAsync(s =>
                s.ProjectId == projectId &&
                s.Name.ToLower() == name.ToLower());

        if (nameExists)
        {
            throw new ConflictException(
                $"Status with name '{name}' already exists."
            );
        }

        var maxPosition = await _context.BoardStatuses
            .Where(s => s.ProjectId == projectId)
            .MaxAsync(s => (int?)s.Position) ?? -1;

        var status = new BoardStatus
        {
            Name = name,
            Color = dto.Color,
            Position = maxPosition + 1,
            ProjectId = projectId
        };

        _context.BoardStatuses.Add(status);

        await _context.SaveChangesAsync();

        return MapToDto(status);
    }

    public async Task<BoardStatusDto> UpdateAsync(
    int projectId,
    int id,
    UpdateBoardStatusDto dto)
    {
        var status = await FindStatusAsync(projectId, id);

        var name = dto.Name.Trim();

        var nameExists = await _context.BoardStatuses
            .AnyAsync(s =>
                s.ProjectId == projectId &&
                s.Id != id &&
                s.Name.ToLower() == name.ToLower());

        if (nameExists)
        {
            throw new ConflictException(
                $"Status with name '{name}' already exists."
            );
        }

        status.Name = name;
        status.Color = dto.Color;

        await _context.SaveChangesAsync();

        return MapToDto(status);
    }

    public async Task DeleteAsync(int projectId, int id)
    {
        var status = await FindStatusAsync(projectId, id);

        var hasTasks = await _context.Tasks
            .AnyAsync(t => t.BoardStatusId == id);

        if (hasTasks)
        {
            throw new ConflictException(
                "Cannot delete a status containing tasks."
            );
        }

        var statuses = await _context.BoardStatuses
            .Where(s => s.ProjectId == projectId && s.Id != id)
            .OrderBy(s => s.Position)
            .ToListAsync();

        if (statuses.Count == 0)
        {
            throw new ConflictException(
                "A project must have at least one status."
            );
        }

        _context.BoardStatuses.Remove(status);

        for (var i = 0; i < statuses.Count; i++)
        {
            statuses[i].Position = i;
        }

        await _context.SaveChangesAsync();
    }


    public async Task<List<BoardStatusDto>> ReorderAsync(
    int projectId,
    ReorderBoardStatusesDto dto)
    {
        await EnsureProjectExistsAsync(projectId);

        var statuses = await _context.BoardStatuses
            .Where(s => s.ProjectId == projectId)
            .ToListAsync();

        var existingIds = statuses
            .Select(s => s.Id)
            .ToHashSet();

        if (dto.StatusIds.Count != statuses.Count ||
            !existingIds.SetEquals(dto.StatusIds))
        {
            throw new ArgumentException(
                "Status IDs must match all statuses in the project."
            );
        }

        var statusMap = statuses.ToDictionary(s => s.Id);

        for (var i = 0; i < dto.StatusIds.Count; i++)
        {
            var statusId = dto.StatusIds[i];

            statusMap[statusId].Position = i;
        }

        await _context.SaveChangesAsync();

        return statuses
            .OrderBy(s => s.Position)
            .Select(MapToDto)
            .ToList();
    }
}