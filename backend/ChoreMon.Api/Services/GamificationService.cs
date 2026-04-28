using ChoreMon.Api.DTOs;
using ChoreMon.Api.Models;
using ChoreMon.Api.Repositories;

namespace ChoreMon.Api.Services;

public class GamificationService
{
    private readonly IChildRepository _children;
    private readonly IGamificationRepository _gamification;

    // Badge IDs (matching seed data)
    private const int BadgeFirstChore = 1;
    private const int Badge3DayStreak = 2;
    private const int Badge7DayStreak = 3;
    private const int BadgeLevel3 = 4;
    private const int BadgeLevel5 = 5;

    public GamificationService(IChildRepository children, IGamificationRepository gamification)
    {
        _children = children;
        _gamification = gamification;
    }

    public static int CalcLevel(int xp) => xp / 100 + 1;
    public static int XPToNextLevel(int xp) => 100 - (xp % 100);

    public async Task<List<Badge>> ProcessChoreApprovalAsync(int childId, int points, int xp)
    {
        var child = await _children.GetByIdAsync(childId)
            ?? throw new KeyNotFoundException("Child not found.");

        var prevLevel = child.Level;

        child.TotalPoints += points;
        child.CurrentXP += xp;
        child.Level = CalcLevel(child.CurrentXP);

        // Update daily streak
        var today = DateTime.UtcNow.Date;
        child.CurrentDailyStreak++;
        if (child.CurrentDailyStreak > child.LongestDailyStreak)
            child.LongestDailyStreak = child.CurrentDailyStreak;

        await _children.UpdateAsync(child);

        // Check and award badges
        var newBadges = new List<Badge>();
        var allBadges = (await _gamification.GetAllBadgesAsync()).ToList();

        async Task CheckAndAward(int badgeId)
        {
            if (!await _gamification.HasBadgeAsync(childId, badgeId))
            {
                await _gamification.AwardBadgeAsync(childId, badgeId);
                var badge = allBadges.FirstOrDefault(b => b.Id == badgeId);
                if (badge != null) newBadges.Add(badge);
            }
        }

        // First chore
        if (child.TotalPoints >= points) await CheckAndAward(BadgeFirstChore);

        // Streaks
        if (child.CurrentDailyStreak >= 3) await CheckAndAward(Badge3DayStreak);
        if (child.CurrentDailyStreak >= 7) await CheckAndAward(Badge7DayStreak);

        // Levels
        if (child.Level >= 3) await CheckAndAward(BadgeLevel3);
        if (child.Level >= 5) await CheckAndAward(BadgeLevel5);

        return newBadges;
    }

    public async Task<StreakInfoResponse> GetStreakInfoAsync(int childId)
    {
        var child = await _children.GetByIdAsync(childId)
            ?? throw new KeyNotFoundException("Child not found.");

        return new StreakInfoResponse(
            child.CurrentDailyStreak,
            child.CurrentWeeklyStreak,
            child.LongestDailyStreak,
            child.LongestWeeklyStreak);
    }

    public async Task<IEnumerable<LeaderboardEntryResponse>> GetLeaderboardAsync(int parentId)
    {
        var children = await _gamification.GetLeaderboardByParentIdAsync(parentId);
        return children.Select((c, i) => new LeaderboardEntryResponse(
            i + 1,
            c.Id,
            c.DisplayName,
            c.TotalPoints,
            c.CurrentXP,
            c.Level,
            c.CurrentDailyStreak));
    }
}
