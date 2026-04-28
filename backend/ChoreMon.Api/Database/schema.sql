-- ChoreMon Database Schema
-- Run against: ChoreMon (SQL Server)

USE master;
GO

IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'ChoreMon')
    CREATE DATABASE ChoreMon;
GO

USE ChoreMon;
GO

-- ─────────────────────────────────────────────────────────────
-- Drop in reverse order of dependencies
-- ─────────────────────────────────────────────────────────────
DROP TABLE IF EXISTS ChildBadges;
DROP TABLE IF EXISTS Badges;
DROP TABLE IF EXISTS RedeemedRewards;
DROP TABLE IF EXISTS Rewards;
DROP TABLE IF EXISTS Streaks;
DROP TABLE IF EXISTS CompletedChores;
DROP TABLE IF EXISTS AssignedChores;
DROP TABLE IF EXISTS Chores;
DROP TABLE IF EXISTS Children;
DROP TABLE IF EXISTS Parents;
DROP TABLE IF EXISTS Users;
GO

-- ─────────────────────────────────────────────────────────────
-- Users (base auth table)
-- ─────────────────────────────────────────────────────────────
CREATE TABLE Users (
    Id           INT IDENTITY(1,1) PRIMARY KEY,
    Email        NVARCHAR(255) NOT NULL,
    PasswordHash NVARCHAR(512) NOT NULL,
    Role         NVARCHAR(20)  NOT NULL DEFAULT 'Parent', -- Parent | Child
    CreatedAt    DATETIME2     NOT NULL DEFAULT GETUTCDATE(),
    RefreshToken NVARCHAR(512) NULL,
    RefreshTokenExpiresAt DATETIME2 NULL
);
CREATE UNIQUE INDEX IX_Users_Email ON Users(Email);
GO

-- ─────────────────────────────────────────────────────────────
-- Parents
-- ─────────────────────────────────────────────────────────────
CREATE TABLE Parents (
    Id          INT IDENTITY(1,1) PRIMARY KEY,
    UserId      INT           NOT NULL REFERENCES Users(Id) ON DELETE CASCADE,
    DisplayName NVARCHAR(100) NOT NULL
);
GO

-- ─────────────────────────────────────────────────────────────
-- Children
-- ─────────────────────────────────────────────────────────────
CREATE TABLE Children (
    Id                   INT IDENTITY(1,1) PRIMARY KEY,
    UserId               INT            NOT NULL REFERENCES Users(Id) ON DELETE NO ACTION,
    ParentId             INT            NOT NULL REFERENCES Parents(Id) ON DELETE CASCADE,
    DisplayName          NVARCHAR(100)  NOT NULL,
    AvatarUrl            NVARCHAR(512)  NULL,
    TotalPoints          INT            NOT NULL DEFAULT 0,
    CurrentXP            INT            NOT NULL DEFAULT 0,
    Level                INT            NOT NULL DEFAULT 1,
    CurrentDailyStreak   INT            NOT NULL DEFAULT 0,
    CurrentWeeklyStreak  INT            NOT NULL DEFAULT 0,
    LongestDailyStreak   INT            NOT NULL DEFAULT 0,
    LongestWeeklyStreak  INT            NOT NULL DEFAULT 0
);
CREATE INDEX IX_Children_ParentId ON Children(ParentId);
GO

-- ─────────────────────────────────────────────────────────────
-- Chores (templates)
-- ─────────────────────────────────────────────────────────────
CREATE TABLE Chores (
    Id             INT IDENTITY(1,1) PRIMARY KEY,
    ParentId       INT            NOT NULL REFERENCES Parents(Id) ON DELETE CASCADE,
    Name           NVARCHAR(200)  NOT NULL,
    Description    NVARCHAR(500)  NULL,
    Difficulty     INT            NOT NULL DEFAULT 1 CHECK (Difficulty BETWEEN 1 AND 5),
    PointValue     INT            NOT NULL DEFAULT 10,
    RepeatSchedule NVARCHAR(20)   NOT NULL DEFAULT 'None', -- None | Daily | Weekly
    CreatedAt      DATETIME2      NOT NULL DEFAULT GETUTCDATE()
);
GO

