using Microsoft.EntityFrameworkCore;
using TaskBoard.Api.Data;
using TaskBoard.Api.DTOs.Tasks;
using TaskBoard.Api.Exceptions;
using TaskBoard.Api.Models;

namespace TaskBoard.Api.Services;

public class TaskService
{
    private readonly ApplicationDbContext _context;

    public TaskService(ApplicationDbContext context)
    {
        _context = context;
    }

    private static TaskItemDto MapToDto(TaskItem task)
    {
        return new TaskItemDto
        {
            Id = task.Id,
            Title = task.Title,
            Description = task.Description,
            Priority = task.Priority,
            CreatedAt = task.CreatedAt,
            DueDate = task.DueDate,
            Position = task.Position,
            BoardStatusId = task.BoardStatusId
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

    private async Task<TaskItem> FindTaskAsync(
        int projectId,
        int id)
    {
        var task = await _context.Tasks
            .FirstOrDefaultAsync(t =>
                t.Id == id &&
                t.BoardStatus.ProjectId == projectId);

        return task ?? throw new NotFoundException(
            $"Task with ID {id} was not found in project {projectId}."
        );
    }

    private async Task EnsureStatusExistsAsync(
        int projectId,
        int statusId)
    {
        var exists = await _context.BoardStatuses
            .AnyAsync(s =>
                s.Id == statusId &&
                s.ProjectId == projectId);

        if (!exists)
        {
            throw new NotFoundException(
                $"Status with ID {statusId} was not found in project {projectId}."
            );
        }
    }

    public async Task<List<TaskItemDto>> GetAllAsync(
    int projectId)
    {
        await EnsureProjectExistsAsync(projectId);

        return await _context.Tasks
            .Where(t => t.BoardStatus.ProjectId == projectId)
            .OrderBy(t => t.BoardStatus.Position)
            .ThenBy(t => t.Position)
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
            .ToListAsync();
    }


    public async Task<TaskItemDto> GetByIdAsync(
        int projectId,
        int id)
    {
        var task = await FindTaskAsync(projectId, id);

        return MapToDto(task);
    }

    public async Task<TaskItemDto> CreateAsync(
        int projectId,
        CreateTaskDto dto)
    {
        await EnsureStatusExistsAsync(
            projectId,
            dto.BoardStatusId
        );

        var maxPosition = await _context.Tasks
            .Where(t => t.BoardStatusId == dto.BoardStatusId)
            .MaxAsync(t => (int?)t.Position) ?? -1;

        var task = new TaskItem
        {
            Title = dto.Title.Trim(),
            Description = dto.Description,
            Priority = dto.Priority,
            DueDate = dto.DueDate,
            CreatedAt = DateTime.UtcNow,
            BoardStatusId = dto.BoardStatusId,
            Position = maxPosition + 1
        };

        _context.Tasks.Add(task);

        await _context.SaveChangesAsync();

        return MapToDto(task);
    }

    public async Task<TaskItemDto> UpdateAsync(
        int projectId,
        int id,
        UpdateTaskDto dto)
    {
        var task = await FindTaskAsync(projectId, id);

        task.Title = dto.Title.Trim();
        task.Description = dto.Description;
        task.Priority = dto.Priority;
        task.DueDate = dto.DueDate;

        await _context.SaveChangesAsync();

        return MapToDto(task);
    }

    public async Task DeleteAsync(int projectId, int id)
    {
        var task = await FindTaskAsync(projectId, id);

        var remainingTasks = await _context.Tasks
            .Where(t =>
                t.BoardStatusId == task.BoardStatusId &&
                t.Id != id)
            .OrderBy(t => t.Position)
            .ThenBy(t => t.Id)
            .ToListAsync();

        _context.Tasks.Remove(task);

        ReindexTasks(remainingTasks);

        await _context.SaveChangesAsync();
    }

    private static void ReindexTasks(List<TaskItem> tasks)
    {
        for (var i = 0; i < tasks.Count; i++)
        {
            tasks[i].Position = i;
        }
    }

    public async Task<TaskItemDto> MoveAsync(
        int projectId,
        int id,
        MoveTaskDto dto)
    {
        var task = await FindTaskAsync(projectId, id);

        await EnsureStatusExistsAsync(
            projectId,
            dto.TargetStatusId
        );

        var sourceStatusId = task.BoardStatusId;

        var sourceTasks = await _context.Tasks
            .Where(t =>
                t.BoardStatusId == sourceStatusId &&
                t.Id != id)
            .OrderBy(t => t.Position)
            .ThenBy(t => t.Id)
            .ToListAsync();

        var targetTasks = sourceStatusId == dto.TargetStatusId
            ? sourceTasks
            : await _context.Tasks
                .Where(t => t.BoardStatusId == dto.TargetStatusId)
                .OrderBy(t => t.Position)
                .ThenBy(t => t.Id)
                .ToListAsync();

        if (dto.Position < 0 || dto.Position > targetTasks.Count)
        {
            throw new ArgumentException(
                "Invalid target position."
            );
        }

        task.BoardStatusId = dto.TargetStatusId;

        targetTasks.Insert(dto.Position, task);

        ReindexTasks(targetTasks);

        if (sourceStatusId != dto.TargetStatusId)
        {
            ReindexTasks(sourceTasks);
        }

        await _context.SaveChangesAsync();

        return MapToDto(task);
    }

}