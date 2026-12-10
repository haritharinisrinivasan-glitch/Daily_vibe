import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Mood } from "@/models/Mood";
import { User } from "@/models/User";
import { getSessionFromRequest } from "@/lib/auth";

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

    await connectToDatabase();

    // Only award points the first time a mood is logged for that day. Re-editing
    // an existing entry must not keep adding points.
    const alreadyLogged = await Mood.exists({ userId: session.userId, dateString });

    const mood = await Mood.findOneAndUpdate(
      { userId: session.userId, dateString },
      {
        $set: {
          category,
          intensity: intensity || 3,
          note: note || "",
          tags: tags || [],
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    if (!alreadyLogged) {
      await User.findByIdAndUpdate(session.userId, { $inc: { points: 10 } });
    }

    return NextResponse.json(
      { message: "Mood recorded", mood, pointsAwarded: alreadyLogged ? 0 : 10 },
      { status: alreadyLogged ? 200 : 201 }
    );
  } catch (err: any) {
    console.error("[mood] save failed:", err);
    return NextResponse.json({ error: "Could not save your mood." }, { status: 500 });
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
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
