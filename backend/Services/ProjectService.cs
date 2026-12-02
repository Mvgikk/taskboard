using Microsoft.EntityFrameworkCore;
using TaskBoard.Api.Data;
using TaskBoard.Api.DTOs.Projects;
using TaskBoard.Api.Exceptions;
using TaskBoard.Api.Models;

namespace TaskBoard.Api.Services;

public class ProjectService
{
    private readonly ApplicationDbContext _context;

    public ProjectService(ApplicationDbContext context)
    {
        _context = context;
    }

    private static ProjectDto MapToDto(Project project)
    {
        return new ProjectDto
        {
            Id = project.Id,
            Name = project.Name,
            Key = project.Key,
            Description = project.Description,
            CreatedAt = project.CreatedAt
        };
    }

    public async Task<List<ProjectDto>> GetAllAsync()
    {
        return await _context.Projects
            .Select(p => new ProjectDto
            {
                Id = p.Id,
                Name = p.Name,
                Key = p.Key,
                Description = p.Description,
                CreatedAt = p.CreatedAt
            })
            .ToListAsync();
    }

    public async Task<ProjectDto?> GetByIdAsync(int id)
    {
        var project = await _context.Projects
            .FirstOrDefaultAsync(p => p.Id == id);

        return project is null
            ? null
            : MapToDto(project);
    }

    public async Task<ProjectDto> CreateAsync(
        CreateProjectDto dto)
    {
        var key = dto.Key.Trim().ToUpperInvariant();

        var keyExists = await _context.Projects
            .AnyAsync(p => p.Key == key);

        if (keyExists)
        {
            throw new ConflictException(
                $"Project with key '{key}' already exists."
            );
        }

        var project = new Project
        {
            Name = dto.Name.Trim(),
            Key = key,
            Description = dto.Description,
            CreatedAt = DateTime.UtcNow,

            Statuses = new List<BoardStatus>
            {
                new BoardStatus
                {
                    Name = "To Do",
                    Color = "#94a3b8",
                    Position = 0
                },
                new BoardStatus
                {
                    Name = "In Progress",
                    Color = "#3b82f6",
                    Position = 1
                },
                new BoardStatus
                {
                    Name = "Done",
                    Color = "#22c55e",
                    Position = 2
                }
            }
        };

        _context.Projects.Add(project);

        await _context.SaveChangesAsync();

        return MapToDto(project);
    }

    public async Task<ProjectDto?> UpdateAsync(
        int id,
        UpdateProjectDto dto)
    {
        var project = await _context.Projects
            .FindAsync(id);

        if (project is null)
        {
            return null;
        }

        var key = dto.Key.Trim().ToUpperInvariant();

        var keyExists = await _context.Projects
            .AnyAsync(p => p.Key == key && p.Id != id);

        if (keyExists)
        {
            throw new ConflictException(
                $"Project with key '{key}' already exists."
            );
        }

        project.Name = dto.Name.Trim();
        project.Key = key;
        project.Description = dto.Description;

        await _context.SaveChangesAsync();

        return MapToDto(project);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var project = await _context.Projects
            .FindAsync(id);

        if (project is null)
        {
            return false;
        }

        _context.Projects.Remove(project);

        await _context.SaveChangesAsync();

        return true;
    }
}