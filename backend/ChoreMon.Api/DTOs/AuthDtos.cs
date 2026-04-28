using ChoreMon.Api.Models;

namespace ChoreMon.Api.DTOs;

public record RegisterRequest(string Email, string Password, string DisplayName);
public record LoginRequest(string Email, string Password);
public record AuthResponse(string Token, string Role, int UserId, string DisplayName, string? RefreshToken = null);
public record RefreshRequest(string RefreshToken);
public record MeResponse(int UserId, string Email, string Role, string DisplayName, int? ProfileId);
public record VerifyOtpRequest(string Email, string Otp);
public record RegisterResponse(string Message, string Email);
public record ErrorResponse(string Message);
public record MessageResponse(string Message);
public record BadgeSummaryResponse(int BadgeId, string BadgeName, string BadgeIcon, string? BadgeDescription, DateTime? UnlockedAt);
public record ChildProgressResponse(
    int ChildId,
    string DisplayName,
    int TotalPoints,
    int CurrentXP,
    int Level,
    int XPToNextLevel,
    int CurrentDailyStreak,
    int CurrentWeeklyStreak,
    int LongestDailyStreak,
    int LongestWeeklyStreak,
    List<BadgeSummaryResponse> Badges
);
public record StreakInfoResponse(int CurrentDailyStreak, int CurrentWeeklyStreak, int LongestDailyStreak, int LongestWeeklyStreak);
public record LeaderboardEntryResponse(int Rank, int Id, string DisplayName, int TotalPoints, int CurrentXP, int Level, int CurrentDailyStreak);
public record ApproveChoreResponse(string Message, List<Badge> NewBadges);
