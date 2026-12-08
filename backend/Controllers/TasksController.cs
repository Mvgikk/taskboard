using Microsoft.AspNetCore.Mvc;
using TaskBoard.Api.DTOs.Tasks;
using TaskBoard.Api.Services;

namespace TaskBoard.Api.Controllers;

[ApiController]
[Route("api/projects/{projectId:int}/tasks")]
public class TasksController : ControllerBase
{
    private readonly TaskService _taskService;

    public TasksController(TaskService taskService)
    {
        _taskService = taskService;
    }

    [HttpGet]
    public async Task<ActionResult<List<TaskItemDto>>> GetAll(
        int projectId)
    {
        var tasks = await _taskService.GetAllAsync(projectId);

        return Ok(tasks);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<TaskItemDto>> GetById(
        int projectId,
        int id)
    {
        var task = await _taskService
            .GetByIdAsync(projectId, id);

        return Ok(task);
    }

    [HttpPost]
    public async Task<ActionResult<TaskItemDto>> Create(
        int projectId,
        CreateTaskDto dto)
    {
        var task = await _taskService
            .CreateAsync(projectId, dto);

        return CreatedAtAction(
            nameof(GetById),
            new { projectId, id = task.Id },
            task
        );
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<TaskItemDto>> Update(
        int projectId,
        int id,
        UpdateTaskDto dto)
    {
        var task = await _taskService
            .UpdateAsync(projectId, id, dto);

        return Ok(task);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(
        int projectId,
        int id)
    {
        await _taskService.DeleteAsync(projectId, id);

        return NoContent();
    }

    [HttpPatch("{id:int}/move")]
    public async Task<ActionResult<TaskItemDto>> Move(
        int projectId,
        int id,
        MoveTaskDto dto)
    {
        var task = await _taskService
            .MoveAsync(projectId, id, dto);

        return Ok(task);
    }
}