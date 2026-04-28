using ChoreMon.Api.DTOs;
using ChoreMon.Api.Models;
using ChoreMon.Api.Repositories;

namespace ChoreMon.Api.Services;

public class RewardService
{
    private readonly IRewardRepository _rewards;
    private readonly IChildRepository _children;

    public RewardService(IRewardRepository rewards, IChildRepository children)
    {
        _rewards = rewards;
        _children = children;
    }

    public async Task<Reward> CreateRewardAsync(int parentId, CreateRewardRequest req)
    {
        var reward = new Reward
        {
            ParentId = parentId,
            Name = req.Name,
            Description = req.Description,
            PointCost = req.PointCost,
            ImageUrl = req.ImageUrl,
            IsActive = true
        };
        reward.Id = await _rewards.CreateAsync(reward);
        return reward;
    }

    public Task<IEnumerable<Reward>> GetRewardsAsync(int parentId) =>
        _rewards.GetByParentIdAsync(parentId);

    public async Task UpdateRewardAsync(int id, UpdateRewardRequest req)
    {
        var reward = await _rewards.GetByIdAsync(id) ?? throw new KeyNotFoundException("Reward not found.");
        reward.Name = req.Name;
        reward.Description = req.Description;
        reward.PointCost = req.PointCost;
        reward.ImageUrl = req.ImageUrl;
        reward.IsActive = req.IsActive;
        await _rewards.UpdateAsync(reward);
    }

    public Task DeleteRewardAsync(int id) => _rewards.DeleteAsync(id);

    public async Task<RedeemedReward> RedeemRewardAsync(int childId, int rewardId)
    {
        var reward = await _rewards.GetByIdAsync(rewardId)
            ?? throw new KeyNotFoundException("Reward not found.");
        var child = await _children.GetByIdAsync(childId)
            ?? throw new KeyNotFoundException("Child not found.");

        if (!reward.IsActive) throw new InvalidOperationException("Reward is not active.");
        if (child.TotalPoints < reward.PointCost)
            throw new InvalidOperationException($"Insufficient points. Need {reward.PointCost}, have {child.TotalPoints}.");

        child.TotalPoints -= reward.PointCost;
        await _children.UpdateAsync(child);

        var redemption = new RedeemedReward
        {
            RewardId = rewardId,
            ChildId = childId,
            PointsSpent = reward.PointCost,
            RedeemedAt = DateTime.UtcNow,
            Status = "Pending"
        };
        redemption.Id = await _rewards.RedeemAsync(redemption);
        redemption.RewardName = reward.Name;
        return redemption;
    }

    public Task<IEnumerable<RedeemedReward>> GetRedeemedByParentAsync(int parentId) =>
        _rewards.GetRedeemedByParentIdAsync(parentId);

    public Task<IEnumerable<RedeemedReward>> GetRedeemedByChildAsync(int childId) =>
        _rewards.GetRedeemedByChildIdAsync(childId);
}
