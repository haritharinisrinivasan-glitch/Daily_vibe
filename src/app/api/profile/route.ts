import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Task } from "@/models/Task";
import { Habit } from "@/models/Habit";
import { HabitCompletion } from "@/models/HabitCompletion";
import { HabitPointAward } from "@/models/HabitPointAward";
import { Journal } from "@/models/Journal";
import { Mood } from "@/models/Mood";
import { ChallengeCompletion } from "@/models/ChallengeCompletion";
import { UserAchievement } from "@/models/UserAchievement";
import {
  getSessionFromRequest,
  hashPassword,
  comparePassword,
  COOKIE_NAME,
} from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    let user;
    try {
      user = await User.findById(session.userId).lean();
    } catch (err) {
      user = null;
    }
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch (err: any) {
    console.error("[profile] load failed:", err);
    return NextResponse.json({ error: "Could not load your profile." }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }
    const { name, timezone, avatarUrl, avatarPublicId, preferences } = body;

    await connectToDatabase();
    const updates: any = {};
    if (typeof name === "string" && name.trim()) updates.name = name.trim();
    if (typeof avatarUrl === "string") updates.avatarUrl = avatarUrl;
    if (typeof avatarPublicId === "string") updates.avatarPublicId = avatarPublicId;
    if (typeof timezone === "string" && timezone) updates["preferences.timezone"] = timezone;

    // Settings toggles are persisted so they survive a reload.
    if (preferences && typeof preferences === "object") {
      if (typeof preferences.reminderNotifications === "boolean") {
        updates["preferences.reminderNotifications"] = preferences.reminderNotifications;
      }
      if (typeof preferences.weeklyDigest === "boolean") {
        updates["preferences.weeklyDigest"] = preferences.weeklyDigest;
      }
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
    }

    const user = await User.findByIdAndUpdate(session.userId, { $set: updates }, { new: true }).select("-passwordHash");

    return NextResponse.json({ message: "Profile updated", user });
  } catch (err: any) {
    console.error("[profile] update failed:", err);
    return NextResponse.json({ error: "Could not update your profile." }, { status: 500 });
  }
}

/**
 * Permanently deletes the account and every record that belongs to it.
 * The privacy page promises this, and previously there was no way to do it.
 */
export async function DELETE(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();

    const owned = { userId: session.userId };

    await Promise.all([
      Task.deleteMany(owned),
      Habit.deleteMany(owned),
      HabitCompletion.deleteMany(owned),
      HabitPointAward.deleteMany(owned),
      Journal.deleteMany(owned),
      Mood.deleteMany(owned),
      ChallengeCompletion.deleteMany(owned),
      UserAchievement.deleteMany(owned),
    ]);

    const deleted = await User.findByIdAndDelete(session.userId);
    if (!deleted) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    console.log(`[profile] account deleted: ${session.email}`);

    const response = NextResponse.json({ message: "Account deleted" });
    response.cookies.set({
      name: COOKIE_NAME,
      value: "",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 0,
      path: "/",
    });

    return response;
  } catch (err: any) {
    console.error("[profile] delete failed:", err);
    return NextResponse.json({ error: "Could not delete your account." }, { status: 500 });
  }
}
