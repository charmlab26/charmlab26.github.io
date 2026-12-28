"use client";

import { useState } from "react";
import { analyzeTranscript } from "@/lib/coach";
import type { CoachResult, VoiceMetrics } from "@/lib/types";

type Props = {
  transcript: string;
  durationSec: number;
  metrics?: VoiceMetrics | null;
  onTranscript?: (value: string) => void;
};

export function CoachPanel({ transcript, durationSec, metrics, onTranscript }: Props) {
  const [text, setText] = useState(transcript);
  const [result, setResult] = useState<CoachResult | null>(null);

  function run() {
    setResult(analyzeTranscript(text, durationSec, metrics));
  }

  return (
    <div className="stack">
      <p className="caption">Instant local coaching. Transcripts stay on this device. Audio and video never leave this phone.</p>
      <textarea
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          onTranscript?.(event.target.value);
        }}
        placeholder="Paste or keep the transcript from Voice Lab."
      />
      <button className="btn primary" onClick={run} disabled={!text.trim()}>
        Coach this take
      </button>
      {result ? (
        <div className="card stack">
          <p className="card-title">{result.summary}</p>
          <p className="caption">
            Questions: {result.questionsAsked} · Story concise: {result.storyConcise ? "yes" : "not yet"}
          </p>
          {result.tips.map((tip) => (
            <p key={tip}>{tip}</p>
          ))}
        </div>
      ) : null}
    </div>
  );
}
