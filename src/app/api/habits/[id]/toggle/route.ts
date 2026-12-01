import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Habit } from "@/models/Habit";
import { HabitCompletion } from "@/models/HabitCompletion";
import { User } from "@/models/User";
import { getSessionFromRequest } from "@/lib/auth";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    const body = await req.json();
    const dateString = body.dateString || new Date().toISOString().split("T")[0];

    await connectToDatabase();

    const habit = await Habit.findOne({ _id: id, userId: session.userId });
    if (!habit) {
      return NextResponse.json({ error: "Habit not found" }, { status: 404 });
    }

    const existingCompletion = await HabitCompletion.findOne({
      habitId: id,
      dateString,
    });

    let isCompleted = false;
    let newStreak = habit.streak;

    if (existingCompletion) {
      // Un-complete
      await HabitCompletion.deleteOne({ _id: existingCompletion._id });
      newStreak = Math.max(0, habit.streak - 1);
      habit.streak = newStreak;
      await habit.save();
      isCompleted = false;
    } else {
      // Mark complete
      await HabitCompletion.create({
        habitId: id,
        userId: session.userId,
        dateString,
      });

      newStreak = habit.streak + 1;
      habit.streak = newStreak;
      if (newStreak > habit.bestStreak) {
        habit.bestStreak = newStreak;
      }
      await habit.save();

      // Award 15 points
      await User.findByIdAndUpdate(session.userId, {
        $inc: { points: 15 },
        $max: { streakCount: newStreak },
      });

      isCompleted = true;
    }

    return NextResponse.json({
      message: isCompleted ? "Habit completed" : "Habit uncompleted",
      isCompleted,
      streak: newStreak,
      bestStreak: habit.bestStreak,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
