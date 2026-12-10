import { Achievement } from "@/models/Achievement";
import { UserAchievement } from "@/models/UserAchievement";
import { User } from "@/models/User";
import { Task } from "@/models/Task";
import { Habit } from "@/models/Habit";
import { Mood } from "@/models/Mood";
import { Journal } from "@/models/Journal";
import { ChallengeCompletion } from "@/models/ChallengeCompletion";
import { defaultAchievements } from "@/lib/achievementDefaults";
import type { IUnlockedAchievement } from "@/types";

/**
 * Nothing used to create `UserAchievement` rows, so every achievement stayed
 * locked forever and the +points reward was never paid. This module evaluates
 * the catalog against real activity and records unlocks.
 */

export async function ensureAchievementCatalog() {
  const count = await Achievement.countDocuments();
  if (count === 0) {
    try {
      await Achievement.insertMany(defaultAchievements as any);
    } catch {
      // Another request seeded it first; harmless.
    }
  }
  return Achievement.find().lean();
}

export interface AchievementProgress {
  tasks: number;
  habits: number;
  mood: number;
  challenges: number;
  journal: number;
  overall: number;
}

/** Current standing per achievement category. Habits count the best streak. */
export async function achievementProgress(userId: string): Promise<AchievementProgress> {
  const [completedTasks, habits, journals, moods, challenges] = await Promise.all([
    Task.countDocuments({ userId, status: "completed" }),
    Habit.find({ userId }).select("streak bestStreak").lean(),
    Journal.countDocuments({ userId }),
    Mood.countDocuments({ userId }),
    ChallengeCompletion.countDocuments({ userId }),
  ]);

  const bestStreak = (habits as any[]).reduce(
    (max, h) => Math.max(max, h.bestStreak || 0, h.streak || 0),
    0
  );

  return {
    tasks: completedTasks,
    habits: bestStreak,
    journal: journals,
    mood: moods,
    challenges,
    // Nothing uses "overall" today; treat it as total completed actions.
    overall: completedTasks + journals + moods + challenges,
  };
}

export interface UnlockedAchievement {
  code: string;
  title: string;
  description: string;
  icon: string;
  points: number;
}

/**
 * Grants every achievement the user now qualifies for and returns the new
 * ones. Points are paid only when the unlock row is actually inserted, so a
 * double call can never pay twice.
 */
export async function unlockAchievements(userId: string): Promise<IUnlockedAchievement[]> {
  const [catalog, progress, existing] = await Promise.all([
    ensureAchievementCatalog(),
    achievementProgress(userId),
    UserAchievement.find({ userId }).select("achievementId").lean(),
  ]);

  const owned = new Set((existing as any[]).map((e) => e.achievementId.toString()));
  const unlocked: IUnlockedAchievement[] = [];

  for (const achievement of catalog as any[]) {
    if (owned.has(achievement._id.toString())) continue;

    const current = progress[achievement.category as keyof AchievementProgress] ?? 0;
    if (current < achievement.requirementThreshold) continue;

    try {
      await UserAchievement.create({
        userId,
        achievementId: achievement._id,
        unlockedAt: new Date(),
      });
    } catch (err: any) {
      // Unique index: a concurrent request already unlocked it. Never pay twice.
      if (err?.code === 11000) continue;
      console.error("[achievements] unlock failed:", err);
      continue;
    }

    await User.findByIdAndUpdate(userId, { $inc: { points: achievement.points } });

    unlocked.push({
      code: achievement.code,
      title: achievement.title,
      description: achievement.description,
      icon: achievement.icon,
      points: achievement.points,
    });
  }

  return unlocked;
}
