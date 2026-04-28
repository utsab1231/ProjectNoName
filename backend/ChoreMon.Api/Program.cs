using System.Text;
using ChoreMon.Api.Auth;
using ChoreMon.Api.Repositories;
using ChoreMon.Api.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using ChoreMon.Api.Data;
using Microsoft.IdentityModel.Tokens;

using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

// ── EF Core DbContext
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// ── Caching ──────────────────────────────────────────────────────────────────
builder.Services.AddMemoryCache();

// ── Repositories ─────────────────────────────────────────────────────────────
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<IChildRepository, ChildRepository>();
builder.Services.AddScoped<IChoreRepository, ChoreRepository>();
builder.Services.AddScoped<IRewardRepository, RewardRepository>();
builder.Services.AddScoped<IGamificationRepository, GamificationRepository>();

// ── Services ─────────────────────────────────────────────────────────────────
builder.Services.AddScoped<GamificationService>();
builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<ChildService>();
builder.Services.AddScoped<ChoreService>();
builder.Services.AddScoped<RewardService>();
builder.Services.AddHttpClient<IEmailService, BrevoEmailService>();

// ── JWT ───────────────────────────────────────────────────────────────────────
var jwtSettings = builder.Configuration.GetSection("JwtSettings").Get<JwtSettings>()!;
builder.Services.AddSingleton(jwtSettings);
builder.Services.AddSingleton<JwtTokenService>();

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtSettings.Issuer,
            ValidAudience = jwtSettings.Audience,
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(jwtSettings.SecretKey))
        };
    });

builder.Services.AddAuthorization();

// ── CORS ──────────────────────────────────────────────────────────────────────
builder.Services.AddCors(options =>
{
    options.AddPolicy("ChoreMon", policy =>
        policy.WithOrigins("http://localhost:5001", "http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials());
});

// ── Controllers + OpenAPI (built-in .NET 10) ─────────────────────────────────
builder.Services.AddControllers();
builder.Services.AddOpenApi();

var app = builder.Build();

// ── Middleware Pipeline ───────────────────────────────────────────────────────
// Native .NET 10 OpenAPI — browse /openapi/v1.json
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi(); // GET /openapi/v1.json
    app.MapScalarApiReference(); // GET /scalar/v1
}

app.UseCors("ChoreMon");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();
