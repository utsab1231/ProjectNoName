-- ChoreMon Seed Data
-- Run AFTER schema.sql

USE ChoreMon;
GO

-- ─────────────────────────────────────────────────────────────
-- Badges (seeded definitively — IDs must match GamificationService constants)
-- ─────────────────────────────────────────────────────────────
SET IDENTITY_INSERT Badges ON;
INSERT INTO Badges (Id, Name, Description, IconName, UnlockCriteria) VALUES
(1, 'First Chore Done',  'Completed your very first chore!',          'Star',    'complete_1_chore'),
(2, '3-Day Streak',      'Completed chores 3 days in a row!',         'Flame',   'daily_streak_3'),
(3, '7-Day Streak',      'An entire week of daily chores — amazing!', 'Flame',   'daily_streak_7'),
(4, 'Level 3 Hero',      'Reached Level 3 — keep it up!',            'Medal',   'reach_level_3'),
(5, 'Level 5 Champion',  'Reached Level 5 — you are a champion!',    'Trophy',  'reach_level_5'),
(6, 'Perfect Week',      'Completed ALL assigned chores this week!',  'Diamond', 'perfect_week');
SET IDENTITY_INSERT Badges OFF;
GO

-- ─────────────────────────────────────────────────────────────
-- Parent user: sarah@example.com / Password123!
-- BCrypt hash of "Password123!"
-- ─────────────────────────────────────────────────────────────
DECLARE @parentUserId INT;
DECLARE @parentId     INT;

INSERT INTO Users (Email, PasswordHash, Role, CreatedAt)
VALUES ('sarah@example.com',
        '$2a$11$MHGJpwF.T0VYFUCO.w8Txe8Mkbrtd4On4w2jzGiz6kX..jrVZLHTi',
        'Parent', GETUTCDATE());
SET @parentUserId = SCOPE_IDENTITY();

INSERT INTO Parents (UserId, DisplayName) VALUES (@parentUserId, 'Sarah Johnson');
SET @parentId = SCOPE_IDENTITY();

-- ─────────────────────────────────────────────────────────────
-- Child users: alex / emma (password: KidPass123!)
-- ─────────────────────────────────────────────────────────────
DECLARE @alexUserId  INT;
DECLARE @emmaUserId  INT;
DECLARE @alexId      INT;
DECLARE @emmaId      INT;

INSERT INTO Users (Email, PasswordHash, Role, CreatedAt)
VALUES ('alex@example.com',
        '$2a$11$Pr4rPczburEXHCsBYhbL0ut2kqJCWO2b5JpzmeSBTqGyHm9UrN1DG',
        'Child', GETUTCDATE());
SET @alexUserId = SCOPE_IDENTITY();

INSERT INTO Users (Email, PasswordHash, Role, CreatedAt)
VALUES ('emma@example.com',
        '$2a$11$Pr4rPczburEXHCsBYhbL0ut2kqJCWO2b5JpzmeSBTqGyHm9UrN1DG',
        'Child', GETUTCDATE());
SET @emmaUserId = SCOPE_IDENTITY();

INSERT INTO Children (UserId, ParentId, DisplayName, TotalPoints, CurrentXP, Level,
                      CurrentDailyStreak, CurrentWeeklyStreak, LongestDailyStreak, LongestWeeklyStreak)
VALUES (@alexUserId, @parentId, 'Alex', 250, 250, 3, 5, 1, 7, 2);
SET @alexId = SCOPE_IDENTITY();

INSERT INTO Children (UserId, ParentId, DisplayName, TotalPoints, CurrentXP, Level,
                      CurrentDailyStreak, CurrentWeeklyStreak, LongestDailyStreak, LongestWeeklyStreak)
VALUES (@emmaUserId, @parentId, 'Emma', 150, 150, 2, 3, 0, 5, 1);
SET @emmaId = SCOPE_IDENTITY();

-- ─────────────────────────────────────────────────────────────
-- Chores
-- ─────────────────────────────────────────────────────────────
DECLARE @choreIds TABLE (Id INT, Name NVARCHAR(200));
DECLARE @chore1 INT, @chore2 INT, @chore3 INT, @chore4 INT,
        @chore5 INT, @chore6 INT, @chore7 INT, @chore8 INT;

