namespace ChoreMon.Api.Models;

public class AssignedChore
{
    public int Id { get; set; }
    public int ChoreId { get; set; }
    public int ChildId { get; set; }
    public DateTime DueDate { get; set; }
    public string Status { get; set; } = "Pending"; // Pending | Submitted | Approved | Rejected
    public DateTime AssignedAt { get; set; }
    // navigation fields used in projections
    public string? ChoreName { get; set; }
    public int? PointValue { get; set; }
    public int? Difficulty { get; set; }
    public string? Description { get; set; }
    public string? ChildDisplayName { get; set; }
    public string? ParentNote { get; set; }
    public string? ImageUrl { get; set; }
}
