using Microsoft.AspNetCore.Mvc;
using TaskBoard.Api.DTOs.BoardStatuses;
using TaskBoard.Api.Services;

namespace TaskBoard.Api.Controllers;

[ApiController]
[Route("api/projects/{projectId:int}/statuses")]
public class BoardStatusesController : ControllerBase
{
    private readonly BoardStatusService _statusService;

    public BoardStatusesController(
        BoardStatusService statusService)
    {
        _statusService = statusService;
    }

    [HttpGet]
    public async Task<ActionResult<List<BoardStatusDto>>> GetAll(
        int projectId)
    {
        var statuses = await _statusService
            .GetAllAsync(projectId);

        return Ok(statuses);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<BoardStatusDto>> GetById(
        int projectId,
        int id)
    {
        var status = await _statusService
            .GetByIdAsync(projectId, id);

        return Ok(status);
    }

    [HttpPost]
    public async Task<ActionResult<BoardStatusDto>> Create(
        int projectId,
        CreateBoardStatusDto dto)
    {
        var status = await _statusService
            .CreateAsync(projectId, dto);

        return CreatedAtAction(
            nameof(GetById),
            new { projectId, id = status.Id },
            status
        );
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<BoardStatusDto>> Update(
        int projectId,
        int id,
        UpdateBoardStatusDto dto)
    {
        var status = await _statusService
            .UpdateAsync(projectId, id, dto);

        return Ok(status);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(
        int projectId,
        int id)
    {
        await _statusService.DeleteAsync(projectId, id);

        return NoContent();
    }

    [HttpPut("reorder")]
    public async Task<ActionResult<List<BoardStatusDto>>> Reorder(
        int projectId,
        ReorderBoardStatusesDto dto)
    {
        var statuses = await _statusService
            .ReorderAsync(projectId, dto);

        return Ok(statuses);
    }
}