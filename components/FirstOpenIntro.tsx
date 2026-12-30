"use client";

import { useState } from "react";

type Props = {
  onStartDecode: () => void;
  onSkipToToday: () => void;
};

const SCREENS = [
  {
    kicker: "Welcome to CharmLab",
    title: "Calm, everyday social & dating confidence.",
    body: "Practice real-world warmth, presence, and conversation in 16 minutes a day — or 5 minutes in Quick Mode. Pause anytime and your place is saved.",
    highlights: [
      "Short tap-to-decode scenarios & funny 'Picture this' scenes",
      "Low-stakes out-loud practice before any optional recording",
      "Built for busy days — never any guilt streaks",
    ],
  },
  {
    kicker: "Private by design",
    title: "No login. Recordings stay on your phone.",
    body: "Everything runs 100% on your device. Nothing is uploaded, there is no account to create, and recording is always optional.",
    highlights: [
      "Audio-only is the default — camera is always your choice",
      "Delete all local data anytime in Settings",
      "Works offline right from your browser or home screen",
    ],
  },
  {
    kicker: "Quick start",
    title: "About 3 minutes to start.",
    body: "First, a quick Decode warmup spots what trips you up most (rushing, going blank, feeling stiff, or groups) and personalizes your decks and sprint.",
    highlights: [
      "No recording in the warmup — just quick taps",
      "Day 1 starts with easy out-loud practice",
      "Your 30-second 'before' snapshot is optional anytime in Days 1–3",
    ],
  },
] as const;

export function FirstOpenIntro({ onStartDecode, onSkipToToday }: Props) {
  const [step, setStep] = useState(0);
  const screen = SCREENS[step] ?? SCREENS[0];
  const isLast = step === SCREENS.length - 1;

  return (
    <div className="stack intro-screen" data-intro-screen="true">
      <div className="spread">
        <p className="micro accent">
          {screen.kicker} · {step + 1} of {SCREENS.length}
        </p>
        <button type="button" className="btn ghost decode-mini" onClick={onSkipToToday}>
          Skip
        </button>
      </div>

      <div className="decode-progress" aria-hidden="true">
        {SCREENS.map((_, idx) => (
          <span key={idx} className={idx <= step ? "on" : ""} />
        ))}
      </div>

      <div className="card active stack intro-card">
        <h1 className="screen-title">{screen.title}</h1>
        <p className="muted">{screen.body}</p>
        <ul className="intro-list">
          {screen.highlights.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <div className="stack intro-actions">
        {!isLast ? (
          <button type="button" className="btn primary" onClick={() => setStep((s) => s + 1)}>
            Next
          </button>
        ) : (
          <>
            <button type="button" className="btn primary" onClick={onStartDecode}>
              Start 3-min Decode warmup
            </button>
            <button type="button" className="btn" onClick={onSkipToToday}>
              Go straight to Today
            </button>
          </>
        )}
        {step > 0 ? (
          <button type="button" className="btn ghost" onClick={() => setStep((s) => s - 1)}>
            ← Back
          </button>
        ) : null}
      </div>
    </div>
  );
}