INSERT INTO Chores (ParentId, Name, Description, Difficulty, PointValue, RepeatSchedule)
VALUES (@parentId, 'Make Bed',            'Make your bed every morning',                1, 10,  'Daily');
SET @chore1 = SCOPE_IDENTITY();

INSERT INTO Chores (ParentId, Name, Description, Difficulty, PointValue, RepeatSchedule)
VALUES (@parentId, 'Do Dishes',           'Wash and dry the dishes after dinner',       2, 20,  'Daily');
SET @chore2 = SCOPE_IDENTITY();

INSERT INTO Chores (ParentId, Name, Description, Difficulty, PointValue, RepeatSchedule)
VALUES (@parentId, 'Clean Room',          'Tidy up your room completely',               3, 30,  'Weekly');
SET @chore3 = SCOPE_IDENTITY();

INSERT INTO Chores (ParentId, Name, Description, Difficulty, PointValue, RepeatSchedule)
VALUES (@parentId, 'Take Out Trash',      'Take the trash bags out to the bin',         1, 10,  'Daily');
SET @chore4 = SCOPE_IDENTITY();

INSERT INTO Chores (ParentId, Name, Description, Difficulty, PointValue, RepeatSchedule)
VALUES (@parentId, 'Feed Pet',            'Feed the pet and refresh their water bowl',  2, 15,  'Daily');
SET @chore5 = SCOPE_IDENTITY();

INSERT INTO Chores (ParentId, Name, Description, Difficulty, PointValue, RepeatSchedule)
VALUES (@parentId, 'Vacuum Living Room',  'Vacuum the living room thoroughly',          3, 25,  'Weekly');
SET @chore6 = SCOPE_IDENTITY();

INSERT INTO Chores (ParentId, Name, Description, Difficulty, PointValue, RepeatSchedule)
VALUES (@parentId, 'Set Table',           'Set the table before dinner',                1, 10,  'Daily');
SET @chore7 = SCOPE_IDENTITY();

INSERT INTO Chores (ParentId, Name, Description, Difficulty, PointValue, RepeatSchedule)
VALUES (@parentId, 'Water Plants',        'Water all the indoor plants',                2, 15,  'Weekly');
SET @chore8 = SCOPE_IDENTITY();

-- ─────────────────────────────────────────────────────────────
-- Assign chores (today's date)
-- ─────────────────────────────────────────────────────────────
DECLARE @today DATE = CAST(GETUTCDATE() AS DATE);

-- Alex's chores
INSERT INTO AssignedChores (ChoreId, ChildId, DueDate, Status)
VALUES (@chore1, @alexId, @today, 'Pending'),
       (@chore2, @alexId, @today, 'Submitted'),
       (@chore3, @alexId, @today, 'Approved'),
       (@chore5, @alexId, @today, 'Pending');

-- Emma's chores
INSERT INTO AssignedChores (ChoreId, ChildId, DueDate, Status)
VALUES (@chore1, @emmaId, @today, 'Pending'),
       (@chore7, @emmaId, @today, 'Pending'),
       (@chore4, @emmaId, @today, 'Submitted');

-- ─────────────────────────────────────────────────────────────
-- Rewards
-- ─────────────────────────────────────────────────────────────
INSERT INTO Rewards (ParentId, Name, Description, PointCost, IsActive) VALUES
(@parentId, '30 min Extra Screen Time', 'Earn 30 bonus minutes of screen time', 50,  1),
(@parentId, 'Choose Dinner Menu',       'You pick what we eat for dinner!',     100, 1),
(@parentId, 'Movie Night Pick',         'Choose the family movie night film',   150, 1),
(@parentId, '$5 Allowance Bonus',       'Extra $5 added to your allowance',     200, 1),
(@parentId, 'New Book or Game',         'Pick a new book or small game',        500, 1);

-- ─────────────────────────────────────────────────────────────
-- Award Alex some badges (he has 5-day streak and Level 3)
-- ─────────────────────────────────────────────────────────────
INSERT INTO ChildBadges (ChildId, BadgeId) VALUES
(@alexId, 1), -- First Chore Done
(@alexId, 2), -- 3-Day Streak
(@alexId, 4); -- Level 3 Hero

-- Award Emma some badges
INSERT INTO ChildBadges (ChildId, BadgeId) VALUES
(@emmaId, 1), -- First Chore Done
(@emmaId, 2); -- 3-Day Streak

PRINT 'ChoreMon seed data inserted successfully.';
GO
