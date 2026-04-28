namespace ChoreMon.Api.Models;

public class Streak
{
    public int Id { get; set; }
    public int ChildId { get; set; }
    public string Type { get; set; } = "Daily"; // Daily | Weekly
    public DateTime StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public int Count { get; set; }
}
