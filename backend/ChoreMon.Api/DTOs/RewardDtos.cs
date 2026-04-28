namespace ChoreMon.Api.DTOs;

public record CreateRewardRequest(string Name, string? Description, int PointCost, string? ImageUrl);
public record UpdateRewardRequest(string Name, string? Description, int PointCost, string? ImageUrl, bool IsActive);
