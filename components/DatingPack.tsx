"use client";

import { useState } from "react";
import { CameraLab } from "@/components/CameraLab";
import { VoiceLab } from "@/components/VoiceLab";
import { PracticeBeforeRecord } from "@/components/PracticeBeforeRecord";
import { practiceForDatingSession } from "@/lib/practice-examples";
import { BreathingPacer, shouldShowDatingPacer } from "@/components/BreathingPacer";
import {
  DATING_PACK_META,
  DATING_PACK_SESSIONS,
  getPackSession,
  packBlocksFor,
  packBlocksDone,
} from "@/lib/dating-pack";
import { formatClock } from "@/lib/dates";
import type {
  DatingPackState,
  PackBlock,
  PackDecodeScenario,
  PackSessionCompleteMoment,
  PracticeCheckin,
  SessionMode,
  TakeMeta,
  VoiceMetrics,
} from "@/lib/types";

export function DatingPackTodayCard({
  pack,
  onOpen,
  onResume,
}: {
  pack: DatingPackState;
  onOpen: () => void;
  onResume: () => void;
}) {
  const completedCount = Object.keys(pack.completedSessions).length;
  const total = DATING_PACK_SESSIONS.length;
  const active = pack.activeSession;

  if (active) {
    const plan = getPackSession(active.sessionId);
    const blocks = packBlocksFor(active.sessionId, active.mode);
    const partIndex = blocks.findIndex((b) => b.id === active.blockId) + 1;
    return (
      <div className="card active stack">
        <div className="spread">
          <p className="micro accent">Dating &amp; 1-on-1 pack · Paused</p>
          <span className="caption">
            {completedCount}/{total} done
          </span>
        </div>
        <p className="card-title">
          Session {plan.id}: {plan.title}
        </p>
        <p className="caption">
          Part {partIndex} of {blocks.length} saved · {formatClock(active.remainingSeconds)} left
        </p>
        <div className="row">
          <button className="btn primary grow" onClick={onResume}>
            Resume session
          </button>
          <button className="btn" onClick={onOpen}>
            All 7
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card stack">
      <div className="spread">
        <p className="micro accent">Expansion pack · Unlocked</p>
        <span className="caption">
          {completedCount}/{total} sessions
        </span>
      </div>
      <p className="card-title">Dating &amp; 1-on-1 pack</p>
      <p className="caption">
        7 pause-and-resume sessions on chemistry, follow-ups, mixed signals, and kind boundaries.
      </p>
      <button className="btn" onClick={onOpen}>
        {completedCount > 0 ? "Continue Dating & 1-on-1 pack" : "Open Dating & 1-on-1 pack"}
      </button>
    </div>
  );
}

export function DatingPackMapSection({
  pack,
  onOpenHub,
  onStartSession,
}: {
  pack: DatingPackState;
  onOpenHub: () => void;
  onStartSession: (sessionId: number) => void;
}) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const completedCount = Object.keys(pack.completedSessions).length;

  return (
    <div className="stack pack-map-section">
      <div className="spread">
        <div>
          <p className="micro accent">Expansion pack · Unlocked anytime</p>
          <h2 className="section-title">{DATING_PACK_META.title}</h2>
        </div>
        <span className="caption">
          {completedCount}/{DATING_PACK_SESSIONS.length}
        </span>
      </div>
      <p className="muted">
        Jump into any session without blocking your 14-day sprint. Each is 16 min (4 parts) or 5 min Quick Mode.
      </p>
      {DATING_PACK_SESSIONS.map((session) => {
        const complete = Boolean(pack.completedSessions[String(session.id)]);
        const doneParts = packBlocksDone(pack, session.id).length;
        const isCurrent = pack.activeSession?.sessionId === session.id;
        const isSelected = selectedId === session.id;
        return (
          <div key={session.id} className="stack">
            <button
              className={"map-day " + (isCurrent ? "current" : "")}
              onClick={() => setSelectedId(isSelected ? null : session.id)}
            >
              <div className="spread">
                <span className="card-title">
                  Session {session.id}: {session.title}
                </span>
                <span className="caption">
                  {complete ? "Complete" : isCurrent ? "In progress" : doneParts > 0 ? doneParts + " parts" : "Open"}
                </span>
              </div>
              <p className="caption">{session.subtitle}</p>
            </button>
            {isSelected ? (
              <div className="card stack">
                <p className="caption">{session.whyItMatters}</p>
                <div className="row">
                  <button className="btn primary grow" onClick={() => onStartSession(session.id)}>
                    {isCurrent ? "Resume Session " : "Open Session "}
                    {session.id}
                  </button>
                  <button className="btn" onClick={onOpenHub}>
                    Pack hub
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export function DatingPackHub({
  pack,
  onBack,
  onMode,
  onStartSession,
  onResumeActive,
  onToggleMicroRep,
  onOpenCredits,
}: {
  pack: DatingPackState;
  onBack: () => void;
  onMode: (mode: SessionMode) => void;
  onStartSession: (sessionId: number, block?: PackBlock) => void;
  onResumeActive: () => void;
  onToggleMicroRep: (sessionId: number) => void;
  onOpenCredits: () => void;
}) {
  const [expandedId, setExpandedId] = useState<number | null>(pack.activeSession?.sessionId ?? 1);
  const completedCount = Object.keys(pack.completedSessions).length;
  const active = pack.activeSession;

  return (
    <div className="stack">
      <button className="btn ghost" onClick={onBack}>
        ← Back to Today
      </button>
      <div>
        <p className="micro accent">
          Expansion pack · {completedCount} of {DATING_PACK_SESSIONS.length} complete
        </p>
        <h1 className="screen-title">{DATING_PACK_META.title}</h1>
        <p className="muted">{DATING_PACK_META.subtitle}</p>
      </div>

      {active ? (
        <div className="card active stack">
          <p className="micro">
            Session {active.sessionId} · {active.mode === "quick" ? "Quick Mode" : "Full session"}
          </p>
          <p className="card-title">Paused: {getPackSession(active.sessionId).title}</p>
          <p className="caption">
            Part {packBlocksFor(active.sessionId, active.mode).findIndex((b) => b.id === active.blockId) + 1} of{" "}
            {packBlocksFor(active.sessionId, active.mode).length} · {formatClock(active.remainingSeconds)} left
          </p>
          <button className="btn primary" onClick={onResumeActive}>
            Continue where you left off
          </button>
        </div>
      ) : null}

      <div>
        <p className="caption">All 7 sessions are unlocked anytime. Pick your length:</p>
        <div className="toggle" role="group" aria-label="Pack session length">
          <button aria-pressed={pack.preferredMode === "full"} onClick={() => onMode("full")}>
            16 min (4 parts)
          </button>
          <button aria-pressed={pack.preferredMode === "quick"} onClick={() => onMode("quick")}>
            5 min Quick Mode
          </button>
        </div>
      </div>

      <div className="stack">
        {DATING_PACK_SESSIONS.map((session) => {
          const blocks = packBlocksFor(session.id, pack.preferredMode);
          const done = new Set(packBlocksDone(pack, session.id));
          const doneCount = blocks.filter((b) => done.has(b.id)).length;
          const isComplete = Boolean(pack.completedSessions[String(session.id)]);
          const isExpanded = expandedId === session.id;
          const nextBlock = blocks.find((b) => !done.has(b.id)) ?? blocks[0];

          return (
            <div key={session.id} className="stack">
              <button
                className={"map-day " + (active?.sessionId === session.id ? "current" : "")}
                aria-expanded={isExpanded}
                onClick={() => setExpandedId(isExpanded ? null : session.id)}
              >
                <div className="spread">
                  <span className="card-title">
                    {session.id}. {session.title}
                  </span>
                  <span className="caption">
                    {isComplete ? "Complete" : doneCount > 0 ? doneCount + "/" + blocks.length : "Open"}
                  </span>
                </div>
                <p className="caption">{session.subtitle}</p>
              </button>

              {isExpanded ? (
                <div className="card stack">
                  <p className="caption">{session.whyItMatters}</p>
                  <div className="block-list">
                    {blocks.map((block, idx) => (
                      <button
                        key={block.id}
                        className={"block-item " + (done.has(block.id) ? "done " : "") + (active?.blockId === block.id ? "current" : "")}
                        onClick={() => onStartSession(session.id, block)}
                      >
                        <div className="spread">
                          <span className="card-title">
                            {idx + 1}. {block.title}
                          </span>
                          <span className="caption">{block.minutes}m</span>
                        </div>
                        <p className="caption">
                          {done.has(block.id)
                            ? "Complete"
                            : block.kind === "decode"
                              ? "Interactive decode"
                              : block.kind === "world"
                                ? "Later today"
                                : "Ready"}
                        </p>
                      </button>
                    ))}
                  </div>
                  <button className="btn primary" onClick={() => onStartSession(session.id, nextBlock)}>
                    {doneCount > 0 && doneCount < blocks.length
                      ? "Continue: " + nextBlock.title
                      : "Start Session " + session.id}
                  </button>
                  <div className="pack-micro-rep stack">
                    <p className="micro">Real-world micro-rep</p>
                    <p className="caption">{session.liveMicroRep}</p>
                    <button className="btn" onClick={() => onToggleMicroRep(session.id)}>
                      {pack.liveMicroRepDone[String(session.id)] ? "Checked off" : "Mark tried later today"}
                    </button>
                  </div>
                </div>
              ) : null}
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

export function DatingPackSessionScreen({
  pack,
  block,
  blocks,
  blockDoneFlash,
  onLeave,
  onPause,
  onResume,
  onComplete,
  onSelectBlock,
  onAnswerDecode,
  onToggleVideoCheck,
  onTakeSaved,
  practiceCheckins,
  onPracticeCheckin,
}: {
  pack: DatingPackState;
  block: PackBlock;
  blocks: PackBlock[];
  blockDoneFlash: { part: number; total: number } | null;
  onLeave: () => void;
  onPause: () => void;
  onResume: () => void;
  onComplete: () => void;
  onSelectBlock: (block: PackBlock) => void;
  onAnswerDecode: (scenarioId: string, optionId: string) => void;
  onToggleVideoCheck: (itemId: string) => void;
  onTakeSaved: (take: TakeMeta, metrics?: VoiceMetrics) => void;
  practiceCheckins: Record<string, PracticeCheckin>;
  onPracticeCheckin: (exampleId: string, value: PracticeCheckin) => void;
}) {
  const session = pack.activeSession!;
  const plan = getPackSession(session.sessionId);
  const [showParts, setShowParts] = useState(false);
  const [showLab, setShowLab] = useState(false);
  const [nudgeSkip, setNudgeSkip] = useState(false);
  const hasScenarios = Boolean(block.scenarios && block.scenarios.length > 0);
  const unansweredScenarios = (block.scenarios ?? []).filter((s) => !pack.decodeAnswers[s.id]);
  const practiceExamples = block.kind === "speak" || block.lab === "voice" || block.lab === "camera"
    ? practiceForDatingSession(session.sessionId)
    : [];

  function handlePrimaryComplete() {
    if (unansweredScenarios.length > 0 && !nudgeSkip) {
      setNudgeSkip(true);
      const firstId = unansweredScenarios[0]?.id;
      const el = firstId ? document.getElementById(`pack-scenario-${firstId}`) : null;
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setNudgeSkip(false);
    onComplete();
  }
  const blockIndex = blocks.findIndex((item) => item.id === block.id);
  const doneIds = new Set([...session.completedBlockIds, ...packBlocksDone(pack, session.sessionId)]);
  const blockDone = doneIds.has(block.id);
  const doneCount = blocks.filter((item) => doneIds.has(item.id)).length;
  const remainingAfter = blocks.filter((item) => item.id !== block.id && !doneIds.has(item.id)).length;
  const completeLabel = blockDone
    ? "Next part"
    : remainingAfter === 0
      ? "Mark complete & finish session"
      : "Mark complete & next";

  return (
    <div className="stack session-screen">
      <button className="btn ghost" onClick={onLeave}>
        ← Back to Dating &amp; 1-on-1 (progress saved)
      </button>
      <p className="micro">
        Dating &amp; 1-on-1 · Session {plan.id} · {session.mode === "quick" ? "Quick Mode" : "Full session"}
      </p>
      <h1 className="screen-title">{block.title}</h1>

      <div className={"card active stack timer-card " + (blockDoneFlash ? "flash" : "")}>
        {blockDoneFlash ? (
          <div className="block-done" role="status">
            <span className="block-done-check" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="28" height="28">
                <path d="M5 12.5 l4.5 4.5 L19 7.5" />
              </svg>
            </span>
            <p className="card-title">
              Part {blockDoneFlash.part} of {blockDoneFlash.total} done
            </p>
          </div>
        ) : (
          <>
            <p className="timer">{formatClock(session.remainingSeconds)}</p>
            <p className="caption">
              Part {blockIndex + 1} of {blocks.length} ·{" "}
              {session.running ? "In progress" : "Paused. Your place is saved."}
            </p>
          </>
        )}
        <div
          className="decode-progress session-segments"
          role="progressbar"
          aria-label="Session progress"
          aria-valuemin={0}
          aria-valuemax={blocks.length}
          aria-valuenow={doneCount}
        >
          {blocks.map((item, index) => (
            <span
              key={item.id}
              className={(doneIds.has(item.id) ? "on " : "") + (index === blockIndex && !doneIds.has(item.id) ? "now" : "")}
            />
          ))}
        </div>
        <p className="caption segment-note">
          {doneCount} of {blocks.length} parts done
        </p>
        <div className="row">
          {session.running ? (
            <button className="btn" onClick={onPause} disabled={Boolean(blockDoneFlash)}>
              Pause
            </button>
          ) : (
            <button className="btn" onClick={onResume} disabled={Boolean(blockDoneFlash)}>
              Continue
            </button>
          )}
        </div>
      </div>

      {shouldShowDatingPacer(session.sessionId, block) ? (
        <BreathingPacer
          title={session.sessionId === 1 ? "Pre-date nerves reset" : "Pre-call calm pacer"}
          subtitle="4-4-6 slow rhythm · settle your voice before you speak"
          compact
        />
      ) : null}

      {hasScenarios ? (
        <>
          <div className="stack">
            {block.scenarios!.map((scenario) => (
              <ScenarioCard
                key={scenario.id}
                scenario={scenario}
                pickedId={pack.decodeAnswers[scenario.id] ?? null}
                onPick={(optionId) => {
                  setNudgeSkip(false);
                  onAnswerDecode(scenario.id, optionId);
                }}
              />
            ))}
          </div>
          {block.instructions.length > 0 ? (
            <details className="card tips-collapse">
              <summary className="card-title">Tips &amp; context</summary>
              <div className="stack" style={{ marginTop: 8 }}>
                {block.instructions.map((line) => (
                  <p key={line} className="caption">{line}</p>
                ))}
                <p className="caption">Success cue: {block.successCue}</p>
              </div>
            </details>
          ) : null}
        </>
      ) : (
        <>
          {block.instructions.length > 1 ? (
            <>
              <p>{block.instructions[0]}</p>
              <details className="card tips-collapse">
                <summary className="caption">More tips ({block.instructions.length - 1})</summary>
                <div className="stack" style={{ marginTop: 8 }}>
                  {block.instructions.slice(1).map((line) => (
                    <p key={line} className="caption">{line}</p>
                  ))}
                </div>
              </details>
            </>
          ) : (
            block.instructions.map((line) => <p key={line}>{line}</p>)
          )}

          {practiceExamples.length > 0 ? (
            <PracticeBeforeRecord
              examples={practiceExamples}
              checkins={practiceCheckins}
              onCheckin={onPracticeCheckin}
            />
          ) : null}

          <div className="card stack">
            <p className="micro">Your turn</p>
            <p className="card-title">{block.prompt}</p>
            <p className="caption">Success cue: {block.successCue}</p>
          </div>
        </>
      )}

      {block.videoChecklist && block.videoChecklist.length > 0 ? (
        <div className="card stack">
          <p className="micro accent">Video-chat setup check</p>
          <p className="caption">Tap each cue as you check it — great for a 30-second pre-call routine.</p>
          <div className="stack">
            {block.videoChecklist.map((item) => {
              const checked = Boolean(pack.videoChecklist[item.id]);
              return (
                <button
                  key={item.id}
                  className={"block-item video-check " + (checked ? "done" : "")}
                  aria-pressed={checked}
                  onClick={() => onToggleVideoCheck(item.id)}
                >
                  <div className="spread">
                    <span className="card-title">{item.label}</span>
                    <span className="caption">{checked ? "Checked ✓" : "Check"}</span>
                  </div>
                  <p className="caption">{item.tip}</p>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {block.lab === "voice" || block.lab === "camera" ? (
        <div className="stack">
          <button
            className="btn"
            aria-expanded={showLab}
            onClick={() => setShowLab((value) => !value)}
          >
            {showLab
              ? "Hide optional " + (block.lab === "voice" ? "Voice" : "Camera") + " Lab"
              : "Open optional " + (block.lab === "voice" ? "Voice" : "Camera") + " Lab"}
          </button>
          {showLab ? (
            block.lab === "voice" ? (
              <VoiceLab
                day={null}
                label={"Dating Session " + plan.id + ": " + block.title}
                onSaved={onTakeSaved}
              />
            ) : (
              <CameraLab
                day={null}
                label={"Dating Session " + plan.id + ": " + block.title}
                allowRetake
                prompt={block.prompt}
                onSaved={(take) => onTakeSaved(take)}
              />
            )
          ) : null}
          <p className="caption">
            {block.lab === "voice" ? "Microphone" : "Camera"} is completely optional — you can always practice aloud and mark complete.
          </p>
        </div>
      ) : null}

      <button
        className="btn ghost parts-toggle"
        aria-expanded={showParts}
        onClick={() => setShowParts((value) => !value)}
      >
        {showParts ? "Hide parts" : "See all parts"} · {doneCount} of {blocks.length} done
      </button>
      {showParts ? (
        <div className="block-list">
          {blocks.map((item, index) => (
            <button
              key={item.id}
              className={"block-item " + (doneIds.has(item.id) ? "done " : "") + (item.id === block.id ? "current" : "")}
              onClick={() => onSelectBlock(item)}
            >
              {index + 1}. {item.title}
              {doneIds.has(item.id) ? " · Complete" : ""}
            </button>
          ))}
        </div>
      ) : null}

      <div className="session-actions">
        {nudgeSkip && unansweredScenarios.length > 0 ? (
          <p className="nudge-banner" role="status">
            Pick an answer above first — or tap again to skip.
          </p>
        ) : null}
        <button className="btn primary" onClick={handlePrimaryComplete} disabled={Boolean(blockDoneFlash)}>
          {blockDoneFlash ? "Saved" : nudgeSkip && unansweredScenarios.length > 0 ? "Skip & continue anyway" : completeLabel}
        </button>
      </div>
    </div>
  );
}

function ScenarioCard({
  scenario,
  pickedId,
  onPick,
}: {
  scenario: PackDecodeScenario;
  pickedId: string | null;
  onPick: (optionId: string) => void;
}) {
  const picked = scenario.options.find((opt) => opt.id === pickedId) ?? null;
  const isSort = scenario.kind === "sort";

  return (
    <div id={`pack-scenario-${scenario.id}`} className="card stack pack-scenario">
      <p className="micro accent">{scenario.kicker}</p>
      <p className="caption">{scenario.scene}</p>
      <p className="card-title">{scenario.question}</p>
      <div className={isSort ? "row pack-sort-row" : "stack decode-options"} role="group" aria-label={scenario.question}>
        {scenario.options.map((option) => {
          const state = picked
            ? option.correct
              ? "right"
              : picked.id === option.id
                ? "wrong"
                : ""
            : "";
          return (
            <button
              key={option.id}
              className={"decode-option " + state + (isSort ? " grow pack-sort-btn" : "")}
              aria-pressed={pickedId === option.id}
              onClick={() => onPick(option.id)}
            >
              <span className="decode-option-text">{option.text}</span>
              {picked || !isSort ? <span className="decode-option-tag">{option.tag}</span> : null}
            </button>
          );
        })}
      </div>
      {picked ? (
        <div className="card active decode-feedback" role="status">
          <p className="micro">{picked.correct ? "Spot on" : "Close — here’s why"}</p>
          <p>{picked.why}</p>
          <p className="caption">{scenario.takeaway}</p>
        </div>
      ) : null}
    </div>
  );
}

export function DatingPackCompleteScreen({
  pack,
  moment,
  onDone,
}: {
  pack: DatingPackState;
  moment: PackSessionCompleteMoment;
  onDone: (note?: string) => void;
}) {
  const [winNote, setWinNote] = useState("");
  const sessionId = moment.sessionId;
  const next = sessionId < DATING_PACK_SESSIONS.length ? getPackSession(sessionId + 1) : null;
  const mode = pack.completedSessions[String(sessionId)]?.mode;

  return (
    <div className="stack day-complete" role="status" data-pack-complete="true">
      <div className="orbit-done" aria-hidden="true">
        <svg viewBox="0 0 120 120" width="64" height="64">
          <ellipse className="orbit-a" cx="60" cy="60" rx="44" ry="26" transform="rotate(-28 60 60)" />
          <ellipse className="orbit-b" cx="60" cy="60" rx="44" ry="26" transform="rotate(28 60 60)" />
          <circle className="orbit-full" cx="60" cy="60" r="40" />
          <path className="orbit-check" d="M44 61 l11 11 l22 -24" />
        </svg>
      </div>
      <p className="micro accent center">
        Dating &amp; 1-on-1 · Session {sessionId} complete{mode === "quick" ? " · Quick Mode" : ""}
      </p>
      <h1 className="screen-title center">Nice work showing up.</h1>
      <div className="card active stack">
        <p className="micro accent">One Win recap</p>
        <p className="card-title">{moment.win}</p>
        <label className="stack" style={{ gap: 4 }}>
          <span className="caption">Add a one-line note to save to Progress (optional)</span>
          <input
            type="text"
            className="win-note-input"
            maxLength={160}
            value={winNote}
            onChange={(event) => setWinNote(event.target.value)}
            placeholder="What felt a little easier in this session?"
            aria-label="One-line win note"
          />
        </label>
      </div>
      <div className="card stack">
        <p className="micro">{next ? "Up next in this pack" : "Pack complete"}</p>
        {next ? (
          <>
            <p className="card-title">
              Session {next.id}: {next.title}
            </p>
            <p className="caption">{next.subtitle}</p>
            <p className="caption">Unlocked and ready whenever you want it.</p>
          </>
        ) : (
          <p className="caption">
            You finished all 7 sessions of the Dating &amp; 1-on-1 Expansion. Replay any session anytime.
          </p>
        )}
      </div>
      <button className="btn primary" onClick={() => onDone(winNote)}>
        {winNote.trim() ? "Save win & continue" : "Back to Dating & 1-on-1"}
      </button>
    </div>
  );
}
