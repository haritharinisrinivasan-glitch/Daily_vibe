import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Journal } from "@/models/Journal";
import { User } from "@/models/User";
import { getSessionFromRequest } from "@/lib/auth";
import { toApiError } from "@/lib/apiError";
import { unlockAchievements } from "@/lib/achievements";

export async function GET(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const entries = await Journal.find({ userId: session.userId }).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ entries });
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
    const { title, content, tags, images } = body;

    if (!title || !content) {
      return NextResponse.json({ error: "Title and content are required" }, { status: 400 });
    }

    await connectToDatabase();
    const entry = await Journal.create({
      userId: session.userId,
      title: title.trim(),
      content: content.trim(),
      tags: tags || [],
      images: images || [],
    });

    // Reward points for writing a journal
    await User.findByIdAndUpdate(session.userId, { $inc: { points: 20 } });

    const unlockedAchievements = await unlockAchievements(session.userId);

    return NextResponse.json(
      { message: "Journal entry created", entry, pointsAwarded: 20, unlockedAchievements },
      { status: 201 }
    );
  } catch (err: any) {
    console.error("[journal] create failed:", err);
    const failure = toApiError(err, "Could not save your entry.");
    return NextResponse.json({ error: failure.message }, { status: failure.status });
  }
}
