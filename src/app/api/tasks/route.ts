import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Task } from "@/models/Task";
import { getSessionFromRequest } from "@/lib/auth";
import { toApiError } from "@/lib/apiError";

export async function GET(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const tasks = await Task.find({ userId: session.userId }).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ tasks });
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
    const { title, description, priority, dueDate } = body;

    if (!title || !title.trim()) {
      return NextResponse.json({ error: "Task title is required" }, { status: 400 });
    }

    await connectToDatabase();
    const task = await Task.create({
      userId: session.userId,
      title: title.trim(),
      description: description?.trim() || "",
      priority: priority || "medium",
      status: "pending",
      dueDate: dueDate ? new Date(dueDate) : undefined,
    });

    return NextResponse.json({ message: "Task created", task }, { status: 201 });
  } catch (err: any) {
    console.error("[tasks] create failed:", err);
    const failure = toApiError(err, "Could not create the task.");
    return NextResponse.json({ error: failure.message }, { status: failure.status });
  }
}
