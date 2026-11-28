import { elevenLabsTTS } from "@/lib/elevenlabs/stt";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  const { text } = (await req.json()) as { text: string };
  if (!text) {
    return new Response("text required", { status: 400 });
  }
  const result = await elevenLabsTTS(text);
  if (!result.ok) {
    return new Response(result.error, { status: 502 });
  }
  return new Response(result.audio, {
    headers: {
      "content-type": "audio/mpeg",
      "cache-control": "public, max-age=3600",
    },
  });
}
