namespace ChoreMon.Api.Models;

public class Badge
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string IconName { get; set; } = string.Empty;
    public string UnlockCriteria { get; set; } = string.Empty;
}
