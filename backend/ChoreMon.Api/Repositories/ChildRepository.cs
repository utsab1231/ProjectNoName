using Microsoft.EntityFrameworkCore;
using ChoreMon.Api.Models;
using ChoreMon.Api.Data;

namespace ChoreMon.Api.Repositories;

public interface IChildRepository
{
    Task<Child?> GetByUserIdAsync(int userId);
    Task<Child?> GetByIdAsync(int id);
    Task<IEnumerable<Child>> GetByParentIdAsync(int parentId);
    Task<int> CreateAsync(Child child);
    Task UpdateAsync(Child child);
    Task<Parent?> GetParentByUserIdAsync(int userId);
    Task<int> CreateParentAsync(Parent parent);
    Task<Parent?> GetParentByIdAsync(int id);
}

public class ChildRepository : IChildRepository
{
    private readonly AppDbContext _db;
    public ChildRepository(AppDbContext db) => _db = db;

    public Task<Child?> GetByUserIdAsync(int userId) =>
        _db.Children.AsNoTracking().FirstOrDefaultAsync(c => c.UserId == userId);

    public Task<Child?> GetByIdAsync(int id) =>
        _db.Children.AsNoTracking().FirstOrDefaultAsync(c => c.Id == id);

    public Task<IEnumerable<Child>> GetByParentIdAsync(int parentId) =>
        _db.Children.AsNoTracking().Where(c => c.ParentId == parentId).ToListAsync().ContinueWith(t => (IEnumerable<Child>)t.Result);

    public async Task<int> CreateAsync(Child child)
    {
        if (child.Level == 0) child.Level = 1;
        child.TotalPoints = child.TotalPoints; // ensure properties exist
        _db.Children.Add(child);
        await _db.SaveChangesAsync();
        return child.Id;
    }

    public async Task UpdateAsync(Child child)
    {
        var existing = await _db.Children.FindAsync(child.Id);
        if (existing == null) return;
        existing.TotalPoints = child.TotalPoints;
        existing.CurrentXP = child.CurrentXP;
        existing.Level = child.Level;
        existing.CurrentDailyStreak = child.CurrentDailyStreak;
        existing.CurrentWeeklyStreak = child.CurrentWeeklyStreak;
        existing.LongestDailyStreak = child.LongestDailyStreak;
        existing.LongestWeeklyStreak = child.LongestWeeklyStreak;
        await _db.SaveChangesAsync();
    }

    public Task<Parent?> GetParentByUserIdAsync(int userId) =>
        _db.Parents.AsNoTracking().FirstOrDefaultAsync(p => p.UserId == userId);

    public async Task<int> CreateParentAsync(Parent parent)
    {
        _db.Parents.Add(parent);
        await _db.SaveChangesAsync();
        return parent.Id;
    }

    public Task<Parent?> GetParentByIdAsync(int id) =>
        _db.Parents.AsNoTracking().FirstOrDefaultAsync(p => p.Id == id);
}
