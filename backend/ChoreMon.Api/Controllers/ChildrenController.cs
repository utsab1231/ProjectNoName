using System.Security.Claims;
using ChoreMon.Api.DTOs;
using ChoreMon.Api.Models;
using ChoreMon.Api.Repositories;
using ChoreMon.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ChoreMon.Api.Controllers;

[ApiController]
[Route("api/children")]
[Authorize]
public class ChildrenController : ControllerBase
{
    private readonly ChildService _childService;
    private readonly IChildRepository _childRepo;

    public ChildrenController(ChildService childService, IChildRepository childRepo)
    {
        _childService = childService;
        _childRepo = childRepo;
    }

    private int ParentId => int.Parse(User.FindFirstValue("profileId")!);
    private int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpPost]
    [Authorize(Roles = "Parent")]
    [ProducesResponseType(typeof(Child), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<Child>> AddChild([FromBody] CreateChildRequest req)
    {
        try
        {
            var child = await _childService.AddChildAsync(ParentId, req);
            return Ok(child);
        }
        catch (InvalidOperationException ex) { return BadRequest(new ErrorResponse(ex.Message)); }
    }

    [HttpGet]
    [Authorize(Roles = "Parent")]
    [ProducesResponseType(typeof(IEnumerable<Child>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<Child>>> GetChildren()
    {
        var children = await _childService.GetChildrenAsync(ParentId);
        return Ok(children);
    }

    [HttpGet("{id}")]
    [ProducesResponseType(typeof(Child), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<Child>> GetChild(int id)
    {
        var child = await _childService.GetChildAsync(id);
        if (child == null) return NotFound();
        return Ok(child);
    }

    [HttpGet("{id}/progress")]
    [ProducesResponseType(typeof(ChildProgressResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ChildProgressResponse>> GetProgress(int id)
    {
        try
        {
            var progress = await _childService.GetProgressAsync(id);
            return Ok(progress);
        }
        catch (KeyNotFoundException) { return NotFound(); }
    }

    [HttpGet("me/progress")]
    [Authorize(Roles = "Child")]
    [ProducesResponseType(typeof(ChildProgressResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ChildProgressResponse>> GetMyProgress()
    {
        var childId = int.Parse(User.FindFirstValue("profileId")!);
        try
        {
            var progress = await _childService.GetProgressAsync(childId);
            return Ok(progress);
        }
        catch (KeyNotFoundException) { return NotFound(); }
    }
}
