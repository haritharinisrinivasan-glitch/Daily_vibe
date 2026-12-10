import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Challenge } from "@/models/Challenge";
import { ChallengeCompletion } from "@/models/ChallengeCompletion";
import { User } from "@/models/User";
import { getSessionFromRequest } from "@/lib/auth";
import { toApiError } from "@/lib/apiError";
import { unlockAchievements } from "@/lib/achievements";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    const todayStr = new Date().toISOString().split("T")[0];

    await connectToDatabase();

    const challenge = await Challenge.findById(id);
    if (!challenge) {
      return NextResponse.json({ error: "Challenge not found" }, { status: 404 });
    }

    const existing = await ChallengeCompletion.findOne({
      challengeId: id,
      userId: session.userId,
      dateString: todayStr,
    });

    if (existing) {
      return NextResponse.json(
        { error: "Challenge already completed today" },
        { status: 409 }
      );
    }

    await ChallengeCompletion.create({
      challengeId: id,
      userId: session.userId,
      dateString: todayStr,
      pointsEarned: challenge.points,
    });

    const user = await User.findByIdAndUpdate(
      session.userId,
      { $inc: { points: challenge.points } },
      { new: true }
    );

    const unlockedAchievements = await unlockAchievements(session.userId);

    return NextResponse.json({
      message: "Challenge completed",
      pointsEarned: challenge.points,
      totalPoints: user?.points || 0,
      unlockedAchievements,
    });
  } catch (err: any) {
    // Concurrent double-clicks trip the unique index before the pre-check can
    // see the first insert. Treat that as "already completed", not a 500.
    if (err?.code === 11000) {
      return NextResponse.json(
        { error: "Challenge already completed today" },
        { status: 409 }
      );
    }

    console.error("[challenges] complete failed:", err);
    const failure = toApiError(err, "Could not complete the challenge.");
    return NextResponse.json({ error: failure.message }, { status: failure.status });
  }
}
