namespace ChoreMon.Api.Models;

public class CompletedChore
{
    public int Id { get; set; }
    public int AssignedChoreId { get; set; }
    public DateTime CompletedAt { get; set; }
    public string? ImageUrl { get; set; }
    public string? ParentNote { get; set; }
    public int PointsAwarded { get; set; }
    public int XPAwarded { get; set; }
}
