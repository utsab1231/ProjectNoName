namespace ChoreMon.Api.Models;

public class RedeemedReward
{
    public int Id { get; set; }
    public int RewardId { get; set; }
    public int ChildId { get; set; }
    public int PointsSpent { get; set; }
    public DateTime RedeemedAt { get; set; }
    public string Status { get; set; } = "Pending"; // Pending | Fulfilled
    public string? RewardName { get; set; }
    public string? ChildDisplayName { get; set; }
}
