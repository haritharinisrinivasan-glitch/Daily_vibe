import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Task } from "@/models/Task";
import { HabitCompletion } from "@/models/HabitCompletion";
import { Mood } from "@/models/Mood";
import { Journal } from "@/models/Journal";
import { getSessionFromRequest } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const year = parseInt(searchParams.get("year") || `${new Date().getFullYear()}`);
    const month = parseInt(searchParams.get("month") || `${new Date().getMonth() + 1}`);

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    await connectToDatabase();

    const [tasks, habitComps, moods, journals] = await Promise.all([
      Task.find({
        userId: session.userId,
        dueDate: { $gte: startDate, $lte: endDate },
      }).lean(),
      HabitCompletion.find({
        userId: session.userId,
        dateString: {
          $gte: `${year}-${String(month).padStart(2, "0")}-01`,
          $lte: `${year}-${String(month).padStart(2, "0")}-31`,
        },
      }).lean(),
      Mood.find({
        userId: session.userId,
        dateString: {
          $gte: `${year}-${String(month).padStart(2, "0")}-01`,
          $lte: `${year}-${String(month).padStart(2, "0")}-31`,
        },
      }).lean(),
      Journal.find({
        userId: session.userId,
        createdAt: { $gte: startDate, $lte: endDate },
      }).lean(),
    ]);

    const summary: Record<string, any> = {};

    tasks.forEach((t: any) => {
      if (t.dueDate) {
        const d = new Date(t.dueDate).toISOString().split("T")[0];
        if (!summary[d]) summary[d] = { tasksCount: 0, habitsCount: 0 };
        summary[d].hasTasks = true;
        summary[d].tasksCount = (summary[d].tasksCount || 0) + 1;
      }
    });

    habitComps.forEach((h: any) => {
      const d = h.dateString;
      if (!summary[d]) summary[d] = { tasksCount: 0, habitsCount: 0 };
      summary[d].hasHabits = true;
      summary[d].habitsCount = (summary[d].habitsCount || 0) + 1;
    });

    moods.forEach((m: any) => {
      const d = m.dateString;
      if (!summary[d]) summary[d] = { tasksCount: 0, habitsCount: 0 };
      summary[d].hasMood = true;
    });

    journals.forEach((j: any) => {
      const d = new Date(j.createdAt).toISOString().split("T")[0];
      if (!summary[d]) summary[d] = { tasksCount: 0, habitsCount: 0 };
      summary[d].hasJournal = true;
    });

    return NextResponse.json({ summary });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
