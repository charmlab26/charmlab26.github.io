"use client";

import { useEffect, useRef, useState } from "react";
import {
  ALL_DECODE_SCENARIOS,
  DAILY_DECODE_COUNT,
  DECODE_DECKS,
  deckStats,
  ensureDailyDecode,
  getDecodeDeck,
  getDecodePersonalization,
  getDecodeScenario,
  isRankOption,
  overallDecodeStats,
} from "@/lib/decode-library";
import { DecodeCardView } from "./DecodeCharisma";
import type {
  DecodeChoiceOption,
  DecodeLibraryScenario,
  DecodeLibraryState,
  DecodeRankOption,
  DecodeRunState,
  DecodeState,
} from "@/lib/types";

function scrollTop() {
  if (typeof document === "undefined") return;
  document.querySelector(".app-main")?.scrollTo({ top: 0 });
  window.scrollTo({ top: 0 });
}

function revealAboveActions(element: HTMLElement | null) {
  if (!element || typeof document === "undefined") return;
  const scroller = document.querySelector(".app-main") as HTMLElement | null;
  const actions = document.querySelector(".session-actions") ?? document.querySelector(".decode-actions");
  const limit = actions ? actions.getBoundingClientRect().top : window.innerHeight;
  const overflow = element.getBoundingClientRect().bottom + 12 - limit;
  if (overflow <= 0) return;
  if (scroller && scroller.scrollHeight > scroller.clientHeight) {
    scroller.scrollBy({ top: overflow, behavior: "smooth" });
  } else {
    window.scrollBy({ top: overflow, behavior: "smooth" });
  }
}

