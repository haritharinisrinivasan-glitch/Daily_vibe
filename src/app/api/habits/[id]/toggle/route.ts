import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Habit } from "@/models/Habit";
import { HabitCompletion } from "@/models/HabitCompletion";
import { HabitPointAward } from "@/models/HabitPointAward";
import { User } from "@/models/User";
import { getSessionFromRequest } from "@/lib/auth";
import { toApiError, isDayString } from "@/lib/apiError";
import { unlockAchievements } from "@/lib/achievements";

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

    // Default to today (UTC). A malformed date is rejected outright rather than
    // silently swapped for today, and future dates are refused: otherwise a
    // client can fabricate history that distorts streak maths.
    const requestedDate = body?.dateString;
    const todayStr = utcDayString(new Date());

    if (requestedDate !== undefined && !isDayString(requestedDate)) {
      return NextResponse.json(
        { error: "Date must be in YYYY-MM-DD format" },
        { status: 400 }
      );
    }

    const dateString: string = requestedDate || todayStr;

    if (dateString > todayStr) {
      return NextResponse.json(
        { error: "You cannot tick a habit for a future date." },
        { status: 400 }
      );
    }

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

    const unlockedAchievements = await unlockAchievements(session.userId);

    return NextResponse.json({
      message: isCompleted ? "Habit completed" : "Habit uncompleted",
      isCompleted,
      streak,
      bestStreak: habit.bestStreak,
      pointsAwarded,
      unlockedAchievements,
    });
  } catch (err: any) {
    console.error("[habits] toggle failed:", err);
    const failure = toApiError(err, "Could not update the habit.");
    return NextResponse.json({ error: failure.message }, { status: failure.status });
  }
}
