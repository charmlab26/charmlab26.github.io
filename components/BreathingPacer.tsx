"use client";

import { useEffect, useState } from "react";
import { haptic } from "@/lib/feedback";

export type PacerRhythm = "4-4-6" | "4-2-6";

type Phase = {
  id: "inhale" | "hold" | "exhale";
  label: string;
  cue: string;
  seconds: number;
};

const RHYTHMS: Record<PacerRhythm, Phase[]> = {
  "4-4-6": [
    { id: "inhale", label: "Inhale", cue: "Slow breath in through your nose", seconds: 4 },
    { id: "hold", label: "Hold", cue: "Rest gently at the top", seconds: 4 },
    { id: "exhale", label: "Exhale", cue: "Long, easy breath out — drop your shoulders", seconds: 6 },
  ],
  "4-2-6": [
    { id: "inhale", label: "Inhale", cue: "Easy breath in", seconds: 4 },
    { id: "hold", label: "Pause", cue: "Hold one calm beat", seconds: 2 },
    { id: "exhale", label: "Exhale", cue: "Slow release — soften your jaw", seconds: 6 },
  ],
};

/** Whether a 14-day sprint block should show the breathing / pause pacer. */
export function shouldShowSprintPacer(block: { id: string; mode: string; title: string }): boolean {
  if (block.mode === "warmup") return true;
  if (/pause|breath|ground|calm|reset|awkward|silence/i.test(block.title)) return true;
  return ["d9-b2", "d9-b4", "d11-b2", "d11-b4"].includes(block.id);
}

/** Whether a Dating & 1-on-1 pack block should show the breathing / pause pacer. */
export function shouldShowDatingPacer(sessionId: number, block: { id: string; kind: string; title: string }): boolean {
  if (sessionId === 1 && (block.kind === "warmup" || /nerve|reset|ground/i.test(block.title))) return true;
  if (sessionId === 7 && (block.kind === "warmup" || block.id === "dp7-b3" || /calm|nerve|vibe/i.test(block.title))) {
    return true;
  }
  return false;
}

export function BreathingPacer({
  rhythm = "4-4-6",
  title = "Breathing & pause pacer",
  subtitle = "4-4-6 slow rhythm · settle your voice and shoulders",
  compact = false,
}: {
  rhythm?: PacerRhythm;
  title?: string;
  subtitle?: string;
  compact?: boolean;
}) {
  const phases = RHYTHMS[rhythm];
  const [running, setRunning] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(phases[0]!.seconds);
  const [cycles, setCycles] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    const sync = () => {
      const attrReduce = document.documentElement.getAttribute("data-motion") === "reduce";
      setReducedMotion(Boolean(mq?.matches) || attrReduce);
    };
    sync();
    mq?.addEventListener?.("change", sync);
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
    return () => {
      mq?.removeEventListener?.("change", sync);
      observer.disconnect();
    };
  }, []);

  // Auto-pause when tab is hidden
  useEffect(() => {
    function onHide() {
      if (document.hidden) setRunning(false);
    }
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        setPhaseIndex((idx) => {
          const next = (idx + 1) % phases.length;
          if (next === 0) setCycles((c) => c + 1);
          return next;
        });
        return phases[(phaseIndex + 1) % phases.length]!.seconds;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, phaseIndex, phases]);

  const phase = phases[phaseIndex] ?? phases[0]!;

  function toggle() {
    haptic(10);
    setRunning((prev) => !prev);
  }

  function reset() {
    haptic(10);
    setRunning(false);
    setPhaseIndex(0);
    setSecondsLeft(phases[0]!.seconds);
    setCycles(0);
  }

  const ringClass = running ? `pacer-ring ${phase.id}` : "pacer-ring idle";
  const ringStyle =
    !reducedMotion && running
      ? { transitionDuration: `${phase.seconds}s` }
      : undefined;

  return (
    <div className={`card stack pacer-card ${compact ? "compact" : ""}`} data-pacer="true">
      <div className="spread">
        <div>
          <p className="micro accent">{title}</p>
          <p className="caption">{subtitle}</p>
        </div>
        {cycles > 0 ? (
          <span className="pacer-cycles">{cycles} {cycles === 1 ? "cycle" : "cycles"}</span>
        ) : null}
      </div>

      {reducedMotion ? (
        <div className="pacer-static" role="status" aria-live="polite" data-pacer-reduced="true">
          <p className="pacer-phase-label">{running ? phase.label : "Ready"}</p>
          <p className="pacer-count">{running ? `${secondsLeft}s` : rhythm}</p>
          <p className="caption">{running ? phase.cue : "Static text cue (reduced motion). Tap Start to step through 4-4-6."}</p>
          <div className="pacer-steps" aria-hidden="true">
            {phases.map((item, idx) => (
              <span key={item.id} className={`pacer-step ${running && idx === phaseIndex ? "on" : ""}`}>
                {item.label} {item.seconds}s
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div className="pacer-visual" role="status" aria-live="polite">
          <div className="pacer-stage" aria-hidden="true">
            <div className="pacer-track" />
            <div className={ringClass} style={ringStyle} />
            <div className="pacer-center">
              <span className="pacer-phase-label">{running ? phase.label : "Ready"}</span>
              <span className="pacer-count">{running ? `${secondsLeft}s` : rhythm}</span>
            </div>
          </div>
          <p className="caption center">
            {running ? phase.cue : "Tap Start to follow the cyan ring: inhale 4s, hold 4s, exhale 6s."}
          </p>
        </div>
      )}

      <div className="row pacer-controls">
        <button type="button" className="btn grow" onClick={toggle}>
          {running ? "Pause pacer" : cycles > 0 || phaseIndex > 0 ? "Resume pacer" : "Start pacer"}
        </button>
        {running || cycles > 0 || phaseIndex > 0 ? (
          <button type="button" className="btn ghost" onClick={reset}>
            Reset
          </button>
        ) : null}
      </div>
    </div>
  );
}
