namespace ChoreMon.Api.Models;

public class Child
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public int ParentId { get; set; }
    public string DisplayName { get; set; } = string.Empty;
    public string? AvatarUrl { get; set; }
    public int TotalPoints { get; set; }
    public int CurrentXP { get; set; }
    public int Level { get; set; }
    public int CurrentDailyStreak { get; set; }
    public int CurrentWeeklyStreak { get; set; }
    public int LongestDailyStreak { get; set; }
    public int LongestWeeklyStreak { get; set; }
}
