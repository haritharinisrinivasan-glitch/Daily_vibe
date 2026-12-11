import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Mood } from "@/models/Mood";
import { User } from "@/models/User";
import { getSessionFromRequest } from "@/lib/auth";
import { toApiError, isDayString, utcToday } from "@/lib/apiError";
import { unlockAchievements } from "@/lib/achievements";

const MOOD_CATEGORIES = ["happy", "calm", "excited", "tired", "stressed", "sad"];

export async function GET(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const moods = await Mood.find({ userId: session.userId }).sort({ dateString: -1 }).limit(30).lean();
    return NextResponse.json({ moods });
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
    const { dateString, category, intensity, note, tags } = body;

    if (!dateString || !category) {
      return NextResponse.json({ error: "Date and mood category are required" }, { status: 400 });
    }

    if (!isDayString(dateString)) {
      return NextResponse.json({ error: "Date must be in YYYY-MM-DD format" }, { status: 400 });
    }

    // Future days can't be felt yet, and accepting them lets a client fabricate
    // a streak (and the points that come with it) without doing anything.
    if (dateString > utcToday()) {
      return NextResponse.json(
        { error: "You cannot log a mood for a future date." },
        { status: 400 }
      );
    }

    if (!MOOD_CATEGORIES.includes(category)) {
      return NextResponse.json(
        { error: `Mood must be one of: ${MOOD_CATEGORIES.join(", ")}` },
        { status: 400 }
      );
    }

    // Absent means "neutral"; anything present must be a real 1-5 rating.
    const moodIntensity = intensity === undefined || intensity === null ? 3 : Number(intensity);
    if (!Number.isInteger(moodIntensity) || moodIntensity < 1 || moodIntensity > 5) {
      return NextResponse.json({ error: "Intensity must be a whole number from 1 to 5" }, { status: 400 });
    }

    await connectToDatabase();

    // Only award points the first time a mood is logged for that day. Re-editing
    // an existing entry must not keep adding points.
    const alreadyLogged = await Mood.exists({ userId: session.userId, dateString });

    const mood = await Mood.findOneAndUpdate(
      { userId: session.userId, dateString },
      {
        $set: {
          category,
          intensity: moodIntensity,
          note: typeof note === "string" ? note.slice(0, 1000) : "",
          tags: Array.isArray(tags) ? tags.filter((t: any) => typeof t === "string").slice(0, 10) : [],
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    if (!alreadyLogged) {
      await User.findByIdAndUpdate(session.userId, { $inc: { points: 10 } });
    }

    const unlockedAchievements = await unlockAchievements(session.userId);

    return NextResponse.json(
      { message: "Mood recorded", mood, pointsAwarded: alreadyLogged ? 0 : 10, unlockedAchievements },
      { status: alreadyLogged ? 200 : 201 }
    );
  } catch (err: any) {
    console.error("[mood] save failed:", err);
    const failure = toApiError(err, "Could not save your mood.");
    return NextResponse.json({ error: failure.message }, { status: failure.status });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ID required" }, { status: 400 });
    }

    await connectToDatabase();
    await Mood.findOneAndDelete({ _id: id, userId: session.userId });
    return NextResponse.json({ message: "Mood deleted" });
  } catch (err: any) {
    console.error("[mood] delete failed:", err);
    const failure = toApiError(err, "Could not delete the mood entry.");
    return NextResponse.json({ error: failure.message }, { status: failure.status });
  }
}