export function DailyDecodeTodayCard({
  decode,
  library,
  onStartDaily,
  onOpenHub,
}: {
  decode: DecodeState;
  library: DecodeLibraryState;
  onStartDaily: () => void;
  onOpenHub: () => void;
}) {
  const daily = ensureDailyDecode(library, decode.card);
  const answered = Object.keys(daily.answers).length;
  const total = daily.scenarioIds.length || DAILY_DECODE_COUNT;
  const rightCount = Object.values(daily.results).filter(Boolean).length;
  const personalization = getDecodePersonalization(decode.card);
  const primaryDeck = getDecodeDeck(personalization.recommendedDeckIds[0]);
  const reviewCount = daily.scenarioIds.filter((id) => {
    const h = library.history[id];
    return h && h.lastResult === "wrong";
  }).length;
  const overall = overallDecodeStats(library);

  return (
    <div className="card stack daily-decode-card">
      <div className="spread">
        <div>
          <p className="micro accent">Daily Decode · 2 min · {total} scenarios</p>
          <p className="card-title">
            {daily.completed
              ? `Done today · ${rightCount} of ${total} decoded`
              : answered > 0
              ? `Paused · ${answered} of ${total} done`
              : "Spot the charisma signal"}
          </p>
        </div>
        <span className="credit-badge">
          {daily.completed ? "Done" : `${answered}/${total}`}
        </span>
      </div>
      <p className="caption">
        {decode.card && primaryDeck
          ? `Weighted for your Decode Card (${primaryDeck.shortTitle})`
          : "Quick tap-to-decode practice you can pause anytime."}
        {reviewCount > 0 && !daily.completed
          ? ` · Includes ${reviewCount} missed review`
          : ""}
      </p>
      <div className="stack daily-decode-actions">
        {daily.completed ? (
          <button className="btn primary" onClick={onOpenHub}>
            Browse Decode Hub ({overall.seenCount}/{overall.totalScenarios})
          </button>
        ) : (
          <button className="btn primary" onClick={onStartDaily}>
            {answered > 0 ? `Resume Daily Decode (${answered}/${total})` : "Start Daily Decode · 2 min"}
          </button>
        )}
        {!daily.completed ? (
          <button className="btn ghost decode-hub-link" onClick={onOpenHub}>
            Open Decode Hub · 8 decks ({overall.seenCount}/{overall.totalScenarios}) →
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function DecodeHubScreen({
  decode,
  library,
  onBack,
  onStartDaily,
  onStartDeck,
  onRetakeCard,
  onOpenWarmup,
  onOpenCredits,
}: {
  decode: DecodeState;
  library: DecodeLibraryState;
  onBack: () => void;
  onStartDaily: () => void;
  onStartDeck: (deckId: string, restart?: boolean) => void;
  onRetakeCard: () => void;
  onOpenWarmup: () => void;
  onOpenCredits: () => void;
}) {
  const personalization = getDecodePersonalization(decode.card);
  const recSet = new Set(personalization.recommendedDeckIds);
  const daily = ensureDailyDecode(library, decode.card);
  const dailyAnswered = Object.keys(daily.answers).length;
  const dailyTotal = daily.scenarioIds.length || DAILY_DECODE_COUNT;
  const dailyRight = Object.values(daily.results).filter(Boolean).length;
  const overall = overallDecodeStats(library);

  // Order decks: recommended first, then remaining in natural order
  const orderedDecks = [...DECODE_DECKS].sort((a, b) => {
    const aRec = personalization.recommendedDeckIds.indexOf(a.id);
    const bRec = personalization.recommendedDeckIds.indexOf(b.id);
    if (aRec !== -1 && bRec !== -1) return aRec - bRec;
    if (aRec !== -1) return -1;
    if (bRec !== -1) return 1;
    return 0;
  });

  // Any paused in-progress deck to surface at the top
  const pausedDeck = orderedDecks.find((d) => deckStats(library, d.id).inProgress) ?? null;
  const pausedStats = pausedDeck ? deckStats(library, pausedDeck.id) : null;

  return (
    <div className="stack decode-hub">
      <div className="spread">
        <button className="btn ghost decode-mini" onClick={onBack}>
          ← Back
        </button>
        <span className="caption">
          {overall.seenCount}/{overall.totalScenarios} decoded
          {overall.accuracyPct !== null ? ` · ${overall.accuracyPct}%` : ""}
        </span>
      </div>

      <div>
        <p className="micro accent">Decode Library · {DECODE_DECKS.length} decks · {ALL_DECODE_SCENARIOS.length} scenarios</p>
        <h1 className="screen-title">Decode Charisma</h1>
        <p className="muted">
          Short, realistic social reads with instant “why” feedback. Pause and resume any deck whenever you want.
        </p>
      </div>

      {decode.card ? (
        <DecodeCardView
          decode={decode}
          library={library}
          compact
          onRetake={onRetakeCard}
          onOpenDeck={(deckId) => onStartDeck(deckId, false)}
        />
      ) : (
        <div className="card active stack">
          <p className="micro">Personalize your decks</p>
          <p className="card-title">Build your Decode Card · 3 min</p>
          <p className="caption">
            Pick your #1 friction and goal so CharmLab recommends your best decks, weights your Daily Decode, and highlights matching sprint days.
          </p>
          <button className="btn primary" onClick={onOpenWarmup}>
            Start 3-min Decode Warmup
          </button>
        </div>
      )}

      <div className="card stack">
        <div className="spread">
          <div>
            <p className="micro accent">Daily Decode · 2 min</p>
            <p className="card-title">
              {daily.completed
                ? `Completed today · ${dailyRight}/${dailyTotal} right`
                : dailyAnswered > 0
                ? `Paused · ${dailyAnswered} of ${dailyTotal} done`
                : "3 scenarios picked for today"}
            </p>
          </div>
          <span className="credit-badge">{daily.completed ? "Done" : `${dailyAnswered}/${dailyTotal}`}</span>
        </div>
        <p className="caption">
          {overall.dueReviewCount > 0
            ? `Spaced repetition brings back ${overall.dueReviewCount} due scenario${overall.dueReviewCount === 1 ? "" : "s"} you missed.`
            : "Missed scenarios automatically come back in future Daily Decodes."}
        </p>
        {!daily.completed ? (
          <button className="btn primary" onClick={onStartDaily}>
            {dailyAnswered > 0 ? `Resume Daily Decode (${dailyAnswered}/${dailyTotal})` : "Start Daily Decode"}
          </button>
        ) : null}
      </div>

      {pausedDeck && pausedStats ? (
        <div className="card active spread">
          <div>
            <p className="micro">Paused deck</p>
            <p className="card-title">{pausedDeck.title}</p>
            <p className="caption">
              {pausedStats.activeAnswered}/{pausedStats.total} done · Pick up where you left off
            </p>
          </div>
          <button className="btn primary" onClick={() => onStartDeck(pausedDeck.id, false)}>
            Resume
          </button>
        </div>
      ) : null}

      <div className="stack">
        <p className="section-title">All {DECODE_DECKS.length} decks</p>
        {orderedDecks.map((deck) => {
          const stats = deckStats(library, deck.id);
          const isRec = recSet.has(deck.id) && Boolean(decode.card);
          const progressNum = stats.inProgress ? stats.activeAnswered : stats.seenCount;
          const pct = Math.round((progressNum / stats.total) * 100);
          return (
            <div key={deck.id} className={`card stack deck-card ${isRec ? "recommended" : ""}`}>
              {deck.art ? (
                <div className="deck-art-wrap">
                  <img
                    className="deck-art"
                    src={deck.art.src}
                    alt={deck.art.alt}
                    loading="lazy"
                    width={640}
                    height={360}
                  />
                </div>
              ) : null}
              <div className="spread">
                <div className="deck-head">
                  <div className="row deck-badges">
                    <span className="micro">{deck.focusTag}</span>
                    {isRec ? <span className="decode-rec-badge">Recommended</span> : null}
                  </div>
                  <p className="card-title">{deck.title}</p>
                </div>
                <span className="credit-badge">
                  {progressNum}/{stats.total}
                </span>
              </div>
              <p className="caption">{deck.subtitle}</p>
              <div className="deck-bar" aria-hidden="true">
                <span style={{ width: `${pct}%` }} />
              </div>
              <div className="spread">
                <span className="caption">
                  {stats.accuracyPct !== null
                    ? `${stats.accuracyPct}% accuracy (${stats.correct}/${stats.attempts})`
                    : `${stats.total} scenarios · 4 formats`}
                </span>
                <button
                  className={stats.inProgress || isRec ? "btn primary deck-btn" : "btn deck-btn"}
                  onClick={() => onStartDeck(deck.id, stats.completed && !stats.inProgress)}
                >
                  {stats.inProgress ? "Resume" : stats.completed ? "Play again" : "Start"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <button className="btn ghost" onClick={onOpenCredits}>
        Credits &amp; Open Sources
      </button>
    </div>
  );
}

export function DecodeRunScreen({
  run,
  library,
  onPause,
  onAnswer,
  onNext,
  onFinishExit,
}: {
  run: DecodeRunState;
  library: DecodeLibraryState;
  onPause: () => void;
  onAnswer: (scenarioId: string, answer: string) => void;
  onNext: () => void;
  onFinishExit: () => void;
}) {
  const deck = run.deckId ? getDecodeDeck(run.deckId) : null;
  const runTitle = run.kind === "daily" ? "Daily Decode" : deck?.title ?? "Decode Deck";
  const total = run.scenarioIds.length;
  const feedbackRef = useRef<HTMLDivElement>(null);

  const currentId = run.scenarioIds[Math.min(run.index, total - 1)];
  const scenario: DecodeLibraryScenario | undefined = currentId ? getDecodeScenario(currentId) : undefined;
  const savedAnswer = scenario ? run.answers[scenario.id] ?? null : null;

  // Local draft order for rank scenarios before user taps "Check my ranking"
  const [rankDraft, setRankDraft] = useState<string[]>([]);

  useEffect(() => {
    setRankDraft([]);
  }, [currentId]);

  useEffect(() => {
    if (savedAnswer) {
      revealAboveActions(feedbackRef.current);
    }
  }, [savedAnswer, currentId]);

  if (run.completed || !scenario) {
    const rightCount = run.scenarioIds.filter((id) => run.results[id]).length;
    const missedCount = total - rightCount;
    return (
      <div className="stack session-screen day-complete">
        <div className="spread">
          <button className="btn ghost decode-mini" onClick={onFinishExit}>
            ← Done
          </button>
          <span className="caption">{runTitle}</span>
        </div>

        <div className="orbit-done" aria-hidden="true">
          <svg viewBox="0 0 120 120" width="96" height="96">
            <ellipse className="orbit-a" cx="60" cy="60" rx="44" ry="20" />
            <ellipse className="orbit-b" cx="60" cy="60" rx="44" ry="20" />
            <circle className="orbit-full" cx="60" cy="60" r="38" />
            <path className="orbit-check" d="M44 61 L55 72 L77 49" />
          </svg>
        </div>

        <div className="card active stack">
          <p className="micro accent">{run.kind === "daily" ? "Daily Decode complete" : "Deck complete"}</p>
          <h1 className="screen-title">
            {rightCount} of {total} decoded
          </h1>
          <p>
            {rightCount === total
              ? "Sharp read across every scenario. Those instincts are sticking."
              : missedCount === 1
              ? "1 missed scenario is queued for your next Daily Decode so it locks in."
              : `${missedCount} missed scenarios are queued for your next Daily Decode so they lock in.`}
          </p>
          <p className="caption">Your per-deck accuracy has been updated on your Decode Card.</p>
        </div>

        <div className="session-actions">
          <button className="btn primary" onClick={onFinishExit}>
            {run.kind === "daily" ? "Back to Today" : "Back to Decode Hub"}
          </button>
        </div>
      </div>
    );
  }

  const isReview = Boolean(
    library.history[scenario.id] &&
      library.history[scenario.id].attempts > (savedAnswer ? 1 : 0) &&
      library.history[scenario.id].lastResult === "wrong",
  );
  const isRank = scenario.format === "rank";
  const isLast = run.index >= total - 1;
  const isCorrect = savedAnswer ? Boolean(run.results[scenario.id]) : false;

  const toggleRankPick = (optionId: string) => {
    if (savedAnswer) return;
    setRankDraft((prev) => {
      if (prev.includes(optionId)) return prev.filter((id) => id !== optionId);
      if (prev.length >= scenario.options.length) return prev;
      return [...prev, optionId];
    });
  };

  const handleNext = () => {
    onNext();
    scrollTop();
  };

  return (
    <div className="stack session-screen decode-run">
      <div className="spread">
        <button className="btn ghost decode-mini" onClick={onPause}>
          ← Pause (saved)
        </button>
        <span className="caption">
          {runTitle} · {run.index + 1} of {total}
        </span>
      </div>

      <div className="decode-progress" aria-hidden="true">
        {run.scenarioIds.map((id, i) => (
          <span
            key={id}
            className={i < run.index || (i === run.index && Boolean(savedAnswer)) ? "on" : i === run.index ? "now" : ""}
          />
        ))}
      </div>

      <div className="row deck-badges">
        <p className="micro accent">{scenario.kicker}</p>
        {isReview ? <span className="decode-rec-badge">Missed review</span> : null}
      </div>

      <div className="card stack scenario-card">
        {scenario.art ? (
          <div className="scene-art-wrap">
            <img
              className="scene-art"
              src={scenario.art.src}
              alt={scenario.art.alt}
              loading="lazy"
              width={640}
              height={360}
            />
          </div>
        ) : null}
        {scenario.pictureThis ? (
          <p className="picture-this">{scenario.pictureThis}</p>
        ) : (
          <p className="decode-scene">{scenario.scene}</p>
        )}
        <p className="decode-question">{scenario.question}</p>
      </div>

      {isRank ? (
        <div className="stack">
          {(scenario.options as DecodeRankOption[]).map((opt) => {
            const draftPos = rankDraft.indexOf(opt.id);
            const savedPos = savedAnswer ? savedAnswer.split(",").indexOf(opt.id) : -1;
            const pos = savedAnswer ? savedPos : draftPos;
            const rankState = savedAnswer
              ? pos + 1 === opt.rank
                ? "right"
                : "wrong"
              : pos >= 0
              ? "picked"
              : "";
            return (
              <button
                key={opt.id}
                className={`decode-option ${rankState}`}
                aria-pressed={pos >= 0}
                disabled={Boolean(savedAnswer)}
                onClick={() => toggleRankPick(opt.id)}
              >
                <div className="spread">
                  <span className="decode-option-text">{opt.text}</span>
                  {pos >= 0 ? (
                    <span className="rank-pill">#{pos + 1}</span>
                  ) : null}
                </div>
                <span className="decode-option-tag">
                  {savedAnswer ? `Actual #${opt.rank} · ${opt.tag}` : opt.tag}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="stack">
          {(scenario.options as DecodeChoiceOption[]).map((opt) => {
            const state = savedAnswer
              ? opt.correct
                ? "right"
                : savedAnswer === opt.id
                ? "wrong"
                : ""
              : "";
            return (
              <button
                key={opt.id}
                className={`decode-option ${state}`}
                aria-pressed={savedAnswer === opt.id}
                disabled={Boolean(savedAnswer)}
                onClick={() => onAnswer(scenario.id, opt.id)}
              >
                <span className="decode-option-text">{opt.text}</span>
                <span className="decode-option-tag">{opt.tag}</span>
              </button>
            );
          })}
        </div>
      )}

      {savedAnswer ? (
        <div ref={feedbackRef} className="card active decode-feedback stack" role="status">
          <p className="micro accent">
            {isCorrect
              ? isRank
                ? "Nailed the order"
                : "You decoded it"
              : isRank
              ? "Here's the strongest order"
              : "Close — here's the decode"}
          </p>
          {isRank ? (
            <div className="stack rank-breakdown">
              {[...(scenario.options as DecodeRankOption[])]
                .sort((a, b) => a.rank - b.rank)
                .map((opt) => (
                  <p key={opt.id} className="caption">
                    <strong>#{opt.rank} ({opt.tag}):</strong> {opt.why}
                  </p>
                ))}
            </div>
          ) : (
            <>
              <p>
                {(scenario.options as DecodeChoiceOption[]).find((o) => o.id === savedAnswer)?.why}
              </p>
              {!isCorrect ? (
                <p className="caption">
                  <strong>Best signal:</strong>{" "}
                  {(scenario.options as DecodeChoiceOption[]).find((o) => o.correct)?.why}
                </p>
              ) : null}
            </>
          )}
          <p className="caption">
            <strong>Takeaway:</strong> {scenario.takeaway}
          </p>
        </div>
      ) : null}

      <div className="session-actions">
        {savedAnswer ? (
          <button className="btn primary" onClick={handleNext}>
            {isLast ? "See summary →" : "Next scenario →"}
          </button>
        ) : isRank ? (
          <button
            className="btn primary"
            disabled={rankDraft.length < scenario.options.length}
            onClick={() => onAnswer(scenario.id, rankDraft.join(","))}
          >
            {rankDraft.length < scenario.options.length
              ? `Tap ${scenario.options.length} in order (${rankDraft.length}/${scenario.options.length})`
              : "Check my ranking"}
          </button>
        ) : (
          <button className="btn primary" disabled>
            Tap an answer to decode
          </button>
        )}
      </div>
    </div>
  );
}
