using Microsoft.AspNetCore.Mvc;
using TaskBoard.Api.DTOs.Board;
using TaskBoard.Api.Services;

namespace TaskBoard.Api.Controllers;

[ApiController]
[Route("api/projects/{projectId:int}/board")]
public class BoardController : ControllerBase
{
    private readonly BoardService _boardService;

    public BoardController(BoardService boardService)
    {
        _boardService = boardService;
    }

    [HttpGet]
    public async Task<ActionResult<KanbanBoardDto>> GetBoard(
        int projectId)
    {
        var board = await _boardService
            .GetBoardAsync(projectId);

        return Ok(board);
    }
}