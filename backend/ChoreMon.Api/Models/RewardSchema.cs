namespace ChoreMon.Api.Models;

public class Reward
{
    public int Id { get; set; }
    public int ParentId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int PointCost { get; set; }
    public string? ImageUrl { get; set; }
    public bool IsActive { get; set; } = true;
}
