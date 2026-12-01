import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Achievement } from "@/models/Achievement";
import { UserAchievement } from "@/models/UserAchievement";
import { User } from "@/models/User";
import { Task } from "@/models/Task";
import { HabitCompletion } from "@/models/HabitCompletion";
import { Mood } from "@/models/Mood";
import { Journal } from "@/models/Journal";
import { ChallengeCompletion } from "@/models/ChallengeCompletion";
import { getSessionFromRequest } from "@/lib/auth";

const defaultAchievements = [
  {
    code: "FIRST_TASK",
    title: "First Step",
    description: "Mark your first daily task complete",
    icon: "CheckCircle2",
    category: "tasks",
    requirementThreshold: 1,
    points: 20,
  },
  {
    code: "TASK_MASTER_10",
    title: "Master of Action",
    description: "Complete 10 total daily tasks",
    icon: "CheckCircle2",
    category: "tasks",
    requirementThreshold: 10,
    points: 50,
  },
  {
    code: "STREAK_3",
    title: "Spark Ignited",
    description: "Maintain any habit streak for 3 continuous days",
    icon: "Flame",
    category: "habits",
    requirementThreshold: 3,
    points: 30,
  },
  {
    code: "STREAK_7",
    title: "Unshakable Routine",
    description: "Reach a 7-day habit streak",
    icon: "Flame",
    category: "habits",
    requirementThreshold: 7,
    points: 100,
  },
  {
    code: "FIRST_JOURNAL",
    title: "Mindful Words",
    description: "Write your first entry in your personal journal",
    icon: "BookOpen",
    category: "journal",
    requirementThreshold: 1,
    points: 25,
  },
  {
    code: "MOOD_WEEK",
    title: "Emotional Clarity",
    description: "Log your mood on 7 different days",
    icon: "Smile",
    category: "mood",
    requirementThreshold: 7,
    points: 75,
  },
  {
    code: "CHALLENGE_CHAMPION",
    title: "Explorer Spirit",
    description: "Conquer 5 curated daily challenges",
    icon: "Trophy",
    category: "challenges",
    requirementThreshold: 5,
    points: 80,
  },
];

export async function GET(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    await connectToDatabase();

    // Seed achievements if empty
    const count = await Achievement.countDocuments();
    if (count === 0) {
      await Achievement.insertMany(defaultAchievements);
    }

    const allAchievements = await Achievement.find().lean();
    let userPoints = 0;
    let unlockedMap = new Map<string, Date>();

    if (session) {
      const user = await User.findById(session.userId).lean();
      userPoints = user?.points || 0;

      const userUnlocks = await UserAchievement.find({ userId: session.userId }).lean();
      userUnlocks.forEach((u) => unlockedMap.set(u.achievementId.toString(), u.unlockedAt));
    }

    const enriched = allAchievements.map((a: any) => ({
      ...a,
      unlockedAt: unlockedMap.get(a._id.toString()) || null,
      progress: unlockedMap.has(a._id.toString()) ? a.requirementThreshold : 0,
    }));

    return NextResponse.json({
      achievements: enriched,
      totalPoints: userPoints,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
