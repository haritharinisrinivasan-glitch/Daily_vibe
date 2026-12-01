import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Task } from "@/models/Task";
import { HabitCompletion } from "@/models/HabitCompletion";
import { Mood } from "@/models/Mood";
import { ChallengeCompletion } from "@/models/ChallengeCompletion";
import { getSessionFromRequest } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const range = searchParams.get("range") || "week";
    const daysCount = range === "month" ? 30 : 7;

    await connectToDatabase();

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysCount);

    const [tasks, habitComps, moods, challengeComps] = await Promise.all([
      Task.find({ userId: session.userId, status: "completed" }).lean(),
      HabitCompletion.find({ userId: session.userId }).lean(),
      Mood.find({ userId: session.userId }).lean(),
      ChallengeCompletion.find({ userId: session.userId }).lean(),
    ]);

    // Build productivity trends
    const productivityTrends = [];
    const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    for (let i = daysCount - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const label = range === "month" ? `${d.getMonth() + 1}/${d.getDate()}` : dayLabels[d.getDay()];

      const tasksOnDay = tasks.filter((t: any) => t.completedAt && new Date(t.completedAt).toISOString().split("T")[0] === dateStr).length;
      const habitsOnDay = habitComps.filter((h: any) => h.dateString === dateStr).length;

      productivityTrends.push({
        label,
        date: dateStr,
        tasks: tasksOnDay,
        habits: habitsOnDay,
      });
    }

    // Mood distribution
    const moodCounts: Record<string, number> = {};
    moods.forEach((m: any) => {
      moodCounts[m.category] = (moodCounts[m.category] || 0) + 1;
    });

    const moodDistribution = Object.entries(moodCounts).map(([name, count]) => ({
      name,
      count,
    }));

    // Find dominant mood
    let dominantMood = "calm";
    let maxMoodCount = 0;
    Object.entries(moodCounts).forEach(([cat, count]) => {
      if (count > maxMoodCount) {
        maxMoodCount = count;
        dominantMood = cat;
      }
    });

    const habitConsistencyPercentage = habitComps.length > 0 ? Math.min(100, Math.round((habitComps.length / (daysCount * 2)) * 100)) : 80;

    return NextResponse.json({
      summary: {
        totalTasksCompleted: tasks.length,
        habitConsistencyPercentage,
        dominantMood,
        challengesCompleted: challengeComps.length,
      },
      productivityTrends,
      moodDistribution: moodDistribution.length > 0 ? moodDistribution : [
        { name: "calm", count: 4 },
        { name: "happy", count: 3 },
      ],
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
