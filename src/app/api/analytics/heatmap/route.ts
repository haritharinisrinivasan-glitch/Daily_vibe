import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { HabitCompletion } from "@/models/HabitCompletion";
import { Task } from "@/models/Task";
import { Mood } from "@/models/Mood";
import { getSessionFromRequest } from "@/lib/auth";

const MAX_DAYS = 182;
const DEFAULT_DAYS = 91;

function dayString(date: Date) {
  return date.toISOString().split("T")[0];
}

/**
 * Per-day activity for the consistency grid. Counts habit ticks, completed
 * tasks and mood logs so the heatmap reflects real history rather than a
 * synthetic "this week" summary.
 */
export async function GET(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const requested = parseInt(searchParams.get("days") || `${DEFAULT_DAYS}`, 10);
    const days = Math.min(Math.max(Number.isFinite(requested) ? requested : DEFAULT_DAYS, 7), MAX_DAYS);

    const start = new Date();
    start.setUTCHours(0, 0, 0, 0);
    start.setUTCDate(start.getUTCDate() - (days - 1));
    const startDay = dayString(start);

    await connectToDatabase();

    const [habitComps, tasks, moods] = await Promise.all([
      HabitCompletion.find({ userId: session.userId, dateString: { $gte: startDay } })
        .select("dateString")
        .lean(),
      Task.find({
        userId: session.userId,
        status: "completed",
        completedAt: { $gte: start },
      })
        .select("completedAt")
        .lean(),
      Mood.find({ userId: session.userId, dateString: { $gte: startDay } })
        .select("dateString")
        .lean(),
    ]);

    const buckets = new Map<string, { habits: number; tasks: number; moods: number }>();

    const bump = (day: string, key: "habits" | "tasks" | "moods") => {
      if (day < startDay) return;
      const current = buckets.get(day) || { habits: 0, tasks: 0, moods: 0 };
      current[key] += 1;
      buckets.set(day, current);
    };

    habitComps.forEach((h: any) => bump(h.dateString, "habits"));
    moods.forEach((m: any) => bump(m.dateString, "moods"));
    tasks.forEach((t: any) => {
      if (t.completedAt) bump(dayString(new Date(t.completedAt)), "tasks");
    });

    const grid: { date: string; habits: number; tasks: number; moods: number; score: number }[] = [];
    const cursor = new Date(start);
    for (let i = 0; i < days; i += 1) {
      const date = dayString(cursor);
      const entry = buckets.get(date) || { habits: 0, tasks: 0, moods: 0 };
      grid.push({ date, ...entry, score: entry.habits + entry.tasks + entry.moods });
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }

    return NextResponse.json({ days, startDate: startDay, grid });
  } catch (err: any) {
    console.error("[analytics] heatmap failed:", err);
    return NextResponse.json({ error: "Could not load activity." }, { status: 500 });
  }
}
