"use client";

import { useEffect, useRef, useState } from "react";

export function VerdictAudio({ text }: { text: string }) {
  const [state, setState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setState("loading");
      try {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ text }),
        });
        if (!res.ok) throw new Error(`TTS ${res.status}`);
        const buf = await res.arrayBuffer();
        if (cancelled) return;
        const url = URL.createObjectURL(new Blob([buf], { type: "audio/mpeg" }));
        urlRef.current = url;
        setState("ready");
      } catch {
        if (!cancelled) setState("error");
      }
    })();
    return () => {
      cancelled = true;
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, [text]);

  if (state === "loading") {
    return (
      <div className="mt-3 flex items-center gap-2 text-[11px] opacity-70">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
        Generating voice verdict (ElevenLabs)...
      </div>
    );
  }
  if (state === "error" || !urlRef.current) return null;
  return (
    <div className="mt-3 flex items-center gap-2 rounded-full bg-cream/20 p-1 pr-3">
      <audio ref={audioRef} src={urlRef.current} controls className="h-8 flex-1" />
      <span className="text-[10px] uppercase tracking-wider opacity-70">Listen to the ruling</span>
    </div>
  );
}
