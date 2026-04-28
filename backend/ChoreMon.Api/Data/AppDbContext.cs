using Microsoft.EntityFrameworkCore;
using ChoreMon.Api.Models;

namespace ChoreMon.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users { get; set; } = null!;
    public DbSet<Parent> Parents { get; set; } = null!;
    public DbSet<Child> Children { get; set; } = null!;
    public DbSet<Chore> Chores { get; set; } = null!;
    public DbSet<AssignedChore> AssignedChores { get; set; } = null!;
    public DbSet<CompletedChore> CompletedChores { get; set; } = null!;
    public DbSet<Reward> Rewards { get; set; } = null!;
    public DbSet<RedeemedReward> RedeemedRewards { get; set; } = null!;
    public DbSet<Badge> Badges { get; set; } = null!;
    public DbSet<ChildBadge> ChildBadges { get; set; } = null!;
    public DbSet<Streak> Streaks { get; set; } = null!;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>(b =>
        {
            b.ToTable("Users");
            b.HasKey(x => x.Id);
            b.HasIndex(x => x.Email).HasDatabaseName("IX_Users_Email");
            b.Property(x => x.Email).IsRequired().HasMaxLength(255);
            b.Property(x => x.PasswordHash).IsRequired().HasMaxLength(512);
            b.Property(x => x.RefreshToken).HasMaxLength(512);
            b.Property(x => x.Role).IsRequired().HasMaxLength(20).HasDefaultValue("Parent");
        });

        modelBuilder.Entity<Parent>(b =>
        {
            b.ToTable("Parents");
            b.HasKey(x => x.Id);
            b.Property(x => x.DisplayName).IsRequired().HasMaxLength(100);
            b.HasIndex(x => x.UserId);
        });

        modelBuilder.Entity<Child>(b =>
        {
            b.ToTable("Children");
            b.HasKey(x => x.Id);
        });

        modelBuilder.Entity<Chore>(b =>
        {
            b.ToTable("Chores");
            b.HasKey(x => x.Id);
        });

        modelBuilder.Entity<AssignedChore>(b =>
        {
            b.ToTable("AssignedChores");
            b.HasKey(x => x.Id);
        });

        modelBuilder.Entity<CompletedChore>(b =>
        {
            b.ToTable("CompletedChores");
            b.HasKey(x => x.Id);
        });

        modelBuilder.Entity<Reward>(b =>
        {
            b.ToTable("Rewards");
            b.HasKey(x => x.Id);
        });

        modelBuilder.Entity<RedeemedReward>(b =>
        {
            b.ToTable("RedeemedRewards");
            b.HasKey(x => x.Id);
        });

        modelBuilder.Entity<Badge>(b =>
        {
            b.ToTable("Badges");
            b.HasKey(x => x.Id);
        });

        modelBuilder.Entity<ChildBadge>(b =>
        {
            b.ToTable("ChildBadges");
            b.HasKey(x => x.Id);
        });

        modelBuilder.Entity<Streak>(b =>
        {
            b.ToTable("Streaks");
            b.HasKey(x => x.Id);
        });
    }
}
