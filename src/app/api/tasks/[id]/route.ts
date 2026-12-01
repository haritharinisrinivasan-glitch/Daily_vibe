import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Task } from "@/models/Task";
import { User } from "@/models/User";
import { getSessionFromRequest } from "@/lib/auth";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    const body = await req.json();

    await connectToDatabase();
    const existing = await Task.findOne({ _id: id, userId: session.userId });
    if (!existing) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    const wasPending = existing.status === "pending";
    const willBeCompleted = body.status === "completed";

    const updated = await Task.findOneAndUpdate(
      { _id: id, userId: session.userId },
      { $set: body },
      { new: true }
    );

    // Award 10 points when completing a task
    if (wasPending && willBeCompleted) {
      await User.findByIdAndUpdate(session.userId, { $inc: { points: 10 } });
    }

    return NextResponse.json({ message: "Task updated", task: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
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
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
