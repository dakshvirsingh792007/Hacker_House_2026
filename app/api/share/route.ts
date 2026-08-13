import { put } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";

// Node runtime (not edge) — @vercel/blob's put() needs it.
export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const file = form.get("image");

  if (!file || !(file instanceof Blob)) {
    return NextResponse.json({ error: "image file is required" }, { status: 400 });
  }

  const filename = `cards/${Date.now()}-${Math.random().toString(36).slice(2)}.png`;

  const blob = await put(filename, file, {
    access: "public",
    contentType: "image/png",
  });

  return NextResponse.json({ url: blob.url });
}
