using System.Security.Claims;
using ChoreMon.Api.DTOs;
using ChoreMon.Api.Models;
using ChoreMon.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ChoreMon.Api.Controllers;

[ApiController]
[Route("api/rewards")]
[Authorize]
public class RewardsController : ControllerBase
{
    private readonly RewardService _rewards;
    public RewardsController(RewardService rewards) => _rewards = rewards;

    private int ProfileId => int.Parse(User.FindFirstValue("profileId")!);
    private string Role => User.FindFirstValue(ClaimTypes.Role)!;

    [HttpPost]
    [Authorize(Roles = "Parent")]
    [ProducesResponseType(typeof(Reward), StatusCodes.Status200OK)]
    public async Task<ActionResult<Reward>> CreateReward([FromBody] CreateRewardRequest req)
    {
        var reward = await _rewards.CreateRewardAsync(ProfileId, req);
        return Ok(reward);
    }

    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<Reward>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<Reward>>> GetRewards()
    {
        if (Role == "Parent")
            return Ok(await _rewards.GetRewardsAsync(ProfileId));

        // For kids, find parent ID via child profile - simplified here
        return Ok(await _rewards.GetRewardsAsync(ProfileId)); // Will be overridden in frontend call
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Parent")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateReward(int id, [FromBody] UpdateRewardRequest req)
    {
        try { await _rewards.UpdateRewardAsync(id, req); return NoContent(); }
        catch (KeyNotFoundException) { return NotFound(); }
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Parent")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> DeleteReward(int id)
    {
        await _rewards.DeleteRewardAsync(id);
        return NoContent();
    }

    [HttpPost("{id}/redeem")]
    [Authorize(Roles = "Child")]
    [ProducesResponseType(typeof(RedeemedReward), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<RedeemedReward>> RedeemReward(int id)
    {
        try
        {
            var redemption = await _rewards.RedeemRewardAsync(ProfileId, id);
            return Ok(redemption);
        }
        catch (Exception ex) { return BadRequest(new ErrorResponse(ex.Message)); }
    }

    [HttpGet("redeemed")]
    [ProducesResponseType(typeof(IEnumerable<RedeemedReward>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<RedeemedReward>>> GetRedeemed()
    {
        if (Role == "Parent")
            return Ok(await _rewards.GetRedeemedByParentAsync(ProfileId));
        return Ok(await _rewards.GetRedeemedByChildAsync(ProfileId));
    }

    [HttpGet("parent/{parentId}")]
    [ProducesResponseType(typeof(IEnumerable<Reward>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<Reward>>> GetRewardsByParent(int parentId)
    {
        return Ok(await _rewards.GetRewardsAsync(parentId));
    }
}
