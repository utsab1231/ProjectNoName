using Microsoft.EntityFrameworkCore;
using ChoreMon.Api.Models;
using ChoreMon.Api.Data;

namespace ChoreMon.Api.Repositories;

public interface IChoreRepository
{
    Task<int> CreateAsync(Chore chore);
    Task<Chore?> GetByIdAsync(int id);
    Task<IEnumerable<Chore>> GetByParentIdAsync(int parentId);
    Task UpdateAsync(Chore chore);
    Task DeleteAsync(int id);
    Task<int> AssignAsync(int choreId, int childId, DateTime dueDate);
    Task<AssignedChore?> GetAssignedByIdAsync(int id);
    Task<IEnumerable<AssignedChore>> GetAssignedByChildIdAsync(int childId);
    Task<IEnumerable<AssignedChore>> GetPendingApprovalsByParentIdAsync(int parentId);
    Task<IEnumerable<AssignedChore>> GetTodayByChildIdAsync(int childId);
    Task UpdateAssignedStatusAsync(int id, string status);
    Task<int> CreateCompletedChoreAsync(CompletedChore completed);
    Task<CompletedChore?> GetCompletedByAssignedIdAsync(int assignedChoreId);
}

public class ChoreRepository : IChoreRepository
{
    private readonly AppDbContext _db;
    public ChoreRepository(AppDbContext db) => _db = db;

    public async Task<int> CreateAsync(Chore chore)
    {
        if (chore.CreatedAt == default) chore.CreatedAt = DateTime.UtcNow;
        _db.Chores.Add(chore);
        await _db.SaveChangesAsync();
        return chore.Id;
    }

    public Task<Chore?> GetByIdAsync(int id) =>
        _db.Chores.AsNoTracking().FirstOrDefaultAsync(c => c.Id == id);

    public Task<IEnumerable<Chore>> GetByParentIdAsync(int parentId) =>
        _db.Chores.AsNoTracking().Where(c => c.ParentId == parentId).OrderByDescending(c => c.CreatedAt).ToListAsync().ContinueWith(t => (IEnumerable<Chore>)t.Result);

    public async Task UpdateAsync(Chore chore)
    {
        var existing = await _db.Chores.FindAsync(chore.Id);
        if (existing == null) return;
        existing.Name = chore.Name;
        existing.Description = chore.Description;
        existing.Difficulty = chore.Difficulty;
        existing.PointValue = chore.PointValue;
        existing.RepeatSchedule = chore.RepeatSchedule;
        await _db.SaveChangesAsync();
    }

    public async Task DeleteAsync(int id)
    {
        var existing = await _db.Chores.FindAsync(id);
        if (existing == null) return;
        _db.Chores.Remove(existing);
        await _db.SaveChangesAsync();
    }

    public async Task<int> AssignAsync(int choreId, int childId, DateTime dueDate)
    {
        var ac = new AssignedChore
        {
            ChoreId = choreId,
            ChildId = childId,
            DueDate = dueDate,
            Status = "Pending",
            AssignedAt = DateTime.UtcNow
        };
        _db.AssignedChores.Add(ac);
        await _db.SaveChangesAsync();
        return ac.Id;
    }

    public Task<AssignedChore?> GetAssignedByIdAsync(int id)
    {
        var query = from ac in _db.AssignedChores.AsNoTracking()
                    join c in _db.Chores.AsNoTracking() on ac.ChoreId equals c.Id
                    join ch in _db.Children.AsNoTracking() on ac.ChildId equals ch.Id
                    join cc in _db.CompletedChores.AsNoTracking() on ac.Id equals cc.AssignedChoreId into ccg
                    from cc in ccg.DefaultIfEmpty()
                    where ac.Id == id
                    select new AssignedChore
                    {
                        Id = ac.Id,
                        ChoreId = ac.ChoreId,
                        ChildId = ac.ChildId,
                        DueDate = ac.DueDate,
                        Status = ac.Status,
                        AssignedAt = ac.AssignedAt,
                        ChoreName = c.Name,
                        PointValue = c.PointValue,
                        Difficulty = c.Difficulty,
                        Description = c.Description,
                        ChildDisplayName = ch.DisplayName,
                        ImageUrl = cc != null ? cc.ImageUrl : null,
                        ParentNote = cc != null ? cc.ParentNote : null
                    };
        return query.FirstOrDefaultAsync();
    }

