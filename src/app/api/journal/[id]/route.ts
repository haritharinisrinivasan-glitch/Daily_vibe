import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Journal } from "@/models/Journal";
import { getSessionFromRequest } from "@/lib/auth";
import { toApiError } from "@/lib/apiError";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    await connectToDatabase();

    // Whitelist client-editable fields; userId and timestamps stay server-owned.
    const updates: Record<string, any> = {};
    if (typeof body.title === "string") updates.title = body.title.trim();
    if (typeof body.content === "string") updates.content = body.content;
    if (Array.isArray(body.tags)) updates.tags = body.tags.filter((t: any) => typeof t === "string");
    if (Array.isArray(body.images)) {
      updates.images = body.images
        .filter((img: any) => img && typeof img.url === "string" && typeof img.publicId === "string")
        .map((img: any) => ({ url: img.url, publicId: img.publicId }));
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
    }

    const updated = await Journal.findOneAndUpdate(
      { _id: id, userId: session.userId },
      { $set: updates },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ error: "Journal entry not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Journal entry updated", entry: updated });
  } catch (err: any) {
    console.error("[journal] update failed:", err);
    const failure = toApiError(err, "Could not update the entry.");
    return NextResponse.json({ error: failure.message }, { status: failure.status });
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
    const deleted = await Journal.findOneAndDelete({ _id: id, userId: session.userId });

    if (!deleted) {
      return NextResponse.json({ error: "Journal entry not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Journal entry deleted" });
  } catch (err: any) {
    console.error("[journal] delete failed:", err);
    const failure = toApiError(err, "Could not delete the entry.");
    return NextResponse.json({ error: failure.message }, { status: failure.status });
  }
}
