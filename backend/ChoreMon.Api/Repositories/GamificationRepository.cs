using Microsoft.EntityFrameworkCore;
using ChoreMon.Api.Models;
using ChoreMon.Api.Data;

namespace ChoreMon.Api.Repositories;

public interface IGamificationRepository
{
    Task<IEnumerable<Badge>> GetAllBadgesAsync();
    Task<IEnumerable<ChildBadge>> GetChildBadgesAsync(int childId);
    Task<bool> HasBadgeAsync(int childId, int badgeId);
    Task AwardBadgeAsync(int childId, int badgeId);
    Task<IEnumerable<Child>> GetLeaderboardByParentIdAsync(int parentId);
}

public class GamificationRepository : IGamificationRepository
{
    private readonly AppDbContext _db;
    public GamificationRepository(AppDbContext db) => _db = db;

    public Task<IEnumerable<Badge>> GetAllBadgesAsync() =>
        _db.Badges.AsNoTracking().OrderBy(b => b.Id).ToListAsync().ContinueWith(t => (IEnumerable<Badge>)t.Result);

    public Task<IEnumerable<ChildBadge>> GetChildBadgesAsync(int childId)
    {
        var query = from cb in _db.ChildBadges.AsNoTracking()
                    join b in _db.Badges.AsNoTracking() on cb.BadgeId equals b.Id
                    where cb.ChildId == childId
                    orderby cb.UnlockedAt descending
                    select new ChildBadge
                    {
                        Id = cb.Id,
                        ChildId = cb.ChildId,
                        BadgeId = cb.BadgeId,
                        UnlockedAt = cb.UnlockedAt,
                        BadgeName = b.Name,
                        BadgeIcon = b.IconName,
                        BadgeDescription = b.Description
                    };
        return query.ToListAsync().ContinueWith(t => (IEnumerable<ChildBadge>)t.Result);
    }

    public Task<bool> HasBadgeAsync(int childId, int badgeId) =>
        _db.ChildBadges.AnyAsync(cb => cb.ChildId == childId && cb.BadgeId == badgeId);

    public async Task AwardBadgeAsync(int childId, int badgeId)
    {
        var cb = new ChildBadge { ChildId = childId, BadgeId = badgeId, UnlockedAt = DateTime.UtcNow };
        _db.ChildBadges.Add(cb);
        await _db.SaveChangesAsync();
    }

    public Task<IEnumerable<Child>> GetLeaderboardByParentIdAsync(int parentId) =>
        _db.Children.AsNoTracking().Where(c => c.ParentId == parentId).OrderByDescending(c => c.TotalPoints).ToListAsync().ContinueWith(t => (IEnumerable<Child>)t.Result);
}
