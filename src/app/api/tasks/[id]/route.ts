import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Task } from "@/models/Task";
import { User } from "@/models/User";
import { getSessionFromRequest } from "@/lib/auth";
import { toApiError } from "@/lib/apiError";
import { unlockAchievements } from "@/lib/achievements";

/** Fields a client is allowed to change. Everything else (userId, pointsAwarded, timestamps) is server-owned. */
function pickTaskUpdates(body: Record<string, any>) {
  const updates: Record<string, any> = {};

  if (typeof body.title === "string") updates.title = body.title.trim();
  if (typeof body.description === "string") updates.description = body.description.trim();
  if (["low", "medium", "high", "urgent"].includes(body.priority)) updates.priority = body.priority;

  if (body.status === "completed" || body.status === "pending") {
    updates.status = body.status;
    updates.completedAt = body.status === "completed" ? new Date() : null;
  }

  if (body.dueDate !== undefined) {
    updates.dueDate = body.dueDate ? new Date(body.dueDate) : null;
  }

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

    await connectToDatabase();
    const existing = await Task.findOne({ _id: id, userId: session.userId });
    if (!existing) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    const updates = pickTaskUpdates(body);

    // Award points the first time this task is completed — never again, so
    // toggling pending -> completed -> pending cannot farm points.
    const isCompleting = updates.status === "completed" && !existing.pointsAwarded;
    if (isCompleting) {
      updates.pointsAwarded = true;
    }

    const updated = await Task.findByIdAndUpdate(id, { $set: updates }, { new: true });

    if (isCompleting) {
      await User.findByIdAndUpdate(session.userId, { $inc: { points: 10 } });
    }

    const unlockedAchievements = await unlockAchievements(session.userId);

    return NextResponse.json({
      message: "Task updated",
      task: updated,
      pointsAwarded: isCompleting ? 10 : 0,
      unlockedAchievements,
    });
  } catch (err: any) {
    console.error("[tasks] update failed:", err);
    const failure = toApiError(err, "Could not update the task.");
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
    const deleted = await Task.findOneAndDelete({ _id: id, userId: session.userId });

    if (!deleted) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Task deleted" });
  } catch (err: any) {
    console.error("[tasks] delete failed:", err);
    const failure = toApiError(err, "Could not delete the task.");
    return NextResponse.json({ error: failure.message }, { status: failure.status });
  }
}
