using System.Security.Claims;
using ChoreMon.Api.DTOs;
using ChoreMon.Api.Models;
using ChoreMon.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ChoreMon.Api.Controllers;

[ApiController]
[Route("api/chores")]
[Authorize]
public class ChoresController : ControllerBase
{
    private readonly ChoreService _chores;
    public ChoresController(ChoreService chores) => _chores = chores;

    private int ProfileId => int.Parse(User.FindFirstValue("profileId")!);
    private string Role => User.FindFirstValue(ClaimTypes.Role)!;

    private static ChoreResponse ToResponse(Chore chore) => new(
        chore.Id,
        chore.ParentId,
        null,
        null,
        chore.Name,
        chore.Description,
        chore.Difficulty,
        chore.PointValue,
        chore.RepeatSchedule,
        chore.CreatedAt,
        null,
        null,
        null,
        null,
        null,
        null,
        null);

    private static ChoreResponse ToResponse(AssignedChore chore) => new(
        chore.Id,
        null,
        chore.ChoreId,
        chore.ChildId,
        chore.ChoreName ?? string.Empty,
        chore.Description,
        chore.Difficulty,
        chore.PointValue,
        null,
        null,
        chore.DueDate,
        chore.Status,
        chore.AssignedAt,
        chore.ChoreName,
        chore.ChildDisplayName,
        chore.ParentNote,
        chore.ImageUrl);

    [HttpPost]
    [Authorize(Roles = "Parent")]
    [ProducesResponseType(typeof(ChoreResponse), StatusCodes.Status200OK)]
    public async Task<ActionResult<ChoreResponse>> CreateChore([FromBody] CreateChoreRequest req)
    {
        var chore = await _chores.CreateChoreAsync(ProfileId, req);
        return Ok(ToResponse(chore));
    }

    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<ChoreResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<ChoreResponse>>> GetChores()
    {
        if (Role == "Parent")
        {
            var chores = await _chores.GetChoresAsync(ProfileId);
            return Ok(chores.Select(ToResponse));
        }

        var assigned = await _chores.GetAssignedByChildAsync(ProfileId);
        return Ok(assigned.Select(ToResponse));
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Parent")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateChore(int id, [FromBody] UpdateChoreRequest req)
    {
        try { await _chores.UpdateChoreAsync(id, req); return NoContent(); }
        catch (KeyNotFoundException) { return NotFound(); }
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Parent")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> DeleteChore(int id)
    {
        await _chores.DeleteChoreAsync(id);
        return NoContent();
    }

    [HttpPost("{id}/assign")]
    [Authorize(Roles = "Parent")]
    [ProducesResponseType(typeof(MessageResponse), StatusCodes.Status200OK)]
    public async Task<ActionResult<MessageResponse>> AssignChore(int id, [FromBody] AssignChoreRequest req)
    {
        await _chores.AssignChoreAsync(id, req);
        return Ok(new MessageResponse("Assigned"));
    }

    [HttpGet("today")]
    [Authorize(Roles = "Child")]
    [ProducesResponseType(typeof(IEnumerable<ChoreResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<ChoreResponse>>> GetToday()
    {
        var chores = await _chores.GetTodayByChildAsync(ProfileId);
        return Ok(chores.Select(ToResponse));
    }

    [HttpPost("assigned/{id}/complete")]
    [Authorize(Roles = "Child")]
    [ProducesResponseType(typeof(MessageResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<MessageResponse>> CompleteChore(int id, [FromBody] CompleteChoreRequest req)
    {
        try { await _chores.CompleteChoreAsync(id, req); return Ok(new MessageResponse("Submitted")); }
        catch (Exception ex) { return BadRequest(new ErrorResponse(ex.Message)); }
    }

    [HttpPost("assigned/{id}/approve")]
    [Authorize(Roles = "Parent")]
    [ProducesResponseType(typeof(ApproveChoreResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApproveChoreResponse>> ApproveChore(int id, [FromBody] ApproveRejectRequest req)
    {
        try
        {
            var newBadges = await _chores.ApproveChoreAsync(id, req);
            return Ok(new ApproveChoreResponse("Approved", newBadges));
        }
        catch (Exception ex) { return BadRequest(new ErrorResponse(ex.Message)); }
    }

    [HttpPost("assigned/{id}/reject")]
    [Authorize(Roles = "Parent")]
    [ProducesResponseType(typeof(MessageResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<MessageResponse>> RejectChore(int id, [FromBody] ApproveRejectRequest req)
    {
        try { await _chores.RejectChoreAsync(id, req); return Ok(new MessageResponse("Rejected")); }
        catch (Exception ex) { return BadRequest(new ErrorResponse(ex.Message)); }
    }

    [HttpGet("approvals")]
    [Authorize(Roles = "Parent")]
    [ProducesResponseType(typeof(IEnumerable<ChoreResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<ChoreResponse>>> GetPendingApprovals()
    {
        var approvals = await _chores.GetPendingApprovalsAsync(ProfileId);
        return Ok(approvals.Select(ToResponse));
    }
}
