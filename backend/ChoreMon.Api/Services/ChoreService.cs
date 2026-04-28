using ChoreMon.Api.DTOs;
using ChoreMon.Api.Models;
using ChoreMon.Api.Repositories;

namespace ChoreMon.Api.Services;

public class ChoreService
{
    private readonly IChoreRepository _chores;
    private readonly IChildRepository _children;
    private readonly GamificationService _gamification;

    public ChoreService(IChoreRepository chores, IChildRepository children, GamificationService gamification)
    {
        _chores = chores;
        _children = children;
        _gamification = gamification;
    }

    public async Task<Chore> CreateChoreAsync(int parentId, CreateChoreRequest req)
    {
        var chore = new Chore
        {
            ParentId = parentId,
            Name = req.Name,
            Description = req.Description,
            Difficulty = req.Difficulty,
            PointValue = req.PointValue,
            RepeatSchedule = req.RepeatSchedule,
            CreatedAt = DateTime.UtcNow
        };
        chore.Id = await _chores.CreateAsync(chore);

        var dueDate = req.DueDate ?? DateTime.UtcNow.Date;
        foreach (var childId in req.AssignToChildIds)
            await _chores.AssignAsync(chore.Id, childId, dueDate);

        return chore;
    }

    public Task<IEnumerable<Chore>> GetChoresAsync(int parentId) =>
        _chores.GetByParentIdAsync(parentId);

    public Task<IEnumerable<AssignedChore>> GetAssignedByChildAsync(int childId) =>
        _chores.GetAssignedByChildIdAsync(childId);

    public Task<IEnumerable<AssignedChore>> GetTodayByChildAsync(int childId) =>
        _chores.GetTodayByChildIdAsync(childId);

    public Task<IEnumerable<AssignedChore>> GetPendingApprovalsAsync(int parentId) =>
        _chores.GetPendingApprovalsByParentIdAsync(parentId);

    public async Task UpdateChoreAsync(int id, UpdateChoreRequest req)
    {
        var chore = await _chores.GetByIdAsync(id) ?? throw new KeyNotFoundException("Chore not found.");
        chore.Name = req.Name;
        chore.Description = req.Description;
        chore.Difficulty = req.Difficulty;
        chore.PointValue = req.PointValue;
        chore.RepeatSchedule = req.RepeatSchedule;
        await _chores.UpdateAsync(chore);
    }

    public Task DeleteChoreAsync(int id) => _chores.DeleteAsync(id);

    public async Task AssignChoreAsync(int choreId, AssignChoreRequest req)
    {
        foreach (var childId in req.ChildIds)
            await _chores.AssignAsync(choreId, childId, req.DueDate);
    }

    public async Task CompleteChoreAsync(int assignedChoreId, CompleteChoreRequest req)
    {
        var assigned = await _chores.GetAssignedByIdAsync(assignedChoreId)
            ?? throw new KeyNotFoundException("Assigned chore not found.");

        if (assigned.Status != "Pending")
            throw new InvalidOperationException("Chore is not in Pending status.");

        await _chores.UpdateAssignedStatusAsync(assignedChoreId, "Submitted");
        await _chores.CreateCompletedChoreAsync(new CompletedChore
        {
            AssignedChoreId = assignedChoreId,
            CompletedAt = DateTime.UtcNow,
            ImageUrl = req.ImageUrl,
            PointsAwarded = 0, // Will be set on approval
            XPAwarded = 0
        });
    }

    public async Task<List<Badge>> ApproveChoreAsync(int assignedChoreId, ApproveRejectRequest req)
    {
        var assigned = await _chores.GetAssignedByIdAsync(assignedChoreId)
            ?? throw new KeyNotFoundException("Assigned chore not found.");

        if (assigned.Status != "Submitted")
            throw new InvalidOperationException("Chore is not in Submitted status.");

        var points = assigned.PointValue ?? 0;
        var xp = points;

        await _chores.UpdateAssignedStatusAsync(assignedChoreId, "Approved");

        var completed = await _chores.GetCompletedByAssignedIdAsync(assignedChoreId);
        if (completed != null)
        {
            completed.PointsAwarded = points;
            completed.XPAwarded = xp;
            completed.ParentNote = req.Note;
        }

        var newBadges = await _gamification.ProcessChoreApprovalAsync(assigned.ChildId, points, xp);
        return newBadges;
    }

    public async Task RejectChoreAsync(int assignedChoreId, ApproveRejectRequest req)
    {
        var assigned = await _chores.GetAssignedByIdAsync(assignedChoreId)
            ?? throw new KeyNotFoundException("Assigned chore not found.");

        if (assigned.Status != "Submitted")
            throw new InvalidOperationException("Chore is not in Submitted status.");

        await _chores.UpdateAssignedStatusAsync(assignedChoreId, "Rejected");
    }
}
