namespace ChoreMon.Api.Models;

public class ChildBadge
{
    public int Id { get; set; }
    public int ChildId { get; set; }
    public int BadgeId { get; set; }
    public DateTime UnlockedAt { get; set; }
    public string? BadgeName { get; set; }
    public string? BadgeIcon { get; set; }
    public string? BadgeDescription { get; set; }
}
