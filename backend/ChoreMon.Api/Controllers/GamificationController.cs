using System.Security.Claims;
using ChoreMon.Api.Repositories;
using ChoreMon.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ChoreMon.Api.DTOs;
using ChoreMon.Api.Models;

namespace ChoreMon.Api.Controllers;

[ApiController]
[Route("api/gamification")]
[Authorize]
public class GamificationController : ControllerBase
{
    private readonly GamificationService _gamification;
    private readonly IGamificationRepository _gamificationRepo;

    public GamificationController(GamificationService gamification, IGamificationRepository gamificationRepo)
    {
        _gamification = gamification;
        _gamificationRepo = gamificationRepo;
    }

    private int ProfileId => int.Parse(User.FindFirstValue("profileId")!);
    private string Role => User.FindFirstValue(ClaimTypes.Role)!;

    [HttpGet("badges")]
    [ProducesResponseType(typeof(IEnumerable<Badge>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<Badge>>> GetAllBadges()
    {
        var badges = await _gamificationRepo.GetAllBadgesAsync();
        return Ok(badges);
    }

    [HttpGet("badges/{childId}")]
    [ProducesResponseType(typeof(IEnumerable<ChildBadge>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<ChildBadge>>> GetChildBadges(int childId)
    {
        var badges = await _gamificationRepo.GetChildBadgesAsync(childId);
        return Ok(badges);
    }

    [HttpGet("streaks/{childId}")]
    [ProducesResponseType(typeof(StreakInfoResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<StreakInfoResponse>> GetStreaks(int childId)
    {
        try
        {
            var streaks = await _gamification.GetStreakInfoAsync(childId);
            return Ok(streaks);
        }
        catch (KeyNotFoundException) { return NotFound(); }
    }

    [HttpGet("leaderboard")]
    [Authorize(Roles = "Parent")]
    [ProducesResponseType(typeof(IEnumerable<LeaderboardEntryResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<LeaderboardEntryResponse>>> GetLeaderboard()
    {
        var leaderboard = await _gamification.GetLeaderboardAsync(ProfileId);
        return Ok(leaderboard);
    }

    [HttpGet("badges/mine")]
    [Authorize(Roles = "Child")]
    [ProducesResponseType(typeof(IEnumerable<ChildBadge>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<ChildBadge>>> GetMyBadges()
    {
        var badges = await _gamificationRepo.GetChildBadgesAsync(ProfileId);
        return Ok(badges);
    }
}
