"use client";

import { useRef, useState } from "react";

type Props = {
  onTranscript: (text: string | null) => void;
};

export function VoiceRecorder({ onTranscript }: Props) {
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [transcript, setTranscript] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  async function start() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream, { mimeType: "audio/webm" });
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setTranscribing(true);
        const form = new FormData();
        form.append("audio", blob, "note.webm");
        const res = await fetch("/api/stt", { method: "POST", body: form });
        const j = await res.json();
        setTranscribing(false);
        if (!res.ok) {
          setError(j.error ?? "transcription failed");
          return;
        }
        setTranscript(j.text);
        onTranscript(j.text);
      };
      rec.start();
      recRef.current = rec;
      setRecording(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "mic access denied");
    }
  }

  function stop() {
    if (recRef.current && recRef.current.state === "recording") {
      recRef.current.stop();
    }
    setRecording(false);
  }

  function clear() {
    setTranscript(null);
    setError(null);
    onTranscript(null);
  }

  return (
    <div className="rounded-xl bg-butter/40 p-3">
      <div className="flex items-center gap-2">
        {!recording && !transcript && !transcribing && (
          <button
            type="button"
            onClick={start}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ink px-3 text-[12px] font-medium text-cream hover:opacity-90"
          >
            <span className="h-2 w-2 rounded-full bg-rosybrown" />
            Add voice note
          </button>
        )}
        {recording && (
          <button
            type="button"
            onClick={stop}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-rosybrown px-3 text-[12px] font-medium text-cream"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-cream" />
            Stop recording
          </button>
        )}
        {transcribing && (
          <span className="text-[12px] text-ink/60">Transcribing with ElevenLabs...</span>
        )}
        {transcript && (
          <button
            type="button"
            onClick={clear}
            className="text-[11px] text-ink/50 hover:text-ink"
          >
            Clear note
          </button>
        )}
        <span className="ml-auto text-[10px] uppercase tracking-wider text-ink/40">
          Optional · ElevenLabs STT
        </span>
      </div>
      {transcript && (
        <div className="mt-2 rounded-lg bg-cream p-2 text-[12px] italic text-ink/80">
          &ldquo;{transcript}&rdquo;
        </div>
      )}
      {error && (
        <div className="mt-2 text-[11px] text-rosybrown">{error}</div>
      )}
    </div>
  );
}
