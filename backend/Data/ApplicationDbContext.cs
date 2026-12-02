using Microsoft.EntityFrameworkCore;
using TaskBoard.Api.Models;

namespace TaskBoard.Api.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(
        DbContextOptions<ApplicationDbContext> options
    ) : base(options)
    {
    }

    public DbSet<Project> Projects => Set<Project>();

    public DbSet<BoardStatus> BoardStatuses
        => Set<BoardStatus>();

    public DbSet<TaskItem> Tasks => Set<TaskItem>();

    protected override void OnModelCreating(
        ModelBuilder modelBuilder
    )
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Project>()
            .HasIndex(p => p.Key)
            .IsUnique();

        modelBuilder.Entity<Project>()
            .HasMany(p => p.Statuses)
            .WithOne(s => s.Project)
            .HasForeignKey(s => s.ProjectId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<BoardStatus>()
            .HasMany(s => s.Tasks)
            .WithOne(t => t.BoardStatus)
            .HasForeignKey(t => t.BoardStatusId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<BoardStatus>()
            .HasIndex(s => new { s.ProjectId, s.Name })
            .IsUnique();

        modelBuilder.Entity<TaskItem>()
            .Property(t => t.Priority)
            .HasConversion<string>();
    }
}