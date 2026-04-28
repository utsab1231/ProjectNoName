namespace ChoreMon.Api.DTOs;

public record CreateChoreRequest(
    string Name,
    string? Description,
    int Difficulty,
    int PointValue,
    string RepeatSchedule,
    List<int> AssignToChildIds,
    DateTime? DueDate
);

public record UpdateChoreRequest(
    string Name,
    string? Description,
    int Difficulty,
    int PointValue,
    string RepeatSchedule
);

public record AssignChoreRequest(List<int> ChildIds, DateTime DueDate);

public record CompleteChoreRequest(string? ImageUrl);

public record ApproveRejectRequest(string? Note);
public record ChoreResponse(
    int Id,
    int? ParentId,
    int? ChoreId,
    int? ChildId,
    string Name,
    string? Description,
    int? Difficulty,
    int? PointValue,
    string? RepeatSchedule,
    DateTime? CreatedAt,
    DateTime? DueDate,
    string? Status,
    DateTime? AssignedAt,
    string? ChoreName,
    string? ChildDisplayName,
    string? ParentNote,
    string? ImageUrl
);
