/**
 * ElevenLabs speech-to-text wrapper. Accepts a raw audio File/Blob and returns
 * the transcript text. Used for voice statements in submissions and disputes.
 */

export async function elevenLabsSTT(audio: Blob): Promise<{ ok: true; text: string } | { ok: false; error: string }> {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) return { ok: false, error: "ELEVENLABS_API_KEY missing" };

  const form = new FormData();
  form.append("file", audio, "statement.webm");
  form.append("model_id", "scribe_v1");

  const res = await fetch("https://api.elevenlabs.io/v1/speech-to-text", {
    method: "POST",
    headers: { "xi-api-key": key },
    body: form,
  });
  if (!res.ok) {
    return { ok: false, error: `ElevenLabs STT ${res.status}: ${await res.text()}` };
  }
  const data = await res.json();
  return { ok: true, text: data?.text ?? "" };
}

/** Text-to-speech for the agent reading its verdict back. */
export async function elevenLabsTTS(
  text: string,
  voiceId = "JBFqnCBsd6RMkjVDRZzb" // "George" — warm, measured
): Promise<{ ok: true; audio: ArrayBuffer } | { ok: false; error: string }> {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) return { ok: false, error: "ELEVENLABS_API_KEY missing" };

  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: { "xi-api-key": key, "content-type": "application/json" },
      body: JSON.stringify({
        text,
        model_id: "eleven_turbo_v2_5",
        voice_settings: { stability: 0.6, similarity_boost: 0.8 },
      }),
    }
  );
  if (!res.ok) {
    return { ok: false, error: `ElevenLabs TTS ${res.status}: ${await res.text()}` };
  }
  return { ok: true, audio: await res.arrayBuffer() };
}
