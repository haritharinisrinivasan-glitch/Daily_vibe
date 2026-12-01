import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Challenge } from "@/models/Challenge";
import { ChallengeCompletion } from "@/models/ChallengeCompletion";
import { getSessionFromRequest } from "@/lib/auth";

const defaultChallenges = [
  {
    title: "Digital Sunset Walk",
    description: "Take a 15-minute mindful walk outside without looking at your smartphone or screen.",
    category: "wellness",
    period: "daily",
    points: 25,
    iconName: "Compass",
  },
  {
    title: "15-Minute Deep Focus Sprint",
    description: "Set a timer for 15 minutes and focus entirely on your top task with zero browser tab switching.",
    category: "productivity",
    period: "daily",
    points: 20,
    iconName: "Clock",
  },
  {
    title: "Hydration Milestone",
    description: "Drink at least 2 full liters of fresh water throughout the day.",
    category: "wellness",
    period: "daily",
    points: 15,
    iconName: "Heart",
  },
  {
    title: "Gratitude Reflection",
    description: "Write down 3 specific things that brought you unexpected joy or peace today.",
    category: "learning",
    period: "daily",
    points: 20,
    iconName: "BookOpen",
  },
  {
    title: "Creative Free-Writing",
    description: "Spend 10 minutes writing unedited thoughts, story ideas, or sketches of your day.",
    category: "creativity",
    period: "weekly",
    points: 35,
    iconName: "Palette",
  },
];

export async function GET(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    await connectToDatabase();

    // Seed default challenges if empty
    const count = await Challenge.countDocuments();
    if (count === 0) {
      await Challenge.insertMany(defaultChallenges);
    }

    const challenges = await Challenge.find({ active: true }).lean();

    let completedIds = new Set<string>();
    if (session) {
      const todayStr = new Date().toISOString().split("T")[0];
      const completions = await ChallengeCompletion.find({
        userId: session.userId,
        dateString: todayStr,
      }).lean();
      completedIds = new Set(completions.map((c) => c.challengeId.toString()));
    }

    const enriched = challenges.map((c: any) => ({
      ...c,
      isCompleted: completedIds.has(c._id.toString()),
    }));

    return NextResponse.json({ challenges: enriched });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
