import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Habit } from "@/models/Habit";
import { HabitCompletion } from "@/models/HabitCompletion";
import { getSessionFromRequest } from "@/lib/auth";
import { toApiError } from "@/lib/apiError";

/** Fields a client may change. `userId`, `streak` and `bestStreak` are server-owned. */
function pickHabitUpdates(body: Record<string, any>) {
  const updates: Record<string, any> = {};

  if (typeof body.title === "string" && body.title.trim()) updates.title = body.title.trim();
  if (typeof body.category === "string" && body.category.trim()) updates.category = body.category.trim();

  if (body.frequency === "daily" || body.frequency === "weekly_custom") {
    updates.frequency = body.frequency;
    updates.weeklyDays =
      body.frequency === "daily"
        ? [0, 1, 2, 3, 4, 5, 6]
        : Array.isArray(body.weeklyDays)
          ? body.weeklyDays.filter((d: any) => Number.isInteger(d) && d >= 0 && d <= 6)
          : [1, 2, 3, 4, 5];
  }

  if (typeof body.archived === "boolean") updates.archived = body.archived;

  return updates;
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const updates = pickHabitUpdates(body);
    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
    }

    await connectToDatabase();
    const updated = await Habit.findOneAndUpdate(
      { _id: id, userId: session.userId },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return NextResponse.json({ error: "Habit not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Habit updated", habit: updated });
  } catch (err: any) {
    console.error("[habits] update failed:", err);
    const failure = toApiError(err, "Could not update the habit.");
    return NextResponse.json({ error: failure.message }, { status: failure.status });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    await connectToDatabase();

    const deleted = await Habit.findOneAndDelete({ _id: id, userId: session.userId });
    if (!deleted) {
      return NextResponse.json({ error: "Habit not found" }, { status: 404 });
    }

    // Clean up habit completions
    await HabitCompletion.deleteMany({ habitId: id });

    return NextResponse.json({ message: "Habit deleted" });
  } catch (err: any) {
    console.error("[habits] delete failed:", err);
    const failure = toApiError(err, "Could not delete the habit.");
    return NextResponse.json({ error: failure.message }, { status: failure.status });
  }
}
