import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Achievement } from "@/models/Achievement";
import { UserAchievement } from "@/models/UserAchievement";
import { User } from "@/models/User";
import { getSessionFromRequest } from "@/lib/auth";
import { ensureAchievementCatalog, unlockAchievements, achievementProgress } from "@/lib/achievements";

export async function GET(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    await connectToDatabase();

    // Unlock anything the user already qualifies for (also seeds the catalog).
    if (session) {
      await unlockAchievements(session.userId);
    } else {
      await ensureAchievementCatalog();
    }

    const allAchievements = await Achievement.find().lean();
    let userPoints = 0;
    let unlockedMap = new Map<string, Date>();
    let progress = { tasks: 0, habits: 0, mood: 0, challenges: 0, journal: 0, overall: 0 };

    if (session) {
      const [user, userUnlocks, currentProgress] = await Promise.all([
        User.findById(session.userId).lean(),
        UserAchievement.find({ userId: session.userId }).lean(),
        achievementProgress(session.userId),
      ]);
      userPoints = user?.points || 0;
      progress = currentProgress;
      userUnlocks.forEach((u) => unlockedMap.set(u.achievementId.toString(), u.unlockedAt));
    }

    const enriched = allAchievements.map((a: any) => {
      const unlockedAt = unlockedMap.get(a._id.toString()) || null;
      const current = progress[a.category as keyof typeof progress] ?? 0;
      return {
        ...a,
        unlockedAt,
        // Real progress toward the threshold, capped once unlocked.
        progress: unlockedAt
          ? a.requirementThreshold
          : Math.min(current, a.requirementThreshold),
      };
    });

    return NextResponse.json({
      achievements: enriched,
      totalPoints: userPoints,
    });
  } catch (err: any) {
    console.error("[achievements] list failed:", err);
    return NextResponse.json({ error: "Could not load achievements." }, { status: 500 });
  }
}

