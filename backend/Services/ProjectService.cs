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

    private async Task<Project> FindProjectAsync(int id)
    {
        var project = await _context.Projects.FindAsync(id);

        return project ?? throw new NotFoundException(
            $"Project with ID {id} was not found."
        );
    }

    public async Task<ProjectDto> GetByIdAsync(int id)
    {
        var project = await FindProjectAsync(id);

        return MapToDto(project);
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

    public async Task<ProjectDto> UpdateAsync(
        int id,
        UpdateProjectDto dto)
    {
        var project = await FindProjectAsync(id);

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

    public async Task DeleteAsync(int id)
    {
        var project = await FindProjectAsync(id);

        _context.Projects.Remove(project);

        await _context.SaveChangesAsync();
    }
}