-- ─────────────────────────────────────────────────────────────
-- AssignedChores
-- ─────────────────────────────────────────────────────────────
CREATE TABLE AssignedChores (
    Id         INT IDENTITY(1,1) PRIMARY KEY,
    ChoreId    INT       NOT NULL REFERENCES Chores(Id) ON DELETE CASCADE,
    ChildId    INT       NOT NULL REFERENCES Children(Id) ON DELETE NO ACTION,
    DueDate    DATETIME2 NOT NULL,
    Status     NVARCHAR(20) NOT NULL DEFAULT 'Pending', -- Pending | Submitted | Approved | Rejected
    AssignedAt DATETIME2    NOT NULL DEFAULT GETUTCDATE()
);
CREATE INDEX IX_AssignedChores_ChildId_DueDate ON AssignedChores(ChildId, DueDate);
CREATE INDEX IX_AssignedChores_Status ON AssignedChores(Status);
GO

-- ─────────────────────────────────────────────────────────────
-- CompletedChores
-- ─────────────────────────────────────────────────────────────
CREATE TABLE CompletedChores (
    Id               INT IDENTITY(1,1) PRIMARY KEY,
    AssignedChoreId  INT           NOT NULL REFERENCES AssignedChores(Id) ON DELETE CASCADE,
    CompletedAt      DATETIME2     NOT NULL DEFAULT GETUTCDATE(),
    ImageUrl         NVARCHAR(512) NULL,
    ParentNote       NVARCHAR(500) NULL,
    PointsAwarded    INT           NOT NULL DEFAULT 0,
    XPAwarded        INT           NOT NULL DEFAULT 0
);
CREATE INDEX IX_CompletedChores_AssignedChoreId ON CompletedChores(AssignedChoreId);
GO

-- ─────────────────────────────────────────────────────────────
-- Rewards
-- ─────────────────────────────────────────────────────────────
CREATE TABLE Rewards (
    Id          INT IDENTITY(1,1) PRIMARY KEY,
    ParentId    INT           NOT NULL REFERENCES Parents(Id) ON DELETE CASCADE,
    Name        NVARCHAR(200) NOT NULL,
    Description NVARCHAR(500) NULL,
    PointCost   INT           NOT NULL DEFAULT 50,
    ImageUrl    NVARCHAR(512) NULL,
    IsActive    BIT           NOT NULL DEFAULT 1
);
GO

-- ─────────────────────────────────────────────────────────────
-- RedeemedRewards
-- ─────────────────────────────────────────────────────────────
CREATE TABLE RedeemedRewards (
    Id          INT IDENTITY(1,1) PRIMARY KEY,
    RewardId    INT       NOT NULL REFERENCES Rewards(Id) ON DELETE NO ACTION,
    ChildId     INT       NOT NULL REFERENCES Children(Id) ON DELETE NO ACTION,
    PointsSpent INT       NOT NULL,
    RedeemedAt  DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    Status      NVARCHAR(20) NOT NULL DEFAULT 'Pending' -- Pending | Fulfilled
);
GO

-- ─────────────────────────────────────────────────────────────
-- Badges
-- ─────────────────────────────────────────────────────────────
CREATE TABLE Badges (
    Id             INT IDENTITY(1,1) PRIMARY KEY,
    Name           NVARCHAR(100) NOT NULL,
    Description    NVARCHAR(300) NULL,
    IconName       NVARCHAR(100) NOT NULL,
    UnlockCriteria NVARCHAR(300) NOT NULL
);
GO

-- ─────────────────────────────────────────────────────────────
-- ChildBadges
-- ─────────────────────────────────────────────────────────────
CREATE TABLE ChildBadges (
    Id         INT IDENTITY(1,1) PRIMARY KEY,
    ChildId    INT       NOT NULL REFERENCES Children(Id) ON DELETE CASCADE,
    BadgeId    INT       NOT NULL REFERENCES Badges(Id) ON DELETE NO ACTION,
    UnlockedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE()
);
GO

-- ─────────────────────────────────────────────────────────────
-- Streaks
-- ─────────────────────────────────────────────────────────────
CREATE TABLE Streaks (
    Id        INT IDENTITY(1,1) PRIMARY KEY,
    ChildId   INT          NOT NULL REFERENCES Children(Id) ON DELETE CASCADE,
    Type      NVARCHAR(20) NOT NULL DEFAULT 'Daily', -- Daily | Weekly
    StartDate DATE         NOT NULL,
    EndDate   DATE         NULL,
    Count     INT          NOT NULL DEFAULT 1
);
GO

PRINT 'ChoreMon schema created successfully.';
