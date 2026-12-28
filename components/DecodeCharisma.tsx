"use client";

import { useEffect, useRef } from "react";
import {
  CHOICE_STEPS,
  DECODE_STEPS,
  FORMULA_CELLS,
  FRICTION_OPTIONS,
  GOAL_OPTIONS,
  decodeScore,
} from "@/lib/decode";
import {
  DECODE_DECKS,
  deckStats,
  getDecodeDeck,
  getDecodePersonalization,
  overallDecodeStats,
} from "@/lib/decode-library";
import type { DecodeFriction, DecodeGoal, DecodeLibraryState, DecodeState } from "@/lib/types";

type Props = {
  decode: DecodeState;
  library?: DecodeLibraryState;
  onChange: (patch: Partial<DecodeState>) => void;
  onPause: () => void;
  onSkip: () => void;
  onFinish: (friction: DecodeFriction, goal: DecodeGoal) => void;
  onStartBaseline: () => void;
  onOpenHub?: () => void;
  onOpenDeck?: (deckId: string) => void;
  baselineDone: boolean;
};

export function DecodeCharisma({ decode, library, onChange, onPause, onSkip, onFinish, onStartBaseline, onOpenHub, onOpenDeck, baselineDone }: Props) {
  const step = decode.step;
  const progressStep = Math.min(step, DECODE_STEPS);

  function goTo(next: number) {
    onChange({ step: next, status: "in_progress" });
    scrollTop();
  }

  return (
    <div className="stack decode">
      <div className="spread">
        <button className="btn ghost decode-mini" onClick={onPause}>
          ← Pause (saved)
        </button>
        <button className="btn ghost decode-mini" onClick={onSkip}>
          Skip to Day 1 Baseline
        </button>
      </div>
      <div>
        <p className="micro">Decode Charisma · 3 min · Step {progressStep} of {DECODE_STEPS}</p>
        <div className="decode-progress" aria-hidden="true">
          {Array.from({ length: DECODE_STEPS }, (_, index) => (
            <span key={index} className={index < progressStep ? "on" : ""} />
          ))}
        </div>
      </div>

      {step === 1 ? <FormulaStep decode={decode} onChange={onChange} onNext={() => goTo(2)} /> : null}
      {step >= 2 && step <= 5 ? (
        <ChoiceStepView
          key={step}
          stepNumber={step}
          decode={decode}
          onChange={onChange}
          onBack={() => goTo(step - 1)}
          onNext={() => goTo(step + 1)}
        />
      ) : null}
      {step === 6 ? (
        <SelfDecodeStep decode={decode} onChange={onChange} onBack={() => goTo(5)} onFinish={onFinish} />
      ) : null}
      {step >= 7 ? (
        <DecodeCardView
          decode={decode}
          library={library}
          onStartBaseline={onStartBaseline}
          baselineDone={baselineDone}
          onOpenHub={onOpenHub}
          onOpenDeck={onOpenDeck}
          onRetake={() => goTo(6)}
          onReplay={() => goTo(1)}
        />
      ) : null}
    </div>
  );
}

/** Scrolls the app so the decode feedback sits fully above the pinned action bar. */
function revealAboveActions(element: HTMLElement | null) {
  if (!element || typeof document === "undefined") return;
  const scroller = document.querySelector(".app-main") as HTMLElement | null;
  const actions = document.querySelector(".decode-actions");
  const limit = actions ? actions.getBoundingClientRect().top : window.innerHeight;
  const overflow = element.getBoundingClientRect().bottom + 8 - limit;
  if (overflow <= 0) return;
  if (scroller && scroller.scrollHeight > scroller.clientHeight) scroller.scrollBy({ top: overflow, behavior: "smooth" });
  else window.scrollBy({ top: overflow, behavior: "smooth" });
}

function scrollTop() {
  if (typeof document === "undefined") return;
  document.querySelector(".app-main")?.scrollTo({ top: 0 });
  window.scrollTo({ top: 0 });
}