    public Task<IEnumerable<AssignedChore>> GetAssignedByChildIdAsync(int childId)
    {
        var query = from ac in _db.AssignedChores.AsNoTracking()
                    join c in _db.Chores.AsNoTracking() on ac.ChoreId equals c.Id
                    join cc in _db.CompletedChores.AsNoTracking() on ac.Id equals cc.AssignedChoreId into ccg
                    from cc in ccg.DefaultIfEmpty()
                    where ac.ChildId == childId
                    orderby ac.DueDate descending
                    select new AssignedChore
                    {
                        Id = ac.Id,
                        ChoreId = ac.ChoreId,
                        ChildId = ac.ChildId,
                        DueDate = ac.DueDate,
                        Status = ac.Status,
                        AssignedAt = ac.AssignedAt,
                        ChoreName = c.Name,
                        PointValue = c.PointValue,
                        Difficulty = c.Difficulty,
                        Description = c.Description,
                        ImageUrl = cc != null ? cc.ImageUrl : null,
                        ParentNote = cc != null ? cc.ParentNote : null
                    };
        return query.ToListAsync().ContinueWith(t => (IEnumerable<AssignedChore>)t.Result);
    }

    public Task<IEnumerable<AssignedChore>> GetPendingApprovalsByParentIdAsync(int parentId)
    {
        var query = from ac in _db.AssignedChores.AsNoTracking()
                    join c in _db.Chores.AsNoTracking() on ac.ChoreId equals c.Id
                    join ch in _db.Children.AsNoTracking() on ac.ChildId equals ch.Id
                    join cc in _db.CompletedChores.AsNoTracking() on ac.Id equals cc.AssignedChoreId into ccg
                    from cc in ccg.DefaultIfEmpty()
                    where c.ParentId == parentId && ac.Status == "Submitted"
                    orderby ac.DueDate
                    select new AssignedChore
                    {
                        Id = ac.Id,
                        ChoreId = ac.ChoreId,
                        ChildId = ac.ChildId,
                        DueDate = ac.DueDate,
                        Status = ac.Status,
                        AssignedAt = ac.AssignedAt,
                        ChoreName = c.Name,
                        PointValue = c.PointValue,
                        Difficulty = c.Difficulty,
                        ChildDisplayName = ch.DisplayName,
                        ImageUrl = cc != null ? cc.ImageUrl : null
                    };
        return query.ToListAsync().ContinueWith(t => (IEnumerable<AssignedChore>)t.Result);
    }

    public Task<IEnumerable<AssignedChore>> GetTodayByChildIdAsync(int childId)
    {
        var today = DateTime.UtcNow.Date;
        var query = from ac in _db.AssignedChores.AsNoTracking()
                    join c in _db.Chores.AsNoTracking() on ac.ChoreId equals c.Id
                    where ac.ChildId == childId && ac.DueDate.Date == today
                    orderby ac.Status
                    select new AssignedChore
                    {
                        Id = ac.Id,
                        ChoreId = ac.ChoreId,
                        ChildId = ac.ChildId,
                        DueDate = ac.DueDate,
                        Status = ac.Status,
                        AssignedAt = ac.AssignedAt,
                        ChoreName = c.Name,
                        PointValue = c.PointValue,
                        Difficulty = c.Difficulty,
                        Description = c.Description
                    };
        return query.ToListAsync().ContinueWith(t => (IEnumerable<AssignedChore>)t.Result);
    }

    public async Task UpdateAssignedStatusAsync(int id, string status)
    {
        var existing = await _db.AssignedChores.FindAsync(id);
        if (existing == null) return;
        existing.Status = status;
        await _db.SaveChangesAsync();
    }

    public async Task<int> CreateCompletedChoreAsync(CompletedChore completed)
    {
        if (completed.CompletedAt == default) completed.CompletedAt = DateTime.UtcNow;
        _db.CompletedChores.Add(completed);
        await _db.SaveChangesAsync();
        return completed.Id;
    }

    public Task<CompletedChore?> GetCompletedByAssignedIdAsync(int assignedChoreId) =>
        _db.CompletedChores.AsNoTracking().FirstOrDefaultAsync(cc => cc.AssignedChoreId == assignedChoreId);
}
