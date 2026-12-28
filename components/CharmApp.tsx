"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CameraLab } from "@/components/CameraLab";
import { DecodeCardView, DecodeCharisma } from "@/components/DecodeCharisma";
import { CoachPanel } from "@/components/CoachPanel";
import { VoiceLab } from "@/components/VoiceLab";
import { GCI_ITEMS, RATED_METRICS, blocksFor, getDay, CURRICULUM } from "@/lib/curriculum";
import { formatClock, localDateKey, uid } from "@/lib/dates";
import { clearTakes, getTake } from "@/lib/idb";
import {
  clearAllStorage,
  createSession,
  dayBlocksDone,
  defaultState,
  loadState,
  markShowUp,
  saveState,
} from "@/lib/storage";
import { streakHint, visibleStreak } from "@/lib/streak";
import { buildDecodeCard, defaultDecode } from "@/lib/decode";
import type { AppState, Block, DecodeFriction, DecodeGoal, DecodeState, Scorecard, SessionMode, TabId, TakeMeta, ThemePreference, VoiceMetrics } from "@/lib/types";

const TABS: { id: TabId; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "map", label: "14-Day Map" },
  { id: "lab", label: "Practice Lab" },
  { id: "progress", label: "Progress" },
];

export function CharmApp() {
  const [state, setState] = useState<AppState>(defaultState);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<TabId>("today");
  const [inSession, setInSession] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [labTab, setLabTab] = useState<"voice" | "camera" | "coach">("voice");
  const [mapDay, setMapDay] = useState<number | null>(null);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [note, setNote] = useState("");
  const [dayDoneNotice, setDayDoneNotice] = useState<number | null>(null);
  const [decodeOpen, setDecodeOpen] = useState(false);
  const [compareUrls, setCompareUrls] = useState<{ day1?: string; day14?: string }>({});
  const lastTick = useRef<number>(Date.now());
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    const loaded = recoverStalledSession(loadState());
    setState(loaded);
    // If the app was closed mid-session, reopen straight into that part (paused) instead of the Today list.
    const decode = loaded.decode ?? defaultDecode();
    const hasProgress =
      Object.keys(loaded.completedDays).length > 0 ||
      Object.values(loaded.completedBlockIdsByDay).some((ids) => ids.length > 0) ||
      loaded.takes.length > 0 ||
      loaded.currentDay > 1;
    if (decode.open) {
      // Reload while the warmup was showing: return to the same step.
      setDecodeOpen(true);
    } else if (decode.status === "not_started" && !loaded.session && !hasProgress) {
      // First-time learner: start with the Decode Charisma warmup, before the Day 1 baseline.
      setDecodeOpen(true);
      setState({ ...loaded, decode: { ...decode, open: true, status: "in_progress" } });
    }
    if (loaded.session) {
      setInSession(true);
      if (loaded.session.running) {
        setState({ ...loaded, session: { ...loaded.session, running: false } });
      }
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready && !state.session) setInSession(false);
  }, [ready, state.session]);

  useEffect(() => {
    if (!ready) return;
    saveState(state);
    applyTheme(state.theme);
  }, [ready, state]);

  useEffect(() => {
    const onHide = () => {
      setState((prev) => {
        if (!prev.session?.running) return prev;
        return { ...prev, session: { ...prev.session, running: false } };
      });
    };
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) onHide();
    });
    window.addEventListener("pagehide", onHide);
    return () => {
      window.removeEventListener("pagehide", onHide);
    };
  }, []);

  useEffect(() => {
    if (!state.session?.running) return;
    lastTick.current = Date.now();
    const id = window.setInterval(() => {
      const now = Date.now();
      const delta = Math.floor((now - lastTick.current) / 1000);
      if (delta < 1) return;
      lastTick.current += delta * 1000;
      setState((prev) => {
        if (!prev.session?.running) return prev;
        const remaining = Math.max(0, prev.session.remainingSeconds - delta);
        const elapsed = prev.session.elapsedSeconds + delta;
        if (remaining === 0) {
          // Time is up: mark this part done and move on, with the next part paused so it never runs unattended.
          return advanceAfterBlock({ ...prev, session: { ...prev.session, remainingSeconds: 0, elapsedSeconds: elapsed, running: false } }, false);
        }
        return { ...prev, session: { ...prev.session, remainingSeconds: remaining, elapsedSeconds: elapsed } };
      });
    }, 250);
    return () => window.clearInterval(id);
  }, [state.session?.running, state.session?.blockId]);

  useEffect(() => {
    let revoke: string[] = [];
    async function loadCompare() {
      const next: { day1?: string; day14?: string } = {};
      if (state.day1TakeId) {
        const take = await getTake(state.day1TakeId);
        if (take) {
          next.day1 = URL.createObjectURL(take.blob);
          revoke.push(next.day1);
        }
      }
      if (state.day14TakeId && state.day14Recorded) {
        const take = await getTake(state.day14TakeId);
        if (take) {
          next.day14 = URL.createObjectURL(take.blob);
          revoke.push(next.day14);
        }
      }
      setCompareUrls(next);
    }
    if (tab === "progress" || (inSession && state.session?.day === 14)) loadCompare();
    return () => revoke.forEach((url) => URL.revokeObjectURL(url));
  }, [tab, inSession, state.day1TakeId, state.day14TakeId, state.day14Recorded, state.session?.day]);

  const currentPlan = getDay(state.currentDay);
  const session = state.session;
  const sessionBlocks = session ? blocksFor(session.day, session.mode) : [];
  const activeBlock = sessionBlocks.find((block) => block.id === session?.blockId) ?? sessionBlocks[0];
  const streak = visibleStreak({
    streakCount: state.streakCount,
    lastShowUpDate: state.lastShowUpDate,
    showUpDates: state.showUpDates,
  });

  const remainingToday = useMemo(() => {
    const mode = state.preferredMode;
    const blocks = blocksFor(state.currentDay, mode);
    const done = new Set(dayBlocksDone(state, state.currentDay));
    return blocks.filter((block) => !done.has(block.id)).reduce((sum, block) => sum + block.minutes, 0);
  }, [state]);

  function update(patch: Partial<AppState> | ((prev: AppState) => AppState)) {
    setState((prev) => (typeof patch === "function" ? patch(prev) : { ...prev, ...patch }));
  }

  function startBlock(day: number, mode: SessionMode, block: Block, resume = false) {
    const existing = dayBlocksDone(state, day);
    setDayDoneNotice(null);
    scrollAppToTop();
    if (resume && state.session && state.session.day === day && state.session.blockId === block.id) {
      update({
        currentDay: day,
        session: { ...state.session, running: true },
      });
      setInSession(true);
      setTab("today");
      return;
    }
    update({
      currentDay: day,
      preferredMode: mode,
      session: createSession(day, mode, block.id, block.seconds, existing.filter((id) => blocksFor(day, mode).some((item) => item.id === id))),
    });
    setInSession(true);
    setTab("today");
  }

  function pauseSession() {
    if (!state.session) return;
    update({ session: { ...state.session, running: false } });
  }

  function resumeSession() {
    if (!state.session) return;
    scrollAppToTop();
    update({ session: { ...state.session, running: true } });
    setInSession(true);
  }

  function completeActiveBlock() {
    const prev = stateRef.current;
    if (!prev.session) return;
    const finishedDay = prev.session.day;
    const next = advanceAfterBlock(prev, true);
    setState(next);
    if (!next.session) {
      setDayDoneNotice(finishedDay);
      setInSession(false);
      setTab("today");
    }
    scrollAppToTop();
  }

  function completeBlock(prev: AppState): AppState {
    if (!prev.session) return prev;
    const completed = Array.from(new Set([...prev.session.completedBlockIds, prev.session.blockId]));
    const byDay = {
      ...prev.completedBlockIdsByDay,
      [String(prev.session.day)]: Array.from(
        new Set([...(prev.completedBlockIdsByDay[String(prev.session.day)] ?? []), prev.session.blockId]),
      ),
    };
    let next: AppState = {
      ...prev,
      completedBlockIdsByDay: byDay,
      session: { ...prev.session, completedBlockIds: completed, running: false, remainingSeconds: 0 },
    };
    next = markShowUp(next);
    const planBlocks = blocksFor(prev.session.day, prev.session.mode);
    const allDone = planBlocks.every((block) => completed.includes(block.id) || byDay[String(prev.session!.day)]?.includes(block.id));
    if (allDone) {
      next = finishDay(next, prev.session.day, prev.session.mode);
    }
    return next;
  }

  /**
   * Marks the active block complete and moves the session on to the next unfinished block.
   * If every block in the plan is done, the day is finished (session cleared).
   */
  function advanceAfterBlock(prev: AppState, startNext: boolean): AppState {
    if (!prev.session) return prev;
    const marked = completeBlock(prev);
    if (!marked.session) return marked; // day finished
    const session = marked.session;
    const planBlocks = blocksFor(session.day, session.mode);
    const done = new Set([
      ...session.completedBlockIds,
      ...(marked.completedBlockIdsByDay[String(session.day)] ?? []),
    ]);
    const currentIndex = planBlocks.findIndex((block) => block.id === session.blockId);
    const after = planBlocks.slice(currentIndex + 1).find((block) => !done.has(block.id));
    const nextBlock = after ?? planBlocks.find((block) => !done.has(block.id));
    if (!nextBlock) return finishDay(marked, session.day, session.mode);
    return {
      ...marked,
      currentDay: session.day,
      session: {
        ...session,
        blockId: nextBlock.id,
        remainingSeconds: nextBlock.seconds,
        elapsedSeconds: 0,
        running: startNext,
        promptRevealed: false,
      },
    };
  }

  function finishDay(prev: AppState, day: number, mode: SessionMode): AppState {
    const blocks = blocksFor(day, mode).map((block) => block.id);
    const completedDays = {
      ...prev.completedDays,
      [String(day)]: {
        mode,
        completedAt: new Date().toISOString(),
        blocks,
        quickComplete: mode === "quick",
      },
    };
    const quickModeCompletedDays =
      mode === "quick" && !prev.quickModeCompletedDays.includes(day)
        ? [...prev.quickModeCompletedDays, day]
        : prev.quickModeCompletedDays;
    const unlockedDay = Math.max(prev.unlockedDay, Math.min(14, day + 1));
    const currentDay = day < 14 ? day + 1 : 14;
    return {
      ...prev,
      completedDays,
      quickModeCompletedDays,
      unlockedDay,
      currentDay,
      session: null,
    };
  }

  function onTakeSaved(take: TakeMeta, metrics?: VoiceMetrics) {
    update((prev) => {
      const next: AppState = {
        ...prev,
        takes: [take, ...prev.takes.filter((item) => item.id !== take.id)],
        lastLabMetrics: metrics ?? prev.lastLabMetrics,
        lastTranscript: metrics?.transcript || prev.lastTranscript,
      };
      if (take.label === "Day 1 Baseline" || take.day === 1 && take.kind === "video" && !prev.day1TakeId) next.day1TakeId = take.id;
      if (take.label === "Day 7 Checkpoint") next.day7TakeId = take.id;
      if (take.label === "Day 14 Final") {
        next.day14TakeId = take.id;
        next.day14Recorded = true;
      }
      if (take.day === 1 && take.kind === "video") next.day1TakeId = take.id;
      if (take.day === 7 && take.kind === "video") next.day7TakeId = take.id;
      if (take.day === 14 && take.kind === "video") {
        next.day14TakeId = take.id;
        next.day14Recorded = true;
      }
      return next;
    });
  }

  function saveScorecard(day: number, kind: Scorecard["kind"]) {
    const card: Scorecard = {
      id: uid("score"),
      day,
      createdAt: new Date().toISOString(),
      scores,
      note,
      kind,
    };
    update({ scorecards: [card, ...state.scorecards] });
    setNote("");
  }

  function changeDecode(patch: Partial<DecodeState>) {
    update((prev) => ({ ...prev, decode: { ...(prev.decode ?? defaultDecode()), ...patch } }));
  }

  function openDecode(replay = false) {
    if (state.session?.running) pauseSession();
    const decode = state.decode ?? defaultDecode();
    const fresh = replay || decode.status === "completed";
    changeDecode({
      open: true,
      step: fresh ? 1 : decode.step,
      answers: fresh ? {} : decode.answers,
      friction: fresh ? null : decode.friction,
      goal: fresh ? null : decode.goal,
      status: decode.status === "completed" ? "completed" : "in_progress",
    });
    setDecodeOpen(true);
    setTab("today");
    setInSession(false);
    scrollAppToTop();
  }

  function pauseDecode() {
    const decode = state.decode ?? defaultDecode();
    changeDecode({ open: false, status: decode.status === "completed" ? "completed" : "paused" });
    setDecodeOpen(false);
    setTab("today");
    scrollAppToTop();
  }

  function skipDecode() {
    const decode = state.decode ?? defaultDecode();
    changeDecode({ open: false, status: decode.status === "completed" ? "completed" : "skipped" });
    setDecodeOpen(false);
    setTab("today");
    setInSession(false);
    scrollAppToTop();
  }

  function finishDecode(friction: DecodeFriction, goal: DecodeGoal) {
    changeDecode({
      friction,
      goal,
      card: buildDecodeCard(friction, goal),
      status: "completed",
      step: 7,
      open: true,
      completedAt: new Date().toISOString(),
    });
  }

  function startBaselineFromDecode() {
    const decode = state.decode ?? defaultDecode();
    changeDecode({ open: false, status: decode.status === "completed" ? "completed" : decode.status === "skipped" ? "skipped" : "paused" });
    setDecodeOpen(false);
    const day1Done = Boolean(state.completedDays["1"]);
    if (state.session) {
      resumeSession();
      return;
    }
    if (day1Done || state.currentDay > 1) {
      setTab("today");
      scrollAppToTop();
      return;
    }
    const mode = state.preferredMode;
    const blocks = blocksFor(1, mode);
    const done = new Set(dayBlocksDone(state, 1));
    const next = blocks.find((block) => !done.has(block.id)) ?? blocks[0];
    if (next) startBlock(1, mode, next);
  }

  const decodeState = state.decode ?? defaultDecode();
  const day1BaselineDone = Boolean(state.completedDays["1"]);

  if (!ready) {
    return (
      <div className="app-shell splash-shell">
        <div className="splash">
          <img src="/icons/icon-192.png" alt="" width={96} height={96} />
          <p className="wordmark">
            Charm<span>Lab</span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <div className="app-column">
        <header className="app-header">
          <div className="brand-lockup">
            <img src="/icons/icon-192.png" alt="" width={36} height={36} />
            <div className="wordmark">
              Charm<span>Lab</span>
            </div>
          </div>
          <button className="icon-btn" aria-label="Settings" onClick={() => setSettingsOpen(true)}>
            •••
          </button>
        </header>
        <main className="app-main">
          {tab === "today" && decodeOpen ? (
            <DecodeCharisma
              decode={decodeState}
              onChange={changeDecode}
              onPause={pauseDecode}
              onSkip={skipDecode}
              onFinish={finishDecode}
              onStartBaseline={startBaselineFromDecode}
              baselineDone={day1BaselineDone || state.currentDay > 1}
            />
          ) : null}
          {tab === "today" && !inSession && !decodeOpen ? (
            <TodayScreen
              dayDoneNotice={dayDoneNotice}
              state={state}
              planTitle={currentPlan.title}
              planTheme={currentPlan.subtitle}
              streak={streak}
              remainingToday={remainingToday}
              onMode={(mode) => update({ preferredMode: mode })}
              onStart={(block) => startBlock(state.currentDay, state.preferredMode, block)}
              onResume={resumeSession}
              onOpenDecode={() => openDecode(false)}
              onReplayDecode={() => openDecode(true)}
              onCheckLive={() =>
                update({
                  liveMicroRepDone: { ...state.liveMicroRepDone, [String(state.currentDay)]: true },
                })
              }
            />
          ) : null}
          {tab === "today" && inSession && !decodeOpen && session && activeBlock ? (
            <SessionScreen
              state={state}
              block={activeBlock}
              blocks={sessionBlocks}
              onPause={pauseSession}
              onResume={resumeSession}
              onComplete={completeActiveBlock}
              onSelect={(block) => startBlock(session.day, session.mode, block, state.session?.blockId === block.id)}
              onLeave={() => {
                pauseSession();
                setInSession(false);
              }}
              onReveal={() => session && update({ session: { ...session, promptRevealed: true } })}
              onTakeSaved={onTakeSaved}
              scores={scores}
              setScores={setScores}
              note={note}
              setNote={setNote}
              onSaveScore={() => saveScorecard(session.day, session.day === 1 || session.day === 7 || session.day === 14 ? "checkpoint" : "daily")}
              compareUrls={compareUrls}
            />
          ) : null}
          {tab === "map" ? (
            <MapScreen
              state={state}
              selected={mapDay}
              onSelect={setMapDay}
              onStartDay={(day) => {
                const plan = getDay(day);
                const mode = state.preferredMode;
                const blocks = blocksFor(day, mode);
                const done = new Set(dayBlocksDone(state, day));
                const next = blocks.find((block) => !done.has(block.id)) ?? blocks[0];
                if (next) startBlock(day, mode, next);
              }}
            />
          ) : null}
          {tab === "lab" ? (
            <LabScreen
              labTab={labTab}
              setLabTab={setLabTab}
              day={state.currentDay}
              transcript={state.lastTranscript}
              metrics={state.lastLabMetrics}
              onTakeSaved={onTakeSaved}
              onTranscript={(value) => update({ lastTranscript: value })}
            />
          ) : null}
          {tab === "progress" ? (
            <ProgressScreen state={state} streak={streak} compareUrls={compareUrls} onOpenDecode={() => openDecode(decodeState.status === "completed")} />
          ) : null}
        </main>
        <nav className="bottom-nav" aria-label="Primary">
          {TABS.map((item) => (
            <button
              key={item.id}
              className="nav-btn"
              aria-current={tab === item.id ? "page" : undefined}
              onClick={() => {
                if (state.session?.running) pauseSession();
                setTab(item.id);
                if (item.id === "today") setInSession(false);
                if (item.id !== "today") setInSession(false);
                if (item.id !== "today" && decodeOpen) {
                  setDecodeOpen(false);
                  changeDecode({ open: false });
                }
              }}
            >
              <span>{item.label === "14-Day Map" ? "Map" : item.label === "Practice Lab" ? "Lab" : item.label}</span>
            </button>
          ))}
        </nav>
      </div>
      {settingsOpen ? (
        <div className="sheet" onClick={() => setSettingsOpen(false)}>
          <div className="sheet-card stack" onClick={(event) => event.stopPropagation()}>
            <p className="section-title">Settings</p>
            <p className="caption">Appearance</p>
            <div className="toggle">
              {(["dark", "light", "system"] as ThemePreference[]).map((theme) => (
                <button key={theme} aria-pressed={state.theme === theme} onClick={() => update({ theme })}>
                  {theme}
                </button>
              ))}
            </div>
            <p className="privacy">100% Private — Stays on Your Device</p>
            <p className="caption">Recordings stay in this browser. Nothing is uploaded.</p>
            <button
              className="btn danger"
              onClick={async () => {
                clearAllStorage();
                await clearTakes();
                setState(defaultState());
                setInSession(false);
                setSettingsOpen(false);
              }}
            >
              Delete local data
            </button>
            <button className="btn" onClick={() => setSettingsOpen(false)}>
              Close
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function applyTheme(theme: ThemePreference) {
  const root = document.documentElement;
  if (theme === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", theme);
}

function TodayScreen({
  dayDoneNotice,
  state,
  planTitle,
  planTheme,
  streak,
  remainingToday,
  onMode,
  onStart,
  onResume,
  onCheckLive,
  onOpenDecode,
  onReplayDecode,
}: {
  dayDoneNotice: number | null;
  state: AppState;
  planTitle: string;
  planTheme: string;
  streak: number;
  remainingToday: number;
  onMode: (mode: SessionMode) => void;
  onStart: (block: Block) => void;
  onResume: () => void;
  onCheckLive: () => void;
  onOpenDecode: () => void;
  onReplayDecode: () => void;
}) {
  const plan = getDay(state.currentDay);
  const blocks = blocksFor(state.currentDay, state.preferredMode);
  const done = new Set(dayBlocksDone(state, state.currentDay));
  const session = state.session;
  return (
    <div className="stack">
      {dayDoneNotice ? (
        <div className="card active stack" role="status">
          <p className="card-title">Day {dayDoneNotice} complete. Nice work.</p>
          <p className="caption">
            {dayDoneNotice < 14
              ? "Day " + (dayDoneNotice + 1) + " is unlocked and ready whenever you are."
              : "You finished the 14-day sprint. Your Day 1 vs Day 14 comparison is on the Progress tab."}
          </p>
        </div>
      ) : null}
      <DecodeTodayCard decode={state.decode ?? defaultDecode()} onOpen={onOpenDecode} onReplay={onReplayDecode} />
      <p className="micro">Day {plan.day} · Phase {plan.phase}</p>
      <h1 className="screen-title">{planTitle}</h1>
      <p className="muted">{planTheme}</p>
      <p className="caption">Today: about {state.preferredMode === "quick" ? 5 : 16} minutes, in {blocks.length} short parts.</p>
      <div className="card spread">
        <div>
          <p className="micro">Never miss twice</p>
          <p className="card-title">{streak} day{streak === 1 ? "" : "s"} showing up</p>
          <p className="caption">{streakHint({ streakCount: state.streakCount, lastShowUpDate: state.lastShowUpDate, showUpDates: state.showUpDates })}</p>
        </div>
      </div>
      {session ? (
        <div className="card active stack">
          <p className="card-title">
            {session.running ? "Session in progress" : "Paused. Your place is saved."}
          </p>
          <p className="caption">
            Pick up where you left off: Day {session.day}, part {blocksFor(session.day, session.mode).findIndex((block) => block.id === session.blockId) + 1} of {blocksFor(session.day, session.mode).length}.
          </p>
          <p className="caption">Still here when you’re ready. About {remainingToday} minutes left today.</p>
          <button className="btn primary" onClick={onResume}>
            Continue
          </button>
        </div>
      ) : null}
      <div>
        <p className="caption">Short on time? Do the 5-minute version.</p>
        <div className="toggle" role="group" aria-label="Session length">
          <button aria-pressed={state.preferredMode === "full"} onClick={() => onMode("full")}>
            16 min
          </button>
          <button aria-pressed={state.preferredMode === "quick"} onClick={() => onMode("quick")}>
            5 min Quick Mode
          </button>
        </div>
      </div>
      <div className="block-list">
        {blocks.map((block, index) => (
          <button
            key={block.id}
            className={`block-item ${done.has(block.id) ? "done" : ""} ${session?.blockId === block.id ? "current" : ""}`}
            onClick={() => onStart(block)}
          >
            <div className="spread">
              <span className="card-title">
                {index + 1}. {block.title}
              </span>
              <span className="caption">{block.minutes}m</span>
            </div>
            <p className="caption">{done.has(block.id) ? "Complete" : block.kind === "world" ? "Later today" : "Ready"}</p>
          </button>
        ))}
      </div>
      <div className="card stack">
        <p className="micro">Live micro-rep</p>
        <p>{plan.liveMicroRep}</p>
        <button className="btn" onClick={onCheckLive}>
          {state.liveMicroRepDone[String(plan.day)] ? "Checked off" : "Mark tried later today"}
        </button>
      </div>
    </div>
  );
}

function DecodeTodayCard({
  decode,
  onOpen,
  onReplay,
}: {
  decode: DecodeState;
  onOpen: () => void;
  onReplay: () => void;
}) {
  if (decode.status === "completed" && decode.card) {
    return (
      <div className="stack decode-today">
        <DecodeCardView decode={decode} compact />
        <button className="btn" onClick={onReplay}>
          Replay Decode Charisma · 3 min
        </button>
      </div>
    );
  }
  const started = decode.status === "paused" || decode.status === "in_progress";
  return (
    <div className="card spread decode-entry">
      <div>
        <p className="micro">Decode Charisma · 3 min</p>
        <p className="card-title">{started ? `Paused at step ${Math.min(decode.step, 6)} of 6` : "Warmth × Presence, decoded"}</p>
        <p className="caption">
          {decode.status === "skipped"
            ? "Skipped for now. Try the quick tap-to-decode warmup anytime."
            : "Tap through real 1-on-1 moments and spot the charisma signals."}
        </p>
      </div>
      <button className="btn primary" onClick={onOpen}>
        {started ? "Resume" : "Start"}
      </button>
    </div>
  );
}

function SessionScreen({
  state,
  block,
  blocks,
  onPause,
  onResume,
  onComplete,
  onSelect,
  onLeave,
  onReveal,
  onTakeSaved,
  scores,
  setScores,
  note,
  setNote,
  onSaveScore,
  compareUrls,
}: {
  state: AppState;
  block: Block;
  blocks: Block[];
  onPause: () => void;
  onResume: () => void;
  onComplete: () => void;
  onSelect: (block: Block) => void;
  onLeave: () => void;
  onReveal: () => void;
  onTakeSaved: (take: TakeMeta, metrics?: VoiceMetrics) => void;
  scores: Record<string, number>;
  setScores: (scores: Record<string, number>) => void;
  note: string;
  setNote: (note: string) => void;
  onSaveScore: () => void;
  compareUrls: { day1?: string; day14?: string };
}) {
  const session = state.session!;
  const hidePrompt = block.promptReveal === "on_start" && !session.promptRevealed;
  const isRecordingBlock = Boolean(block.recording || block.kind === "lab");
  const blockIndex = blocks.findIndex((item) => item.id === block.id);
  const blockDone = session.completedBlockIds.includes(block.id);
  const instructions = block.instructions.filter(
    // The curriculum repeats the hidden prompt inside the instructions; keep it hidden until Start.
    (line) => !(hidePrompt && /^prompt \(shown at start\)/i.test(line.trim())),
  );
  const day14LockedReview = session.day === 14 && block.mode === "review" && !state.day14Recorded;
  const canCompare = session.day === 14 && state.day14Recorded;
  return (
    <div className="stack">
      <button className="btn ghost" onClick={onLeave}>
        ← Back to Today (progress saved)
      </button>
      <p className="micro">
        Day {session.day} · {session.mode === "quick" ? "Quick Mode" : "Full session"}
      </p>
      <h1 className="screen-title">{block.title}</h1>
      <div className="card active stack">
        <p className="timer">{formatClock(session.remainingSeconds)}</p>
        <p className="caption">
          Part {blockIndex + 1} of {blocks.length} · {session.running ? "In progress" : "Paused. Your place is saved."}
        </p>
        <div className="row">
          {session.running ? (
            <button className="btn" onClick={onPause}>
              Pause
            </button>
          ) : (
            <button className="btn primary" onClick={onResume}>
              Continue
            </button>
          )}
          <button className="btn" onClick={onComplete}>
            {blockDone ? "Next part" : "Mark complete"}
          </button>
        </div>
        {hidePrompt ? (
          <button className="btn primary" onClick={onReveal}>
            Start — show my prompt
          </button>
        ) : null}
      </div>
      {hidePrompt ? (
        <div className="card active stack">
          <p className="card-title">Ready for your unrehearsed take?</p>
          <p className="muted">The speaking prompt appears when you tap Start. No camera needed — you can do it audio-only or just talk.</p>
          <button className="btn primary" onClick={onReveal}>
            Start
          </button>
        </div>
      ) : block.promptReveal === "on_start" || isRecordingBlock ? (
        <div className="card active stack" role="status">
          <p className="micro">Your prompt</p>
          <p className="card-title">{block.prompt}</p>
          {block.promptReveal === "on_start" ? (
            <p className="caption">Start talking within about 5 seconds. About 60 seconds is plenty.</p>
          ) : null}
        </div>
      ) : null}
      {instructions.map((line) => (
        <p key={line}>{line}</p>
      ))}
      {!hidePrompt && !(block.promptReveal === "on_start" || isRecordingBlock) ? (
        <div className="card">
          <p className="micro">Prompt</p>
          <p>{block.prompt}</p>
        </div>
      ) : null}
      {block.recording || block.kind === "lab" ? (
        block.mode === "lab" && /voice|follow|melody|delivery/i.test(block.title) ? (
          <VoiceLab day={session.day} label={block.recordingLabel ?? block.title} onSaved={onTakeSaved} />
        ) : (
          <CameraLab
            day={session.day}
            label={block.recordingLabel ?? (session.day === 1 ? "Day 1 Baseline" : session.day === 14 ? "Day 14 Final" : block.title)}
            allowRetake={block.allowRetake !== false}
            prompt={hidePrompt ? undefined : block.prompt}
            promptHidden={hidePrompt}
            onRevealPrompt={onReveal}
            onSaved={(take) => onTakeSaved(take)}
          />
        )
      ) : null}
      {block.mode === "review" ? (
        <div className="stack">
          {day14LockedReview ? (
            <div className="card">
              <p>Record the Day 14 take before watching Day 1 or reviewing notes.</p>
            </div>
          ) : (
            <>
              {canCompare ? (
                <div className="compare">
                  <div>
                    <p className="caption">Day 1</p>
                    {compareUrls.day1 ? <video src={compareUrls.day1} controls playsInline /> : <p className="caption">No Day 1 video yet.</p>}
                  </div>
                  <div>
                    <p className="caption">Day 14</p>
                    {compareUrls.day14 ? <video src={compareUrls.day14} controls playsInline /> : <p className="caption">No Day 14 video yet.</p>}
                  </div>
                </div>
              ) : null}
              <ScoreFields scores={scores} setScores={setScores} includeGci={session.day === 1 || session.day === 7 || session.day === 14} />
              <textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="One sentence on what you noticed." />
              <button className="btn primary" onClick={onSaveScore}>
                Save scorecard
              </button>
            </>
          )}
        </div>
      ) : null}
      <div className="block-list">
        {blocks.map((item, index) => (
          <button key={item.id} className={`block-item ${session.completedBlockIds.includes(item.id) ? "done" : ""} ${item.id === block.id ? "current" : ""}`} onClick={() => onSelect(item)}>
            {index + 1}. {item.title}
          </button>
        ))}
      </div>
      <div className="card stack">
        <button className="btn primary" onClick={onComplete}>
          {blockIndex === blocks.length - 1 ? "Mark complete & finish day" : "Mark complete & go to next part"}
        </button>
        <p className="caption">Recording is optional. You can always mark this part complete or skip ahead.</p>
      </div>
    </div>
  );
}

function scrollAppToTop() {
  if (typeof window === "undefined") return;
  window.scrollTo({ top: 0 });
  document.querySelector("main")?.scrollTo({ top: 0 });
}

/** A session saved by the old build could sit on a block that was already marked complete (timer at 0:00). Move it on. */
function recoverStalledSession(state: AppState): AppState {
  const session = state.session;
  if (!session) return state;
  const done = new Set([
    ...(session.completedBlockIds ?? []),
    ...(state.completedBlockIdsByDay[String(session.day)] ?? []),
  ]);
  let planBlocks: Block[];
  try {
    planBlocks = blocksFor(session.day, session.mode);
  } catch {
    return { ...state, session: null };
  }
  if (!planBlocks.some((block) => block.id === session.blockId)) {
    const fallback = planBlocks.find((block) => !done.has(block.id)) ?? planBlocks[0];
    if (!fallback) return { ...state, session: null };
    return { ...state, session: { ...session, blockId: fallback.id, remainingSeconds: fallback.seconds, running: false } };
  }
  if (!done.has(session.blockId) || session.remainingSeconds > 0) return state;
  const nextBlock = planBlocks.find((block) => !done.has(block.id));
  if (!nextBlock) return { ...state, session: null };
  return {
    ...state,
    currentDay: session.day,
    session: {
      ...session,
      blockId: nextBlock.id,
      remainingSeconds: nextBlock.seconds,
      elapsedSeconds: 0,
      running: false,
      promptRevealed: false,
    },
  };
}

function ScoreFields({
  scores,
  setScores,
  includeGci,
}: {
  scores: Record<string, number>;
  setScores: (scores: Record<string, number>) => void;
  includeGci: boolean;
}) {
  const fields = [
    ...RATED_METRICS.map((metric) => ({ id: metric.id, label: metric.label })),
    ...(includeGci ? GCI_ITEMS.map((item) => ({ id: item.id, label: item.label })) : []),
  ];
  return (
    <div className="stack">
      {fields.map((field) => (
        <div key={field.id} className="card">
          <p className="caption">{field.label}</p>
          <div className="score-row">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                aria-pressed={scores[field.id] === value}
                onClick={() => setScores({ ...scores, [field.id]: value })}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function MapScreen({
  state,
  selected,
  onSelect,
  onStartDay,
}: {
  state: AppState;
  selected: number | null;
  onSelect: (day: number | null) => void;
  onStartDay: (day: number) => void;
}) {
  return (
    <div className="stack">
      <h1 className="screen-title">14-Day Map</h1>
      <p className="muted">
        {state.lastShowUpDate
          ? "Missed a day? The next session simply continues. No catching up required."
          : "Fourteen short days. Start with Day 1 whenever you are ready."}
      </p>
      {CURRICULUM.map((day) => {
        const locked = day.day > state.unlockedDay;
        const complete = Boolean(state.completedDays[String(day.day)]);
        const isSelected = selected === day.day;
        return (
          <div key={day.day} className="stack">
            <button
              className={`map-day ${locked ? "locked" : ""} ${day.day === state.currentDay ? "current" : ""}`}
              onClick={() => onSelect(day.day)}
            >
              <div className="spread">
                <span className="card-title">
                  Day {day.day}: {day.title}
                </span>
                <span className="caption">{locked ? "Locked" : complete ? "Complete" : "Open"}</span>
              </div>
              <p className="caption">{day.subtitle}</p>
            </button>
            {isSelected ? (
              <div className="card stack">
                {locked ? (
                  <p>Complete Day {day.day - 1} to unlock.</p>
                ) : (
                  <button className="btn primary" onClick={() => onStartDay(day.day)}>
                    Open Day {day.day}
                  </button>
                )}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function LabScreen({
  labTab,
  setLabTab,
  day,
  transcript,
  metrics,
  onTakeSaved,
  onTranscript,
}: {
  labTab: "voice" | "camera" | "coach";
  setLabTab: (tab: "voice" | "camera" | "coach") => void;
  day: number;
  transcript: string;
  metrics: VoiceMetrics | null;
  onTakeSaved: (take: TakeMeta, metrics?: VoiceMetrics) => void;
  onTranscript: (value: string) => void;
}) {
  return (
    <div className="stack">
      <h1 className="screen-title">Practice Lab</h1>
      <div className="lab-tabs">
        <button aria-pressed={labTab === "voice"} onClick={() => setLabTab("voice")}>
          Voice
        </button>
        <button aria-pressed={labTab === "camera"} onClick={() => setLabTab("camera")}>
          Camera
        </button>
        <button aria-pressed={labTab === "coach"} onClick={() => setLabTab("coach")}>
          Coach
        </button>
      </div>
      {labTab === "voice" ? <VoiceLab day={day} onSaved={onTakeSaved} /> : null}
      {labTab === "camera" ? <CameraLab day={day} onSaved={(take) => onTakeSaved(take)} /> : null}
      {labTab === "coach" ? (
        <CoachPanel transcript={transcript} durationSec={metrics?.durationSec ?? 0} metrics={metrics} onTranscript={onTranscript} />
      ) : null}
    </div>
  );
}

function ProgressScreen({
  state,
  streak,
  compareUrls,
  onOpenDecode,
}: {
  state: AppState;
  streak: number;
  compareUrls: { day1?: string; day14?: string };
  onOpenDecode: () => void;
}) {
  const decode = state.decode ?? defaultDecode();
  const completed = Object.keys(state.completedDays).length;
  const blocks = Object.values(state.completedBlockIdsByDay).reduce((sum, ids) => sum + ids.length, 0);
  return (
    <div className="stack">
      <h1 className="screen-title">Progress</h1>
      {decode.card ? (
        <DecodeCardView decode={decode} compact />
      ) : (
        <div className="card stack">
          <p className="micro">Decode Charisma</p>
          <p className="caption">Your Personal Charisma Decode Card appears here after the 3-minute warmup.</p>
        </div>
      )}
      <button className="btn" onClick={onOpenDecode}>
        {decode.card ? "Replay Decode Charisma" : decode.status === "paused" || decode.status === "in_progress" ? "Resume Decode Charisma" : "Start Decode Charisma · 3 min"}
      </button>
      <div className="card">
        <p className="micro">Never miss twice</p>
        <p className="card-title">{streak} day streak</p>
        <p className="caption">{streakHint({ streakCount: state.streakCount, lastShowUpDate: state.lastShowUpDate, showUpDates: state.showUpDates })}</p>
      </div>
      <div className="card">
        <p>Days complete: {completed} / 14</p>
        <p>Blocks complete: {blocks}</p>
        <p>Quick Mode days: {state.quickModeCompletedDays.length}</p>
        <p className="caption">Last practice: {state.lastShowUpDate ?? "Not yet"}</p>
      </div>
      <div className="card stack">
        <p className="card-title">Day 1 vs Day 14</p>
        {!state.day1TakeId && !state.day14TakeId ? <p className="caption">Your first recording will show up here.</p> : null}
        {state.day14Recorded || state.currentDay < 14 ? (
          <div className="compare">
            <div>
              <p className="caption">Day 1</p>
              {compareUrls.day1 ? <video src={compareUrls.day1} controls playsInline /> : <p className="caption">No Day 1 video yet.</p>}
            </div>
            <div>
              <p className="caption">Day 14</p>
              {state.day14Recorded && compareUrls.day14 ? (
                <video src={compareUrls.day14} controls playsInline />
              ) : (
                <p className="caption">Day 14 stays hidden until the unrehearsed take is saved.</p>
              )}
            </div>
          </div>
        ) : (
          <p className="caption">Record Day 14 before reviewing Day 1.</p>
        )}
      </div>
      <div className="stack">
        <p className="section-title">Scorecards</p>
        {state.scorecards.length === 0 ? <p className="caption">No scores yet.</p> : null}
        {state.scorecards.map((card) => (
          <div key={card.id} className="card">
            <p className="card-title">
              Day {card.day} · {card.kind}
            </p>
            <p className="caption">{new Date(card.createdAt).toLocaleString()}</p>
            {card.note ? <p>{card.note}</p> : null}
          </div>
        ))}
      </div>
    </div>
  );
}
