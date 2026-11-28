import { NextResponse } from "next/server";
import { elevenLabsSTT } from "@/lib/elevenlabs/stt";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  const form = await req.formData();
  const file = form.get("audio");
  if (!file || !(file instanceof Blob)) {
    return NextResponse.json({ error: "audio file required" }, { status: 400 });
  }
  const result = await elevenLabsSTT(file);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 502 });
  }
  return NextResponse.json({ text: result.text });
}
