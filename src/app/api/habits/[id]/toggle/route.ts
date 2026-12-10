import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Habit } from "@/models/Habit";
import { HabitCompletion } from "@/models/HabitCompletion";
import { HabitPointAward } from "@/models/HabitPointAward";
import { User } from "@/models/User";
import { getSessionFromRequest } from "@/lib/auth";

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function utcDayString(date: Date) {
  return date.toISOString().split("T")[0];
}

/**
 * Recompute the streak from actual completion history instead of trusting a
 * counter. A streak stays alive only if the habit was completed today or
 * yesterday, so skipping a day correctly resets it.
 */
async function computeStreak(habitId: string, userId: string) {
  const rows = await HabitCompletion.find({ habitId, userId })
    .select("dateString")
    .lean();

  if (rows.length === 0) return 0;

  const days = new Set(rows.map((r: any) => r.dateString));
  const cursor = new Date();
  cursor.setUTCHours(0, 0, 0, 0);

  if (!days.has(utcDayString(cursor))) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
    if (!days.has(utcDayString(cursor))) return 0;
  }

  let streak = 0;
  while (days.has(utcDayString(cursor))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  return streak;
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    const body = await req.json().catch(() => ({}));

    // Default to today (UTC) and reject malformed dates so a client cannot
    // inject arbitrary history that would distort streak maths.
    const requestedDate = body?.dateString;
    const dateString =
      typeof requestedDate === "string" && DAY_PATTERN.test(requestedDate)
        ? requestedDate
        : utcDayString(new Date());

    await connectToDatabase();

    const habit = await Habit.findOne({ _id: id, userId: session.userId });
    if (!habit) {
      return NextResponse.json({ error: "Habit not found" }, { status: 404 });
    }

    const existingCompletion = await HabitCompletion.findOne({
      habitId: id,
      userId: session.userId,
      dateString,
    });

    let isCompleted = false;
    let pointsAwarded = 0;

    if (existingCompletion) {
      await HabitCompletion.deleteOne({ _id: existingCompletion._id });
      isCompleted = false;
    } else {
      await HabitCompletion.create({
        habitId: id,
        userId: session.userId,
        dateString,
      });
      isCompleted = true;

      // Award points at most once per habit per day. The marker survives an
      // un-tick, so toggling on/off cannot farm points.
      const award = await HabitPointAward.updateOne(
        { userId: session.userId, habitId: id, dateString },
        { $setOnInsert: { userId: session.userId, habitId: id, dateString } },
        { upsert: true }
      ).catch(() => null);

      if (award && (award.upsertedCount ?? 0) > 0) {
        await User.findByIdAndUpdate(session.userId, { $inc: { points: 15 } });
        pointsAwarded = 15;
      }
    }

    // Streak is derived, never incremented blindly.
    const streak = await computeStreak(id, session.userId);
    habit.streak = streak;
    if (streak > habit.bestStreak) {
      habit.bestStreak = streak;
    }
    await habit.save();

    await User.findByIdAndUpdate(session.userId, {
      $max: { streakCount: habit.bestStreak },
    });

    return NextResponse.json({
      message: isCompleted ? "Habit completed" : "Habit uncompleted",
      isCompleted,
      streak,
      bestStreak: habit.bestStreak,
      pointsAwarded,
    });
  } catch (err: any) {
    console.error("[habits] toggle failed:", err);
    return NextResponse.json({ error: "Could not update the habit." }, { status: 500 });
  }
}
