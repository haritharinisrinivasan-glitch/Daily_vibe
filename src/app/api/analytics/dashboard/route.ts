import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Task } from "@/models/Task";
import { Habit } from "@/models/Habit";
import { HabitCompletion } from "@/models/HabitCompletion";
import { Mood } from "@/models/Mood";
import { Challenge } from "@/models/Challenge";
import { ChallengeCompletion } from "@/models/ChallengeCompletion";
import { getSessionFromRequest } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    await connectToDatabase();

    const todayStr = new Date().toISOString().split("T")[0];

    // Fallback guest user data if session is not present yet
    let user = session ? await User.findById(session.userId).lean() : null;
    const userId = session?.userId;

    const [tasks, habits, todayCompletions, todayMood, dailyChallenge] = await Promise.all([
      userId ? Task.find({ userId }).sort({ createdAt: -1 }).lean() : [],
      userId ? Habit.find({ userId, archived: false }).lean() : [],
      userId ? HabitCompletion.find({ userId, dateString: todayStr }).lean() : [],
      userId ? Mood.findOne({ userId, dateString: todayStr }).lean() : null,
      Challenge.findOne({ period: "daily", active: true }).lean(),
    ]);

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t: any) => t.status === "completed").length;
    const pendingTasks = tasks.filter((t: any) => t.status === "pending");

    const totalHabits = habits.length;
    const completedHabitIds = new Set(todayCompletions.map((c: any) => c.habitId.toString()));
    const enrichedHabits = habits.map((h: any) => ({
      ...h,
      isCompletedToday: completedHabitIds.has(h._id.toString()),
    }));
    const completedTodayCount = enrichedHabits.filter((h: any) => h.isCompletedToday).length;

    // Past 7 days activity — real per-day counts, not today's numbers repeated.
    const weeklyActivity: { day: string; tasksCompleted: number; habitsCompleted: number }[] = [];
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    const windowStart = new Date();
    windowStart.setUTCHours(0, 0, 0, 0);
    windowStart.setUTCDate(windowStart.getUTCDate() - 6);
    const windowStartDay = windowStart.toISOString().split("T")[0];

    const [weekHabitCompletions, weekCompletedTasks] = userId
      ? await Promise.all([
          HabitCompletion.find({ userId, dateString: { $gte: windowStartDay } })
            .select("dateString")
            .lean(),
          Task.find({ userId, status: "completed", completedAt: { $gte: windowStart } })
            .select("completedAt")
            .lean(),
        ])
      : [[], []];

    const habitsByDay = new Map<string, number>();
    weekHabitCompletions.forEach((c: any) => {
      habitsByDay.set(c.dateString, (habitsByDay.get(c.dateString) || 0) + 1);
    });

    const tasksByDay = new Map<string, number>();
    weekCompletedTasks.forEach((t: any) => {
      if (!t.completedAt) return;
      const key = new Date(t.completedAt).toISOString().split("T")[0];
      tasksByDay.set(key, (tasksByDay.get(key) || 0) + 1);
    });

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setUTCHours(0, 0, 0, 0);
      d.setUTCDate(d.getUTCDate() - i);
      const key = d.toISOString().split("T")[0];
      weeklyActivity.push({
        day: days[d.getUTCDay()],
        tasksCompleted: tasksByDay.get(key) || 0,
        habitsCompleted: habitsByDay.get(key) || 0,
      });
    }

    return NextResponse.json({
      user: {
        name: user?.name || "Friend",
        email: user?.email || "guest@dailyvibe.com",
        avatarUrl: user?.avatarUrl,
        points: user?.points || 0,
        streakCount: user?.streakCount || 0,
      },
      quote: {
        text: "Simplicity is the soul of efficiency and the heart of peace.",
        author: "Austin Freeman",
      },
      tasksSummary: {
        total: totalTasks,
        completed: completedTasks,
        completionPercentage: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
        pendingTasks,
      },
      habitsSummary: {
        total: totalHabits,
        completedToday: completedTodayCount,
        completionPercentage: totalHabits > 0 ? Math.round((completedTodayCount / totalHabits) * 100) : 0,
        habits: enrichedHabits,
      },
      todayMood,
      dailyChallenge,
      weeklyActivity,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
