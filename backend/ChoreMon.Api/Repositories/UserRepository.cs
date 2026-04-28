using Microsoft.EntityFrameworkCore;
using ChoreMon.Api.Models;
using ChoreMon.Api.Data;

namespace ChoreMon.Api.Repositories;

public interface IUserRepository
{
    Task<User?> GetByEmailAsync(string email);
    Task<User?> GetByIdAsync(int id);
    Task<int> CreateAsync(User user);
    Task SetRefreshTokenAsync(int userId, string? refreshToken, DateTime? expiresAt);
    Task<User?> GetByRefreshTokenAsync(string refreshToken);
    Task ClearRefreshTokenAsync(int userId);
}

public class UserRepository : IUserRepository
{
    private readonly AppDbContext _db;
    public UserRepository(AppDbContext db) => _db = db;

    public Task<User?> GetByEmailAsync(string email) =>
        _db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Email == email);

    public Task<User?> GetByIdAsync(int id) =>
        _db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == id);

    public async Task<int> CreateAsync(User user)
    {
        if (user.CreatedAt == default) user.CreatedAt = DateTime.UtcNow;
        _db.Users.Add(user);
        await _db.SaveChangesAsync();
        return user.Id;
    }

    public async Task SetRefreshTokenAsync(int userId, string? refreshToken, DateTime? expiresAt)
    {
        var user = await _db.Users.FindAsync(userId);
        if (user == null) return;
        user.RefreshToken = refreshToken;
        user.RefreshTokenExpiresAt = expiresAt;
        await _db.SaveChangesAsync();
    }

    public Task<User?> GetByRefreshTokenAsync(string refreshToken) =>
        _db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.RefreshToken == refreshToken);

    public async Task ClearRefreshTokenAsync(int userId)
    {
        var user = await _db.Users.FindAsync(userId);
        if (user == null) return;
        user.RefreshToken = null;
        user.RefreshTokenExpiresAt = null;
        await _db.SaveChangesAsync();
    }
}
