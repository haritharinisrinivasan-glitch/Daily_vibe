import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Habit } from "@/models/Habit";
import { HabitCompletion } from "@/models/HabitCompletion";
import { getSessionFromRequest } from "@/lib/auth";
import { toApiError } from "@/lib/apiError";

export async function GET(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const habits = await Habit.find({ userId: session.userId, archived: false }).sort({ createdAt: -1 }).lean();

    const todayStr = new Date().toISOString().split("T")[0];
    const todayCompletions = await HabitCompletion.find({
      userId: session.userId,
      dateString: todayStr,
    }).lean();

    const completedHabitIds = new Set(todayCompletions.map((c) => c.habitId.toString()));

    const enrichedHabits = habits.map((h: any) => ({
      ...h,
      isCompletedToday: completedHabitIds.has(h._id.toString()),
    }));

    return NextResponse.json({ habits: enrichedHabits });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }
    const { title, category, frequency, weeklyDays } = body;

    if (!title || !title.trim()) {
      return NextResponse.json({ error: "Habit title is required" }, { status: 400 });
    }

    await connectToDatabase();
    const habit = await Habit.create({
      userId: session.userId,
      title: title.trim(),
      category: category || "Wellness",
      frequency: frequency || "daily",
      weeklyDays: frequency === "daily" ? [0, 1, 2, 3, 4, 5, 6] : weeklyDays || [1, 2, 3, 4, 5],
    });

    return NextResponse.json({ message: "Habit created", habit }, { status: 201 });
  } catch (err: any) {
    console.error("[habits] create failed:", err);
    const failure = toApiError(err, "Could not create the habit.");
    return NextResponse.json({ error: failure.message }, { status: failure.status });
  }
}