function FormulaStep({
  decode,
  onChange,
  onNext,
}: {
  decode: DecodeState;
  onChange: (patch: Partial<DecodeState>) => void;
  onNext: () => void;
}) {
  const picked = decode.answers["1"] ?? null;
  const seen = (decode.answers["1seen"] ?? "").split(",").filter(Boolean);
  const cell = FORMULA_CELLS.find((item) => item.id === picked);
  const feedbackRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (picked) revealAboveActions(feedbackRef.current);
  }, [picked]);
  return (
    <>
      <h1 className="screen-title decode-title">Charisma = Warmth × Presence</h1>
      <p className="decode-copy">
        Not being the loudest extrovert. <strong>Warmth</strong> makes people feel seen and safe. <strong>Presence</strong> is calm, grounded energy.
      </p>
      <div className="axis-wrap">
        <span className="axis-y micro">Warmth ↑</span>
        <div className="axis-grid" role="group" aria-label="Warmth and presence grid">
          {FORMULA_CELLS.map((item) => (
            <button
              key={item.id}
              className={`axis-cell ${item.id === "hw-hp" ? "magnetic" : ""} ${picked === item.id ? "picked" : ""}`}
              aria-pressed={picked === item.id}
              onClick={() =>
                onChange({
                  answers: {
                    ...decode.answers,
                    "1": item.id,
                    "1seen": Array.from(new Set([...seen, item.id])).join(","),
                  },
                })
              }
            >
              <span className="axis-label">{item.label}</span>
              <span className="axis-sub">
                {item.warmth === "high" ? "High" : "Low"} warmth · {item.presence === "high" ? "High" : "Low"} presence
              </span>
            </button>
          ))}
        </div>
        <span className="axis-x micro">Presence →</span>
      </div>
      <div ref={feedbackRef} className={`card ${cell ? "active" : ""} decode-feedback`} role="status">
        <p>{cell ? cell.decode : "Tap each box to decode it. Try all four."}</p>
        {seen.length > 1 ? <p className="caption">Decoded {seen.length} of 4</p> : null}
      </div>
      <div className="decode-actions"><button className="btn primary" onClick={onNext} disabled={!picked}>
        {picked ? "Next: Voice & pacing →" : "Tap a box to continue"}
      </button></div>
    </>
  );
}

function ChoiceStepView({
  stepNumber,
  decode,
  onChange,
  onBack,
  onNext,
}: {
  stepNumber: number;
  decode: DecodeState;
  onChange: (patch: Partial<DecodeState>) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const step = CHOICE_STEPS.find((item) => item.step === stepNumber)!;
  const pickedId = decode.answers[String(stepNumber)] ?? null;
  const picked = step.options.find((option) => option.id === pickedId);
  const feedbackRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Keep the instant decode visible above the pinned Next button on small phones.
    if (pickedId) revealAboveActions(feedbackRef.current);
  }, [pickedId]);
  return (
    <>
      <p className="micro accent">{step.kicker}</p>
      <h1 className="screen-title decode-title">{step.title}</h1>
      <p className="caption">{step.scene}</p>
      <p className="decode-question">{step.question}</p>
      <div className="stack decode-options" role="group" aria-label={step.question}>
        {step.options.map((option) => {
          const state = picked ? (option.correct ? "right" : picked.id === option.id ? "wrong" : "") : "";
          return (
            <button
              key={option.id}
              className={`decode-option ${state}`}
              aria-pressed={pickedId === option.id}
              onClick={() => onChange({ answers: { ...decode.answers, [String(stepNumber)]: option.id } })}
            >
              <span className="decode-option-text">{option.text}</span>
              {option.tag ? <span className="decode-option-tag">{option.tag}</span> : null}
            </button>
          );
        })}
      </div>
      {picked ? (
        <div ref={feedbackRef} className="card active decode-feedback" role="status">
          <p className="micro">{picked.correct ? "You decoded it" : "Close — here's the decode"}</p>
          <p>{picked.decode}</p>
          {!picked.correct ? (
            <p className="caption">Best signal: {step.options.find((option) => option.correct)?.tag ?? "see above"}.</p>
          ) : null}
          <p className="caption">{step.signal}</p>
        </div>
      ) : null}
      <div className="row decode-actions">
        <button className="btn" onClick={onBack}>
          Back
        </button>
        <button className="btn primary grow" onClick={onNext} disabled={!picked}>
          {picked ? (stepNumber === 5 ? "Next: Your starting style →" : "Next decode →") : "Tap a reply to decode"}
        </button>
      </div>
    </>
  );
}

