using ChoreMon.Api.DTOs;
using ChoreMon.Api.Models;
using ChoreMon.Api.Repositories;

namespace ChoreMon.Api.Services;

public class ChildService
{
    private readonly IChildRepository _children;
    private readonly IUserRepository _users;
    private readonly IGamificationRepository _gamification;

    public ChildService(IChildRepository children, IUserRepository users, IGamificationRepository gamification)
    {
        _children = children;
        _users = users;
        _gamification = gamification;
    }

    public async Task<Child> AddChildAsync(int parentId, CreateChildRequest req)
    {
        var existing = await _users.GetByEmailAsync(req.Email.Trim().ToLower());
        if (existing != null) throw new InvalidOperationException("Email already in use.");

        var user = new User
        {
            Email = req.Email.Trim().ToLower(),
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password),
            Role = "Child",
            CreatedAt = DateTime.UtcNow
        };
        var userId = await _users.CreateAsync(user);

        var child = new Child
        {
            UserId = userId,
            ParentId = parentId,
            DisplayName = req.DisplayName
        };
        var childId = await _children.CreateAsync(child);
        child.Id = childId;
        return child;
    }

    public Task<IEnumerable<Child>> GetChildrenAsync(int parentId) =>
        _children.GetByParentIdAsync(parentId);

    public Task<Child?> GetChildAsync(int id) =>
        _children.GetByIdAsync(id);

    public async Task<ChildProgressResponse> GetProgressAsync(int childId)
    {
        var child = await _children.GetByIdAsync(childId)
            ?? throw new KeyNotFoundException("Child not found.");

        var badges = (await _gamification.GetChildBadgesAsync(childId)).ToList();
        int xpToNextLevel = 100 - (child.CurrentXP % 100);

        return new ChildProgressResponse(
            child.Id,
            child.DisplayName,
            child.TotalPoints,
            child.CurrentXP,
            child.Level,
            xpToNextLevel,
            child.CurrentDailyStreak,
            child.CurrentWeeklyStreak,
            child.LongestDailyStreak,
            child.LongestWeeklyStreak,
            badges.Select(b => new BadgeSummaryResponse(
                b.BadgeId,
                b.BadgeName,
                b.BadgeIcon,
                b.BadgeDescription,
                b.UnlockedAt)).ToList()
        );
    }
}
