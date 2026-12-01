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

    const body = await req.json();
    const { dateString, category, intensity, note, tags } = body;

    if (!dateString || !category) {
      return NextResponse.json({ error: "Date and mood category are required" }, { status: 400 });
    }

    await connectToDatabase();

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

    // Award points for daily reflection
    await User.findByIdAndUpdate(session.userId, { $inc: { points: 10 } });

    return NextResponse.json({ message: "Mood recorded", mood }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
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
