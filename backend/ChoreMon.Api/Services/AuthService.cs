using System.Security.Cryptography;
using BCrypt.Net;
using ChoreMon.Api.Auth;
using ChoreMon.Api.DTOs;
using ChoreMon.Api.Models;
using ChoreMon.Api.Repositories;
using Microsoft.Extensions.Caching.Memory;

namespace ChoreMon.Api.Services;

public class AuthService
{
    private static readonly TimeSpan OtpExpiration = TimeSpan.FromMinutes(10);
    private const string PendingRegistrationPrefix = "pending-registration:";

    private readonly IUserRepository _users;
    private readonly IChildRepository _children;
    private readonly JwtTokenService _jwt;
    private readonly IEmailService _emailService;
    private readonly IMemoryCache _cache;

    private sealed record PendingRegistration(string Email, string PasswordHash, string DisplayName, string Otp);

    public AuthService(IUserRepository users, IChildRepository children, JwtTokenService jwt, IEmailService emailService, IMemoryCache cache)
    {
        _users = users;
        _children = children;
        _jwt = jwt;
        _emailService = emailService;
        _cache = cache;
    }

    public async Task<RegisterResponse> RegisterParentAsync(RegisterRequest req)
    {
        var email = NormalizeEmail(req.Email);
        var existing = await _users.GetByEmailAsync(email);
        if (existing != null) throw new InvalidOperationException("Email already registered.");

        var otp = GenerateOtp();
        var pending = new PendingRegistration(
            email,
            BCrypt.Net.BCrypt.HashPassword(req.Password),
            req.DisplayName.Trim(),
            otp);

        _cache.Set(GetPendingRegistrationKey(email), pending, new MemoryCacheEntryOptions
        {
            AbsoluteExpirationRelativeToNow = OtpExpiration
        });

        try
        {
            await _emailService.SendRegistrationOtpAsync(email, pending.DisplayName, otp);
        }
        catch
        {
            _cache.Remove(GetPendingRegistrationKey(email));
            throw;
        }

        return new RegisterResponse("OTP sent to your email. Please verify it to complete registration.", email);
    }

    public async Task<AuthResponse> VerifyRegistrationOtpAsync(VerifyOtpRequest req)
    {
        var email = NormalizeEmail(req.Email);
        if (!_cache.TryGetValue(GetPendingRegistrationKey(email), out PendingRegistration? pending) || pending is null)
            throw new InvalidOperationException("OTP expired or registration not found.");

        if (!string.Equals(pending.Otp, req.Otp?.Trim(), StringComparison.Ordinal))
            throw new InvalidOperationException("Invalid OTP.");

        var existing = await _users.GetByEmailAsync(email);
        if (existing != null) throw new InvalidOperationException("Email already registered.");

        var user = new User
        {
            Email = pending.Email,
            PasswordHash = pending.PasswordHash,
            Role = "Parent",
            CreatedAt = DateTime.UtcNow
        };

        var userId = await _users.CreateAsync(user);
        user.Id = userId;

        var parent = new Parent { UserId = userId, DisplayName = pending.DisplayName };
        var parentId = await _children.CreateParentAsync(parent);

        _cache.Remove(GetPendingRegistrationKey(email));

        var token = _jwt.GenerateToken(user, parentId, pending.DisplayName);
        // generate refresh token
        var refresh = GenerateRefreshToken();
        var refreshExpiry = DateTime.UtcNow.AddDays(30);
        await _users.SetRefreshTokenAsync(userId, refresh, refreshExpiry);
        return new AuthResponse(token, "Parent", userId, pending.DisplayName, refresh);
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest req)
    {
        var user = await _users.GetByEmailAsync(req.Email.Trim().ToLower())
            ?? throw new UnauthorizedAccessException("Invalid credentials.");

        if (!BCrypt.Net.BCrypt.Verify(req.Password, user.PasswordHash))
            throw new UnauthorizedAccessException("Invalid credentials.");

        string displayName;
        int profileId;

        if (user.Role == "Parent")
        {
            var parent = await _children.GetParentByUserIdAsync(user.Id)
                ?? throw new InvalidOperationException("Parent profile not found.");
            displayName = parent.DisplayName;
            profileId = parent.Id;
        }
        else
        {
            var child = await _children.GetByUserIdAsync(user.Id)
                ?? throw new InvalidOperationException("Child profile not found.");
            displayName = child.DisplayName;
            profileId = child.Id;
        }

        var token = _jwt.GenerateToken(user, profileId, displayName);
        var refresh = GenerateRefreshToken();
        var refreshExpiry = DateTime.UtcNow.AddDays(7);
        await _users.SetRefreshTokenAsync(user.Id, refresh, refreshExpiry);
        return new AuthResponse(token, user.Role, user.Id, displayName, refresh);
    }

    public async Task<AuthResponse> RefreshAsync(string refreshToken)
    {
        var user = await _users.GetByRefreshTokenAsync(refreshToken)
            ?? throw new UnauthorizedAccessException("Invalid refresh token.");

        if (!user.RefreshTokenExpiresAt.HasValue || user.RefreshTokenExpiresAt.Value < DateTime.UtcNow)
            throw new UnauthorizedAccessException("Refresh token expired.");

        string displayName;
        int profileId;

        if (user.Role == "Parent")
        {
            var parent = await _children.GetParentByUserIdAsync(user.Id)
                ?? throw new InvalidOperationException("Parent profile not found.");
            displayName = parent.DisplayName;
            profileId = parent.Id;
        }
        else
        {
            var child = await _children.GetByUserIdAsync(user.Id)
                ?? throw new InvalidOperationException("Child profile not found.");
            displayName = child.DisplayName;
            profileId = child.Id;
        }

        var token = _jwt.GenerateToken(user, profileId, displayName);
        var newRefresh = GenerateRefreshToken();
        var refreshExpiry = DateTime.UtcNow.AddDays(7);
        await _users.SetRefreshTokenAsync(user.Id, newRefresh, refreshExpiry);
        return new AuthResponse(token, user.Role, user.Id, displayName, newRefresh);
    }

    public async Task LogoutAsync(string refreshToken)
    {
        var user = await _users.GetByRefreshTokenAsync(refreshToken);
        if (user is null)
        {
            return;
        }

        await _users.ClearRefreshTokenAsync(user.Id);
    }

    public async Task<MeResponse> GetMeAsync(int userId)
    {
        var user = await _users.GetByIdAsync(userId)
            ?? throw new InvalidOperationException("User not found.");

        int? profileId = null;
        string displayName = user.Email;

        if (user.Role == "Parent")
        {
            var parent = await _children.GetParentByUserIdAsync(userId);
            profileId = parent?.Id;
            displayName = parent?.DisplayName ?? displayName;
        }
        else
        {
            var child = await _children.GetByUserIdAsync(userId);
            profileId = child?.Id;
            displayName = child?.DisplayName ?? displayName;
        }

        return new MeResponse(user.Id, user.Email, user.Role, displayName, profileId);
    }

    private static string NormalizeEmail(string email) => email.Trim().ToLowerInvariant();

    private static string GetPendingRegistrationKey(string email) => $"{PendingRegistrationPrefix}{email}";

    private static string GenerateOtp() => RandomNumberGenerator.GetInt32(100000, 1000000).ToString();

    private static string GenerateRefreshToken()
    {
        var bytes = RandomNumberGenerator.GetBytes(64);
        return Convert.ToBase64String(bytes);
    }
}
