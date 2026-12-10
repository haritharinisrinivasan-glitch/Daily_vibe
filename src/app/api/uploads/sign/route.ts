import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

    // Fail loudly. Previously these fell back to "mock_api_secret" and returned
    // a signature that looked valid, so uploads broke with no server-side error.
    if (!apiSecret || !apiKey || !cloudName) {
      console.error(
        "[uploads] Cloudinary is not configured: missing " +
          [
            !apiKey && "CLOUDINARY_API_KEY",
            !apiSecret && "CLOUDINARY_API_SECRET",
            !cloudName && "NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME",
          ]
            .filter(Boolean)
            .join(", ")
      );
      return NextResponse.json(
        { error: "Image uploads are not configured on the server." },
        { status: 503 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const folder = typeof body.folder === "string" && body.folder ? body.folder : "journal";

    const timestamp = Math.round(Date.now() / 1000);

    // Cloudinary expects the parameters sorted alphabetically, then the secret.
    const paramsToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto.createHash("sha1").update(paramsToSign).digest("hex");

    return NextResponse.json({
      timestamp,
      signature,
      apiKey,
      cloudName,
      folder,
    });
  } catch (err: any) {
    console.error("[uploads] signing failed:", err);
    return NextResponse.json({ error: "Could not prepare the upload." }, { status: 500 });
  }
}