function SelfDecodeStep({
  decode,
  onChange,
  onBack,
  onFinish,
}: {
  decode: DecodeState;
  onChange: (patch: Partial<DecodeState>) => void;
  onBack: () => void;
  onFinish: (friction: DecodeFriction, goal: DecodeGoal) => void;
}) {
  return (
    <>
      <p className="micro accent">Decode your starting style · 2 taps</p>
      <h1 className="screen-title decode-title">Where do you start?</h1>
      <p className="decode-question">1. Your #1 everyday friction</p>
      <div className="chip-grid" role="group" aria-label="Your number one friction">
        {FRICTION_OPTIONS.map((item) => (
          <button
            key={item.id}
            className="decode-chip"
            aria-pressed={decode.friction === item.id}
            onClick={() => onChange({ friction: item.id })}
          >
            {item.label}
          </button>
        ))}
      </div>
      <p className="decode-question">2. Your #1 goal</p>
      <div className="chip-grid" role="group" aria-label="Your number one goal">
        {GOAL_OPTIONS.map((item) => (
          <button
            key={item.id}
            className="decode-chip"
            aria-pressed={decode.goal === item.id}
            onClick={() => onChange({ goal: item.id })}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="row decode-actions">
        <button className="btn" onClick={onBack}>
          Back
        </button>
        <button
          className="btn primary grow"
          disabled={!decode.friction || !decode.goal}
          onClick={() => {
            if (decode.friction && decode.goal) {
              onFinish(decode.friction, decode.goal);
              scrollTop();
            }
          }}
        >
          {decode.friction && decode.goal ? (decode.card ? "Update my Decode Card →" : "Show my Decode Card →") : "Pick one from each"}
        </button>
      </div>
    </>
  );
}

export function DecodeCardView({
  decode,
  library,
  onStartBaseline,
  baselineDone,
  onOpenHub,
  onOpenDeck,
  onRetake,
  onReplay,
  compact = false,
}: {
  decode: DecodeState;
  library?: DecodeLibraryState;
  onStartBaseline?: () => void;
  baselineDone?: boolean;
  onOpenHub?: () => void;
  onOpenDeck?: (deckId: string) => void;
  onRetake?: () => void;
  onReplay?: () => void;
  compact?: boolean;
}) {
  const card = decode.card;
  if (!card) return null;
  const score = decodeScore(decode.answers);
  const personalization = getDecodePersonalization(card);
  const recDecks = personalization.recommendedDeckIds
    .map((id) => getDecodeDeck(id))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));
  const playedDecks = library
    ? DECODE_DECKS.map((d) => deckStats(library, d.id)).filter((s) => s.attempts > 0)
    : [];
  const overall = library ? overallDecodeStats(library) : null;

  return (
    <div className="card active stack decode-card">
      <div className="spread">
        <p className="micro accent">Your Personal Charisma Decode</p>
        {overall && overall.accuracyPct !== null ? (
          <span className="credit-badge">{overall.accuracyPct}% accuracy</span>
        ) : null}
      </div>
      <p className="card-title">{card.lever}</p>
      <p>{card.focus}</p>
      <div className="decode-meta">
        <span className="chip">Friction: {card.frictionLabel}</span>
        <span className="chip">Goal: {card.goalLabel}</span>
      </div>

      <div className="decode-explain stack">
        <p className="caption">
          <strong>What this means:</strong> {personalization.whatItMeans}
        </p>
        <p className="caption">
          <strong>What to practice:</strong> {personalization.whatToPractice}
        </p>
        <p className="caption">
          <strong>Highlighted sprint days:</strong> Days {personalization.matchingDays.join(", ")} on your 14-Day Map.
        </p>
      </div>

      {recDecks.length > 0 ? (
        <div className="stack">
          <p className="micro">Recommended decks</p>
          <div className="decode-meta">
            {recDecks.map((deck) =>
              onOpenDeck ? (
                <button
                  key={deck.id}
                  className="chip chip-btn"
                  onClick={() => onOpenDeck(deck.id)}
                >
                  {deck.title} →
                </button>
              ) : (
                <span key={deck.id} className="chip">
                  {deck.title}
                </span>
              ),
            )}
          </div>
        </div>
      ) : null}

      {library ? (
        <div className="stack">
          <p className="micro">Per-deck accuracy</p>
          {playedDecks.length > 0 ? (
            <div className="accuracy-list">
              {playedDecks.map((s) => (
                <div key={s.deckId} className="accuracy-row">
                  <div className="spread">
                    <span className="caption">{s.shortTitle}</span>
                    <span className="caption">
                      {s.accuracyPct}% ({s.correct}/{s.attempts})
                    </span>
                  </div>
                  <div className="deck-bar" aria-hidden="true">
                    <span style={{ width: `${s.accuracyPct ?? 0}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="caption">Play Daily Decode or any deck to track accuracy by skill.</p>
          )}
        </div>
      ) : null}

      {!compact ? (
        <p className="caption">
          Warmup score: {score} of {CHOICE_STEPS.length} signals. {card.goalLine}
        </p>
      ) : null}

      {onStartBaseline ? (
        <div className="decode-actions">
          <button className="btn primary" onClick={onStartBaseline}>
            {baselineDone ? "Continue your sprint →" : "Start Day 1 Baseline →"}
          </button>
        </div>
      ) : null}

      {onOpenHub || onRetake || onReplay ? (
        <div className="row decode-card-footer">
          {onOpenHub ? (
            <button className="btn primary grow" onClick={onOpenHub}>
              Open Decode Hub
            </button>
          ) : null}
          {onRetake ? (
            <button className="btn" onClick={onRetake}>
              Retake card
            </button>
          ) : null}
          {onReplay && !onRetake ? (
            <button className="btn ghost" onClick={onReplay}>
              Replay warmup
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
