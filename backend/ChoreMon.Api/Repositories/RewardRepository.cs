using Microsoft.EntityFrameworkCore;
using ChoreMon.Api.Models;
using ChoreMon.Api.Data;

namespace ChoreMon.Api.Repositories;

public interface IRewardRepository
{
    Task<int> CreateAsync(Reward reward);
    Task<Reward?> GetByIdAsync(int id);
    Task<IEnumerable<Reward>> GetByParentIdAsync(int parentId);
    Task UpdateAsync(Reward reward);
    Task DeleteAsync(int id);
    Task<int> RedeemAsync(RedeemedReward redemption);
    Task<IEnumerable<RedeemedReward>> GetRedeemedByParentIdAsync(int parentId);
    Task<IEnumerable<RedeemedReward>> GetRedeemedByChildIdAsync(int childId);
}

public class RewardRepository : IRewardRepository
{
    private readonly AppDbContext _db;
    public RewardRepository(AppDbContext db) => _db = db;

    public async Task<int> CreateAsync(Reward reward)
    {
        reward.IsActive = reward.IsActive; // keep whatever caller set
        _db.Rewards.Add(reward);
        await _db.SaveChangesAsync();
        return reward.Id;
    }

    public Task<Reward?> GetByIdAsync(int id) =>
        _db.Rewards.AsNoTracking().FirstOrDefaultAsync(r => r.Id == id);

    public Task<IEnumerable<Reward>> GetByParentIdAsync(int parentId) =>
        _db.Rewards.AsNoTracking().Where(r => r.ParentId == parentId).OrderBy(r => r.PointCost).ToListAsync().ContinueWith(t => (IEnumerable<Reward>)t.Result);

    public async Task UpdateAsync(Reward reward)
    {
        var existing = await _db.Rewards.FindAsync(reward.Id);
        if (existing == null) return;
        existing.Name = reward.Name;
        existing.Description = reward.Description;
        existing.PointCost = reward.PointCost;
        existing.ImageUrl = reward.ImageUrl;
        existing.IsActive = reward.IsActive;
        await _db.SaveChangesAsync();
    }

    public async Task DeleteAsync(int id)
    {
        var existing = await _db.Rewards.FindAsync(id);
        if (existing == null) return;
        _db.Rewards.Remove(existing);
        await _db.SaveChangesAsync();
    }

    public async Task<int> RedeemAsync(RedeemedReward redemption)
    {
        if (redemption.RedeemedAt == default) redemption.RedeemedAt = DateTime.UtcNow;
        redemption.Status = redemption.Status ?? "Pending";
        _db.RedeemedRewards.Add(redemption);
        await _db.SaveChangesAsync();
        return redemption.Id;
    }

    public Task<IEnumerable<RedeemedReward>> GetRedeemedByParentIdAsync(int parentId)
    {
        var query = from rr in _db.RedeemedRewards.AsNoTracking()
                    join r in _db.Rewards.AsNoTracking() on rr.RewardId equals r.Id
                    join c in _db.Children.AsNoTracking() on rr.ChildId equals c.Id
                    where r.ParentId == parentId
                    orderby rr.RedeemedAt descending
                    select new RedeemedReward
                    {
                        Id = rr.Id,
                        RewardId = rr.RewardId,
                        ChildId = rr.ChildId,
                        PointsSpent = rr.PointsSpent,
                        RedeemedAt = rr.RedeemedAt,
                        Status = rr.Status,
                        RewardName = r.Name,
                        ChildDisplayName = c.DisplayName
                    };
        return query.ToListAsync().ContinueWith(t => (IEnumerable<RedeemedReward>)t.Result);
    }

    public Task<IEnumerable<RedeemedReward>> GetRedeemedByChildIdAsync(int childId)
    {
        var query = from rr in _db.RedeemedRewards.AsNoTracking()
                    join r in _db.Rewards.AsNoTracking() on rr.RewardId equals r.Id
                    where rr.ChildId == childId
                    orderby rr.RedeemedAt descending
                    select new RedeemedReward
                    {
                        Id = rr.Id,
                        RewardId = rr.RewardId,
                        ChildId = rr.ChildId,
                        PointsSpent = rr.PointsSpent,
                        RedeemedAt = rr.RedeemedAt,
                        Status = rr.Status,
                        RewardName = r.Name
                    };
        return query.ToListAsync().ContinueWith(t => (IEnumerable<RedeemedReward>)t.Result);
    }
}
