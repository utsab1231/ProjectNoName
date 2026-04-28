namespace ChoreMon.Api.Models;

public class Chore
{
    public int Id { get; set; }
    public int ParentId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int Difficulty { get; set; } // 1-5
    public int PointValue { get; set; }
    public string RepeatSchedule { get; set; } = "None"; // None | Daily | Weekly
    public DateTime CreatedAt { get; set; }
}
