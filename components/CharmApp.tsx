"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BaselineRecorder } from "@/components/BaselineRecorder";
import { CameraLab } from "@/components/CameraLab";
import { FirstOpenIntro } from "@/components/FirstOpenIntro";
import { PracticeBeforeRecord } from "@/components/PracticeBeforeRecord";
import { practiceForDay } from "@/lib/practice-examples";
import { CreditsModal } from "@/components/CreditsModal";
import { DatingPackCompleteScreen, DatingPackHub, DatingPackMapSection, DatingPackSessionScreen, DatingPackTodayCard } from "@/components/DatingPack";
import { DecodeCardView, DecodeCharisma } from "@/components/DecodeCharisma";
import { DailyDecodeTodayCard, DecodeHubScreen, DecodeRunScreen } from "@/components/DecodeHub";
import { CoachPanel } from "@/components/CoachPanel";
import { VoiceLab } from "@/components/VoiceLab";
import { BreathingPacer, shouldShowSprintPacer } from "@/components/BreathingPacer";
import { GrowthArc } from "@/components/GrowthArc";
import { MilestoneShareModal } from "@/components/MilestoneShareModal";
import {
  GCI_ITEMS,
  LEVEL2_CURRICULUM,
  LEVEL2_PHASES,
  RATED_METRICS,
  SPRINT_CURRICULUM,
  SPRINT_DAYS,
  TOTAL_DAYS,
  blocksFor,
  getDay,
  isLevel2Unlocked,
} from "@/lib/curriculum";
import { buildMilestoneSummary, earnedMilestones, isMilestoneDay, type MilestoneDay } from "@/lib/milestones";
import { formatClock, localDateKey, uid } from "@/lib/dates";
import { clearTakes, getTake } from "@/lib/idb";
import {
  clearAllStorage,
  createSession,
  dayBlocksDone,
  defaultPreferences,
  defaultState,
  loadState,
  markShowUp,
  saveState,
} from "@/lib/storage";
import { streakHint, visibleStreak } from "@/lib/streak";
import { buildDecodeCard, defaultDecode } from "@/lib/decode";
import {
  createDeckRun,
  getDecodeDeck,
  defaultDecodeLibrary,
  ensureDailyDecode,
  evaluateScenarioAnswer,
  getDecodePersonalization,
  getDecodeScenario,
  overallDecodeStats,
  recordScenarioAttempt,
  refreshDailyIfUnstarted,
} from "@/lib/decode-library";
import { createPackSession, defaultDatingPack, packBlocksDone, packBlocksFor, packWin , getPackSession } from "@/lib/dating-pack";
import { haptic, hapticComplete, hapticDayDone, hapticsSupported, setFeedbackPreferences } from "@/lib/feedback";
import { specificWin, winMetricChips } from "@/lib/wins";
import { daysBetween } from "@/lib/dates";
import type { AppState, BaselineTakeMetrics, Block, DatingPackState, DayCompleteMoment, MotionPreference, OneWinEntry, DecodeFriction, DecodeGoal, DecodeLibraryState, DecodeState, PackBlock, PackSessionCompleteMoment, PracticeCheckin, Scorecard, SessionMode, TabId, TakeMeta, ThemePreference, UserPreferences, VoiceMetrics } from "@/lib/types";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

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
  const [labTab, setLabTab] = useState<"voice" | "camera" | "pacer" | "coach">("voice");
  const [mapDay, setMapDay] = useState<number | null>(null);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [note, setNote] = useState("");
  const [blockDoneFlash, setBlockDoneFlash] = useState<{ part: number; total: number } | null>(null);
  const flashTimer = useRef<number | null>(null);
  const pendingAdvance = useRef<{ startNext: boolean } | null>(null);
  const [decodeOpen, setDecodeOpen] = useState(false);
  const [creditsOpen, setCreditsOpen] = useState(false);
  const [packInSession, setPackInSession] = useState(false);
  const [packBlockDoneFlash, setPackBlockDoneFlash] = useState<{ part: number; total: number } | null>(null);
  const packFlashTimer = useRef<number | null>(null);
  const packPendingAdvance = useRef<{ startNext: boolean } | null>(null);
  const packLastTick = useRef<number>(Date.now());
  const [introOpen, setIntroOpen] = useState(false);
  const [deferredBaselineOpen, setDeferredBaselineOpen] = useState(false);
  const [deferredBaselineRevealed, setDeferredBaselineRevealed] = useState(false);
  const [compareUrls, setCompareUrls] = useState<{ day1?: string; day1Kind?: "audio" | "video"; day14?: string; day30?: string }>({});
  const [shareMilestoneDay, setShareMilestoneDay] = useState<MilestoneDay | null>(null);
  const [deferredInstall, setDeferredInstall] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIosInstall, setIsIosInstall] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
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
    const pack = loaded.datingPack ?? defaultDatingPack();
    const decodeLib = loaded.decodeLibrary ?? defaultDecodeLibrary();
    const packActive = pack.open && Boolean(pack.activeSession);
    if (packActive) {
      setPackInSession(true);
      if (pack.activeSession?.running) {
        setState({ ...loaded, datingPack: { ...pack, activeSession: { ...pack.activeSession, running: false } } });
      }
    } else if (decodeLib.open) {
      // Reload while Decode Hub or a Decode deck/daily run was open: stay there.
      setTab("today");
    } else if (decode.open) {
      // Reload while the warmup was showing: return to the same step.
      setDecodeOpen(true);
    } else if (!loaded.introSeen && decode.status === "not_started" && !loaded.session && !pack.open && !hasProgress) {
      // First-time learner: show the 3-screen skippable intro first, leading into Decode warmup.
      setIntroOpen(true);
    }
    if (loaded.session && !pack.open && !decodeLib.open) {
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
    const prefs = state.preferences ?? defaultPreferences();
    setFeedbackPreferences(prefs);
    applyMotion(prefs.motion);
  }, [ready, state]);

  // D5: Capture beforeinstallprompt and detect iOS Safari / standalone mode.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const standalone =
      window.matchMedia?.("(display-mode: standalone)").matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
    setIsStandalone(standalone);
    const ua = window.navigator.userAgent || "";
    const ios = /iPad|iPhone|iPod/.test(ua) && !("MSStream" in window);
    setIsIosInstall(ios && !standalone);

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredInstall(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setDeferredInstall(null);
      setIsStandalone(true);
      setState((prev) => ({ ...prev, installPromptDismissed: true }));
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  useEffect(() => {
    const onHide = () => {
      setState((prev) => {
        let next = prev;
        if (prev.session?.running) {
          next = { ...next, session: { ...prev.session, running: false } };
        }
        if (prev.datingPack?.activeSession?.running) {
          next = {
            ...next,
            datingPack: {
              ...prev.datingPack,
              activeSession: { ...prev.datingPack.activeSession, running: false },
            },
          };
        }
        return next;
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
          window.setTimeout(() => beginBlockComplete(false), 0);
          return { ...prev, session: { ...prev.session, remainingSeconds: 0, elapsedSeconds: elapsed, running: false } };
        }
        return { ...prev, session: { ...prev.session, remainingSeconds: remaining, elapsedSeconds: elapsed } };
      });
    }, 250);
    return () => window.clearInterval(id);
  }, [state.session?.running, state.session?.blockId]);

  useEffect(() => {
    if (!state.datingPack?.activeSession?.running) return;
    packLastTick.current = Date.now();
    const id = window.setInterval(() => {
      const now = Date.now();
      const delta = Math.floor((now - packLastTick.current) / 1000);
      if (delta < 1) return;
      packLastTick.current += delta * 1000;
      setState((prev) => {
        const pack = prev.datingPack;
        if (!pack?.activeSession?.running) return prev;
        const remaining = Math.max(0, pack.activeSession.remainingSeconds - delta);
        const elapsed = pack.activeSession.elapsedSeconds + delta;
        if (remaining === 0) {
          window.setTimeout(() => beginPackBlockComplete(false), 0);
          return {
            ...prev,
            datingPack: {
              ...pack,
              activeSession: { ...pack.activeSession, remainingSeconds: 0, elapsedSeconds: elapsed, running: false },
            },
          };
        }
        return {
          ...prev,
          datingPack: {
            ...pack,
            activeSession: { ...pack.activeSession, remainingSeconds: remaining, elapsedSeconds: elapsed },
          },
        };
      });
    }, 250);
    return () => window.clearInterval(id);
  }, [state.datingPack?.activeSession?.running, state.datingPack?.activeSession?.blockId]);

  useEffect(() => {
    let revoke: string[] = [];
    async function loadCompare() {
      const next: { day1?: string; day1Kind?: "audio" | "video"; day14?: string; day30?: string } = {};
      if (state.day1TakeId) {
        const take = await getTake(state.day1TakeId);
        if (take) {
          next.day1 = URL.createObjectURL(take.blob);
          next.day1Kind = take.kind;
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
      if (state.day30TakeId && state.day30Recorded) {
        const take = await getTake(state.day30TakeId);
        if (take) {
          next.day30 = URL.createObjectURL(take.blob);
          revoke.push(next.day30);
        }
      }
      setCompareUrls(next);
    }
    if (tab === "progress" || (inSession && (state.session?.day === 1 || state.session?.day === 14 || state.session?.day === 30))) loadCompare();
    return () => revoke.forEach((url) => URL.revokeObjectURL(url));
  }, [tab, inSession, state.day1TakeId, state.day14TakeId, state.day14Recorded, state.day30TakeId, state.day30Recorded, state.session?.day]);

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
    dismissDayComplete();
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
    beginBlockComplete(true);
  }

  /**
   * Q1 block-complete micro-moment: mark the part done right away (so nothing is lost on reload),
   * show a calm check + "Part n of m done" for ~600 ms, then move on to the next part or finish the day.
   */
  function beginBlockComplete(startNext: boolean) {
    const prev = stateRef.current;
    if (!prev.session || pendingAdvance.current) return;
    const session = prev.session;
    const planBlocks = blocksFor(session.day, session.mode);
    const alreadyDone = new Set([...session.completedBlockIds, ...(prev.completedBlockIdsByDay[String(session.day)] ?? [])]);
    if (alreadyDone.has(session.blockId)) {
      // Already marked (e.g. picked again from "See all parts"): just move on, no second celebration.
      finishAdvance(startNext);
      return;
    }
    const part = planBlocks.findIndex((block) => block.id === session.blockId) + 1;
    const marked = markBlockDone(prev);
    stateRef.current = marked;
    setState(marked);
    hapticComplete();
    setBlockDoneFlash({ part: Math.max(1, part), total: planBlocks.length });
    pendingAdvance.current = { startNext };
    if (flashTimer.current) window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => {
      flashTimer.current = null;
      const pending = pendingAdvance.current;
      pendingAdvance.current = null;
      setBlockDoneFlash(null);
      if (pending) finishAdvance(pending.startNext);
    }, 650);
  }

  function upsertWin(list: OneWinEntry[] | undefined, entry: OneWinEntry): OneWinEntry[] {
    const current = list ?? [];
    const existingIdx = current.findIndex(
      (item) =>
        item.source === entry.source &&
        item.dayOrSession === entry.dayOrSession &&
        item.date === entry.date,
    );
    if (existingIdx >= 0) {
      const prev = current[existingIdx]!;
      const merged: OneWinEntry = {
        ...prev,
        ...entry,
        id: prev.id,
        note: entry.note !== "" ? entry.note : prev.note,
      };
      const copy = [...current];
      copy[existingIdx] = merged;
      return copy;
    }
    return [entry, ...current];
  }

  function finishAdvance(startNext: boolean) {
    const prev = stateRef.current;
    if (!prev.session) return;
    const finishedDay = prev.session.day;
    let next = advanceAfterBlock(prev, startNext);
    if (!next.session) {
      const date = localDateKey();
      const winText = specificWin(next, finishedDay, date);
      const chips = winMetricChips(next, finishedDay, date);
      const dayTitle = getDay(finishedDay).title;
      const winEntry: OneWinEntry = {
        id: uid("win"),
        date,
        createdAt: new Date().toISOString(),
        source: "sprint",
        dayOrSession: finishedDay,
        title: `Day ${finishedDay}: ${dayTitle}`,
        metricWin: winText,
        metrics: chips,
        note: "",
      };
      next = {
        ...next,
        dayComplete: { day: finishedDay, date, win: winText, dismissed: false },
        wins: upsertWin(next.wins, winEntry),
      };
      hapticDayDone(isMilestoneDay(finishedDay));
      setInSession(false);
      setTab("today");
    }
    stateRef.current = next;
    setState(next);
    scrollAppToTop();
  }

  /** Marks the active block done (and records the show-up) without moving the session on. */
  function markBlockDone(prev: AppState): AppState {
    if (!prev.session) return prev;
    const completed = Array.from(new Set([...prev.session.completedBlockIds, prev.session.blockId]));
    const byDay = {
      ...prev.completedBlockIdsByDay,
      [String(prev.session.day)]: Array.from(
        new Set([...(prev.completedBlockIdsByDay[String(prev.session.day)] ?? []), prev.session.blockId]),
      ),
    };
    return markShowUp({
      ...prev,
      completedBlockIdsByDay: byDay,
      session: { ...prev.session, completedBlockIds: completed, running: false, remainingSeconds: 0 },
    });
  }

  /** If the learner leaves during the short block-done moment, finish moving on so the session never sits on a completed part. */
  function flushPendingAdvance() {
    if (!pendingAdvance.current) return;
    if (flashTimer.current) window.clearTimeout(flashTimer.current);
    flashTimer.current = null;
    const pending = pendingAdvance.current;
    pendingAdvance.current = null;
    setBlockDoneFlash(null);
    finishAdvance(pending.startNext);
  }

  useEffect(() => () => {
    if (flashTimer.current) window.clearTimeout(flashTimer.current);
  }, []);

  // Q3: light haptic on taps where the device supports vibration (Android). Guarded; visual press feedback is the baseline.
  useEffect(() => {
    const onDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      const button = target?.closest?.("button");
      if (!button || (button as HTMLButtonElement).disabled) return;
      if (button.closest(".session-actions")) return; // completion has its own haptic
      haptic(8);
    };
    document.addEventListener("pointerdown", onDown, { passive: true });
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);

  function dismissDayComplete(learnerNote?: string) {
    const trimmed = (learnerNote ?? "").trim();
    setState((prev) => {
      if (!prev.dayComplete || prev.dayComplete.dismissed) return prev;
      const moment = prev.dayComplete;
      const dayTitle = getDay(moment.day).title;
      const chips = winMetricChips(prev, moment.day, moment.date);
      const updatedWins = upsertWin(prev.wins, {
        id: uid("win"),
        date: moment.date,
        createdAt: new Date().toISOString(),
        source: "sprint",
        dayOrSession: moment.day,
        title: `Day ${moment.day}: ${dayTitle}`,
        metricWin: moment.win,
        metrics: chips,
        note: trimmed,
      });
      return {
        ...prev,
        dayComplete: { ...moment, dismissed: true },
        wins: updatedWins,
      };
    });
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
    const unlockedDay = Math.max(prev.unlockedDay, Math.min(TOTAL_DAYS, day + 1));
    const currentDay = day < TOTAL_DAYS ? day + 1 : TOTAL_DAYS;
    return {
      ...prev,
      completedDays,
      quickModeCompletedDays,
      unlockedDay,
      currentDay,
      session: null,
    };
  }

  function onPracticeCheckin(exampleId: string, value: PracticeCheckin) {
    update((prev) => ({
      ...prev,
      practiceCheckins: { ...(prev.practiceCheckins ?? {}), [exampleId]: value },
    }));
  }

  function onBaselineSaved(take: TakeMeta, metrics: BaselineTakeMetrics) {
    update((prev) => ({
      ...prev,
      takes: [take, ...prev.takes.filter((item) => item.id !== take.id)],
      day1TakeId: take.id,
      baselineDeferred: false,
      baselineMetrics: metrics,
    }));
  }

  function onTakeSaved(take: TakeMeta, metrics?: VoiceMetrics) {
    update((prev) => {
      const next: AppState = {
        ...prev,
        takes: [take, ...prev.takes.filter((item) => item.id !== take.id)],
        lastLabMetrics: metrics ?? prev.lastLabMetrics,
        lastTranscript: metrics?.transcript || prev.lastTranscript,
      };
      const isBaselineLabel = take.label === "Day 1 Baseline" || take.label === "Before Snapshot";
      if (isBaselineLabel || (take.day != null && take.day <= 3 && !prev.day1TakeId)) {
        next.day1TakeId = take.id;
        next.baselineDeferred = false;
        if (take.metrics) next.baselineMetrics = take.metrics;
      }
      if (take.label === "Day 7 Checkpoint") next.day7TakeId = take.id;
      if (take.label === "Day 14 Final") {
        next.day14TakeId = take.id;
        next.day14Recorded = true;
      }
      if (take.day === 1 && (take.kind === "video" || take.kind === "audio")) next.day1TakeId = take.id;
      if (take.day === 7 && take.kind === "video") next.day7TakeId = take.id;
      if (take.day === 14 && take.kind === "video") {
        next.day14TakeId = take.id;
        next.day14Recorded = true;
      }
      if (take.label === "Day 30 Final" || (take.day === 30 && take.kind === "video")) {
        next.day30TakeId = take.id;
        next.day30Recorded = true;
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
    const newCard = buildDecodeCard(friction, goal);
    update((prev) => {
      const prevDecode = prev.decode ?? defaultDecode();
      const prevLib = prev.decodeLibrary ?? defaultDecodeLibrary();
      return {
        ...prev,
        decode: {
          ...prevDecode,
          friction,
          goal,
          card: newCard,
          status: "completed",
          step: 7,
          open: true,
          completedAt: new Date().toISOString(),
        },
        decodeLibrary: refreshDailyIfUnstarted(prevLib, newCard),
      };
    });
  }

  function retakeDecodeCard() {
    if (state.session?.running) pauseSession();
    const decode = state.decode ?? defaultDecode();
    update((prev) => ({
      ...prev,
      decode: {
        ...(prev.decode ?? defaultDecode()),
        open: true,
        step: 6,
        friction: decode.card?.friction ?? decode.friction,
        goal: decode.card?.goal ?? decode.goal,
        status: decode.status === "completed" ? "completed" : "in_progress",
      },
      decodeLibrary: { ...(prev.decodeLibrary ?? defaultDecodeLibrary()), open: false, activeRun: null },
      datingPack: { ...(prev.datingPack ?? defaultDatingPack()), open: false },
    }));
    setDecodeOpen(true);
    setTab("today");
    setInSession(false);
    setPackInSession(false);
    scrollAppToTop();
  }

  function updateDecodeLib(
    patch: Partial<DecodeLibraryState> | ((prev: DecodeLibraryState) => DecodeLibraryState),
  ) {
    update((prev) => {
      const current = prev.decodeLibrary ?? defaultDecodeLibrary();
      const next = typeof patch === "function" ? patch(current) : { ...current, ...patch };
      return { ...prev, decodeLibrary: next };
    });
  }

  function openDecodeHub(returnTab: "today" | "progress" = "today") {
    if (state.session?.running) pauseSession();
    if (state.datingPack?.activeSession?.running) pausePackSession();
    update((prev) => ({
      ...prev,
      decode: { ...(prev.decode ?? defaultDecode()), open: false },
      datingPack: { ...(prev.datingPack ?? defaultDatingPack()), open: false },
      decodeLibrary: {
        ...(prev.decodeLibrary ?? defaultDecodeLibrary()),
        open: true,
        returnTab,
        activeRun: null,
      },
    }));
    setDecodeOpen(false);
    setInSession(false);
    setPackInSession(false);
    setTab("today");
    scrollAppToTop();
  }

  function closeDecodeHub() {
    const returnTab = state.decodeLibrary?.returnTab ?? "today";
    updateDecodeLib({ open: false, activeRun: null });
    setTab(returnTab);
    scrollAppToTop();
  }

  function startDailyDecode(returnTab: "today" | "progress" = "today") {
    if (state.session?.running) pauseSession();
    if (state.datingPack?.activeSession?.running) pausePackSession();
    update((prev) => {
      const lib = prev.decodeLibrary ?? defaultDecodeLibrary();
      const card = prev.decode?.card ?? null;
      const daily = ensureDailyDecode(lib, card);
      // Resume at first unanswered scenario if paused
      const firstUnanswered = daily.scenarioIds.findIndex((id) => !daily.answers[id]);
      const resumeIndex = daily.completed
        ? daily.scenarioIds.length
        : firstUnanswered >= 0
        ? firstUnanswered
        : daily.index;
      const activeRun = { ...daily, index: resumeIndex };
      return {
        ...prev,
        decode: { ...(prev.decode ?? defaultDecode()), open: false },
        datingPack: { ...(prev.datingPack ?? defaultDatingPack()), open: false },
        decodeLibrary: {
          ...lib,
          open: true,
          returnTab: lib.open ? lib.returnTab : returnTab,
          daily: activeRun,
          activeRun,
        },
      };
    });
    setDecodeOpen(false);
    setInSession(false);
    setPackInSession(false);
    setTab("today");
    scrollAppToTop();
  }

  function startDeckRun(deckId: string, restart = false) {
    if (state.session?.running) pauseSession();
    if (state.datingPack?.activeSession?.running) pausePackSession();
    update((prev) => {
      const lib = prev.decodeLibrary ?? defaultDecodeLibrary();
      const existing = !restart ? lib.deckRuns[deckId] : undefined;
      let run = existing && !existing.completed ? existing : createDeckRun(deckId);
      const firstUnanswered = run.scenarioIds.findIndex((id) => !run.answers[id]);
      if (firstUnanswered >= 0) run = { ...run, index: firstUnanswered };
      return {
        ...prev,
        decode: { ...(prev.decode ?? defaultDecode()), open: false },
        datingPack: { ...(prev.datingPack ?? defaultDatingPack()), open: false },
        decodeLibrary: {
          ...lib,
          open: true,
          activeRun: run,
          deckRuns: { ...lib.deckRuns, [deckId]: run },
        },
      };
    });
    setDecodeOpen(false);
    setInSession(false);
    setPackInSession(false);
    setTab("today");
    scrollAppToTop();
  }

  function answerLibraryScenario(scenarioId: string, answer: string) {
    const scenario = getDecodeScenario(scenarioId);
    if (!scenario) return;
    const isCorrect = evaluateScenarioAnswer(scenario, answer);
    if (isCorrect) hapticComplete();
    else haptic(8);
    update((prev) => {
      const lib = prev.decodeLibrary ?? defaultDecodeLibrary();
      const active = lib.activeRun;
      if (!active || active.answers[scenarioId]) return prev;
      const nextRun = {
        ...active,
        answers: { ...active.answers, [scenarioId]: answer },
        results: { ...active.results, [scenarioId]: isCorrect },
      };
      const nextHistory = recordScenarioAttempt(lib.history, scenarioId, isCorrect);
      const nextDaily = nextRun.kind === "daily" ? nextRun : lib.daily;
      const nextDeckRuns =
        nextRun.kind === "deck" && nextRun.deckId
          ? { ...lib.deckRuns, [nextRun.deckId]: nextRun }
          : lib.deckRuns;
      return {
        ...prev,
        decodeLibrary: {
          ...lib,
          activeRun: nextRun,
          daily: nextDaily,
          deckRuns: nextDeckRuns,
          history: nextHistory,
        },
      };
    });
  }

  function advanceLibraryRun() {
    update((prev) => {
      const lib = prev.decodeLibrary ?? defaultDecodeLibrary();
      const active = lib.activeRun;
      if (!active) return prev;
      const isLast = active.index >= active.scenarioIds.length - 1;
      const nextRun = isLast
        ? { ...active, index: active.scenarioIds.length, completed: true }
        : { ...active, index: active.index + 1 };
      const today = localDateKey();
      const nextDailyDates =
        isLast && nextRun.kind === "daily" && !lib.dailyCompletedDates.includes(today)
          ? [...lib.dailyCompletedDates, today]
          : lib.dailyCompletedDates;
      const nextLib: DecodeLibraryState = {
        ...lib,
        activeRun: nextRun,
        daily: nextRun.kind === "daily" ? nextRun : lib.daily,
        deckRuns:
          nextRun.kind === "deck" && nextRun.deckId
            ? { ...lib.deckRuns, [nextRun.deckId]: nextRun }
            : lib.deckRuns,
        dailyCompletedDates: nextDailyDates,
      };
      const baseNext = { ...prev, decodeLibrary: nextLib };
      if (isLast) {
        hapticDayDone();
        return markShowUp(baseNext);
      }
      return baseNext;
    });
  }

  function pauseLibraryRun() {
    const active = state.decodeLibrary?.activeRun;
    if (active?.kind === "daily") {
      // If opened from Today, return directly to Today; if from Hub, return to Hub
      updateDecodeLib({ open: false, activeRun: null });
      setTab(state.decodeLibrary?.returnTab ?? "today");
    } else {
      updateDecodeLib({ activeRun: null });
    }
    scrollAppToTop();
  }

  function finishExitLibraryRun() {
    const active = state.decodeLibrary?.activeRun;
    if (active?.kind === "daily") {
      updateDecodeLib({ open: false, activeRun: null });
      setTab("today");
    } else {
      updateDecodeLib({ activeRun: null });
    }
    scrollAppToTop();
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


  function updatePack(patch: Partial<DatingPackState> | ((prev: DatingPackState) => DatingPackState)) {
    update((prev) => {
      const current = prev.datingPack ?? defaultDatingPack();
      const next = typeof patch === "function" ? patch(current) : { ...current, ...patch };
      return { ...prev, datingPack: next };
    });
  }

  function openPackHub() {
    if (pendingAdvance.current) flushPendingAdvance();
    else if (state.session?.running) pauseSession();
    scrollAppToTop();
    setDecodeOpen(false);
    setInSession(false);
    setPackInSession(false);
    setTab("today");
    updatePack({ open: true });
  }

  function closePackHub() {
    if (packPendingAdvance.current) flushPackPendingAdvance();
    else if (state.datingPack?.activeSession?.running) pausePackSession();
    setPackInSession(false);
    updatePack({ open: false });
  }

  function startPackBlock(sessionId: number, mode: SessionMode, block: PackBlock, resume = false) {
    const pack = state.datingPack ?? defaultDatingPack();
    const existing = packBlocksDone(pack, sessionId);
    scrollAppToTop();
    setDecodeOpen(false);
    setInSession(false);
    setTab("today");
    if (resume && pack.activeSession && pack.activeSession.sessionId === sessionId && pack.activeSession.blockId === block.id) {
      updatePack({
        open: true,
        sessionComplete: pack.sessionComplete ? { ...pack.sessionComplete, dismissed: true } : null,
        activeSession: { ...pack.activeSession, running: true },
      });
      setPackInSession(true);
      return;
    }
    const modeBlockIds = packBlocksFor(sessionId, mode).map((b) => b.id);
    updatePack({
      open: true,
      preferredMode: mode,
      sessionComplete: pack.sessionComplete ? { ...pack.sessionComplete, dismissed: true } : null,
      activeSession: createPackSession(
        sessionId,
        mode,
        block.id,
        block.seconds,
        existing.filter((id) => modeBlockIds.includes(id)),
      ),
    });
    setPackInSession(true);
  }

  function pausePackSession() {
    updatePack((prev) =>
      prev.activeSession ? { ...prev, activeSession: { ...prev.activeSession, running: false } } : prev,
    );
  }

  function resumePackSession() {
    scrollAppToTop();
    setDecodeOpen(false);
    setInSession(false);
    setTab("today");
    updatePack((prev) =>
      prev.activeSession
        ? { ...prev, open: true, activeSession: { ...prev.activeSession, running: true } }
        : { ...prev, open: true },
    );
    setPackInSession(true);
  }

  function markPackBlockDone(prev: AppState): AppState {
    const pack = prev.datingPack ?? defaultDatingPack();
    if (!pack.activeSession) return prev;
    const active = pack.activeSession;
    const completed = Array.from(new Set([...active.completedBlockIds, active.blockId]));
    const bySession = {
      ...pack.completedBlockIdsBySession,
      [String(active.sessionId)]: Array.from(
        new Set([...(pack.completedBlockIdsBySession[String(active.sessionId)] ?? []), active.blockId]),
      ),
    };
    return markShowUp({
      ...prev,
      datingPack: {
        ...pack,
        completedBlockIdsBySession: bySession,
        activeSession: { ...active, completedBlockIds: completed, running: false },
      },
    });
  }

  function beginPackBlockComplete(startNext: boolean) {
    const prev = stateRef.current;
    const pack = prev.datingPack ?? defaultDatingPack();
    if (!pack.activeSession || packPendingAdvance.current) return;
    const active = pack.activeSession;
    const planBlocks = packBlocksFor(active.sessionId, active.mode);
    const alreadyDone = new Set([...active.completedBlockIds, ...(pack.completedBlockIdsBySession[String(active.sessionId)] ?? [])]);
    if (alreadyDone.has(active.blockId)) {
      finishPackAdvance(startNext);
      return;
    }
    const part = planBlocks.findIndex((b) => b.id === active.blockId) + 1;
    const marked = markPackBlockDone(prev);
    stateRef.current = marked;
    setState(marked);
    hapticComplete();
    setPackBlockDoneFlash({ part: Math.max(1, part), total: planBlocks.length });
    packPendingAdvance.current = { startNext };
    if (packFlashTimer.current) window.clearTimeout(packFlashTimer.current);
    packFlashTimer.current = window.setTimeout(() => {
      packFlashTimer.current = null;
      const pending = packPendingAdvance.current;
      packPendingAdvance.current = null;
      setPackBlockDoneFlash(null);
      if (pending) finishPackAdvance(pending.startNext);
    }, 600);
  }

  function flushPackPendingAdvance() {
    if (packFlashTimer.current) {
      window.clearTimeout(packFlashTimer.current);
      packFlashTimer.current = null;
    }
    const pending = packPendingAdvance.current;
    packPendingAdvance.current = null;
    setPackBlockDoneFlash(null);
    if (pending) finishPackAdvance(pending.startNext);
  }

  function finishPackAdvance(startNext: boolean) {
    const prev = stateRef.current;
    const pack = prev.datingPack ?? defaultDatingPack();
    if (!pack.activeSession) return;
    const marked = markPackBlockDone(prev);
    const nextPack = marked.datingPack ?? defaultDatingPack();
    const active = nextPack.activeSession!;
    const planBlocks = packBlocksFor(active.sessionId, active.mode);
    const done = new Set([
      ...active.completedBlockIds,
      ...(nextPack.completedBlockIdsBySession[String(active.sessionId)] ?? []),
    ]);
    const allDone = planBlocks.every((b) => done.has(b.id));
    if (allDone) {
      const sid = active.sessionId;
      const mode = active.mode;
      const completedSessions = {
        ...nextPack.completedSessions,
        [String(sid)]: {
          mode,
          completedAt: new Date().toISOString(),
          blocks: planBlocks.map((b) => b.id),
          quickComplete: mode === "quick",
        },
      };
      const quickModeCompletedSessions =
        mode === "quick"
          ? Array.from(new Set([...nextPack.quickModeCompletedSessions, sid]))
          : nextPack.quickModeCompletedSessions;
      const finishedPack: DatingPackState = {
        ...nextPack,
        open: true,
        activeSession: null,
        completedSessions,
        quickModeCompletedSessions,
      };
      const date = localDateKey();
      const winText = packWin(finishedPack, sid);
      const moment: PackSessionCompleteMoment = {
        sessionId: sid,
        date,
        win: winText,
        dismissed: false,
      };
      const sessionMeta = getPackSession(sid);
      const packChips = [
        active.mode === "quick" ? "5-min Quick Mode" : "4 parts done",
        "Dating & 1-on-1",
      ];
      const finalState: AppState = {
        ...marked,
        datingPack: { ...finishedPack, sessionComplete: moment },
        wins: upsertWin(marked.wins, {
          id: uid("win"),
          date,
          createdAt: new Date().toISOString(),
          source: "dating",
          dayOrSession: sid,
          title: `Dating S${sid}: ${sessionMeta.title}`,
          metricWin: winText,
          metrics: packChips,
          note: "",
        }),
      };
      hapticDayDone();
      scrollAppToTop();
      stateRef.current = finalState;
      setState(finalState);
      setPackInSession(false);
      return;
    }
    const currentIndex = planBlocks.findIndex((b) => b.id === active.blockId);
    const after = planBlocks.slice(currentIndex + 1).find((b) => !done.has(b.id));
    const nextBlock = after ?? planBlocks.find((b) => !done.has(b.id)) ?? planBlocks[0];
    const nextState: AppState = {
      ...marked,
      datingPack: {
        ...nextPack,
        activeSession: {
          ...active,
          blockId: nextBlock.id,
          remainingSeconds: nextBlock.seconds,
          elapsedSeconds: 0,
          running: startNext,
        },
      },
    };
    stateRef.current = nextState;
    setState(nextState);
  }

  function dismissPackComplete(learnerNote?: string) {
    const trimmed = (learnerNote ?? "").trim();
    update((prev) => {
      const pack = prev.datingPack ?? defaultDatingPack();
      const moment = pack.sessionComplete;
      if (!moment) return prev;
      const sessionMeta = getPackSession(moment.sessionId);
      const mode = pack.completedSessions[String(moment.sessionId)]?.mode;
      const updatedWins = upsertWin(prev.wins, {
        id: uid("win"),
        date: moment.date,
        createdAt: new Date().toISOString(),
        source: "dating",
        dayOrSession: moment.sessionId,
        title: `Dating S${moment.sessionId}: ${sessionMeta.title}`,
        metricWin: moment.win,
        metrics: [mode === "quick" ? "5-min Quick Mode" : "4 parts done", "Dating & 1-on-1"],
        note: trimmed,
      });
      return {
        ...prev,
        datingPack: { ...pack, sessionComplete: { ...moment, dismissed: true } },
        wins: updatedWins,
      };
    });
  }

  function visiblePackComplete(pack: DatingPackState): PackSessionCompleteMoment | null {
    const moment = pack.sessionComplete;
    if (!moment || moment.dismissed) return null;
    if (moment.date !== localDateKey()) return null;
    return moment;
  }

  const packState = state.datingPack ?? defaultDatingPack();
  const packSession = packState.activeSession;
  const packBlocks = packSession ? packBlocksFor(packSession.sessionId, packSession.mode) : [];
  const activePackBlock = packBlocks.find((b) => b.id === packSession?.blockId) ?? packBlocks[0];
  const packCompleteMoment = visiblePackComplete(packState);

  const decodeState = state.decode ?? defaultDecode();
  const decodeLibState = state.decodeLibrary ?? defaultDecodeLibrary();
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
          <button className="settings-btn" aria-label="Settings" onClick={() => setSettingsOpen(true)}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
            <span>Settings</span>
          </button>
        </header>
        <main className="app-main">
          {tab === "today" && introOpen ? (
            <FirstOpenIntro
              onStartDecode={() => {
                setIntroOpen(false);
                update((prev) => ({
                  ...prev,
                  introSeen: true,
                  decode: { ...(prev.decode ?? defaultDecode()), open: true, status: "in_progress" },
                }));
                setDecodeOpen(true);
              }}
              onSkipToToday={() => {
                setIntroOpen(false);
                update((prev) => ({
                  ...prev,
                  introSeen: true,
                  decode: { ...(prev.decode ?? defaultDecode()), open: false },
                }));
              }}
            />
          ) : null}
          {tab === "today" && !introOpen && decodeOpen ? (
            <DecodeCharisma
              decode={decodeState}
              library={decodeLibState}
              onChange={changeDecode}
              onPause={pauseDecode}
              onSkip={skipDecode}
              onFinish={finishDecode}
              onStartBaseline={startBaselineFromDecode}
              onOpenHub={() => openDecodeHub("today")}
              onOpenDeck={(deckId) => startDeckRun(deckId, false)}
              baselineDone={day1BaselineDone || state.currentDay > 1}
            />
          ) : null}
          {tab === "today" && !introOpen && decodeLibState.open && !decodeOpen && !packState.open ? (
            decodeLibState.activeRun ? (
              <DecodeRunScreen
                run={decodeLibState.activeRun}
                library={decodeLibState}
                onPause={pauseLibraryRun}
                onAnswer={answerLibraryScenario}
                onNext={advanceLibraryRun}
                onFinishExit={finishExitLibraryRun}
              />
            ) : (
              <DecodeHubScreen
                decode={decodeState}
                library={decodeLibState}
                onBack={closeDecodeHub}
                onStartDaily={() => startDailyDecode(decodeLibState.returnTab)}
                onStartDeck={startDeckRun}
                onRetakeCard={retakeDecodeCard}
                onOpenWarmup={() => {
                  updateDecodeLib({ open: false, activeRun: null });
                  openDecode(false);
                }}
                onOpenCredits={() => setCreditsOpen(true)}
              />
            )
          ) : null}
          {tab === "today" && !introOpen && packState.open && !decodeOpen ? (
            packCompleteMoment ? (
              <DatingPackCompleteScreen
                pack={packState}
                moment={packCompleteMoment}
                onDone={dismissPackComplete}
              />
            ) : packInSession && packSession && activePackBlock ? (
              <DatingPackSessionScreen
                pack={packState}
                block={activePackBlock}
                blocks={packBlocks}
                blockDoneFlash={packBlockDoneFlash}
                onLeave={() => {
                  if (packPendingAdvance.current) {
                    flushPackPendingAdvance();
                    setPackInSession(false);
                    return;
                  }
                  pausePackSession();
                  setPackInSession(false);
                }}
                onPause={pausePackSession}
                onResume={resumePackSession}
                onComplete={() => beginPackBlockComplete(true)}
                onSelectBlock={(block) =>
                  startPackBlock(
                    packSession.sessionId,
                    packSession.mode,
                    block,
                    packSession.blockId === block.id,
                  )
                }
                onAnswerDecode={(scenarioId, optionId) =>
                  updatePack((prev) => ({
                    ...prev,
                    decodeAnswers: { ...prev.decodeAnswers, [scenarioId]: optionId },
                  }))
                }
                onToggleVideoCheck={(itemId) =>
                  updatePack((prev) => ({
                    ...prev,
                    videoChecklist: { ...prev.videoChecklist, [itemId]: !prev.videoChecklist[itemId] },
                  }))
                }
                onTakeSaved={onTakeSaved}
                practiceCheckins={state.practiceCheckins ?? {}}
                onPracticeCheckin={onPracticeCheckin}
              />
            ) : (
              <DatingPackHub
                pack={packState}
                onBack={closePackHub}
                onMode={(mode) => updatePack({ preferredMode: mode })}
                onStartSession={(sessionId, block) => {
                  const blocks = packBlocksFor(sessionId, packState.preferredMode);
                  const done = new Set(packBlocksDone(packState, sessionId));
                  const target = block ?? blocks.find((b) => !done.has(b.id)) ?? blocks[0];
                  if (target) {
                    startPackBlock(
                      sessionId,
                      packState.preferredMode,
                      target,
                      packState.activeSession?.sessionId === sessionId && packState.activeSession?.blockId === target.id,
                    );
                  }
                }}
                onResumeActive={resumePackSession}
                onToggleMicroRep={(sessionId) =>
                  update((prev) => {
                    const p = prev.datingPack ?? defaultDatingPack();
                    const key = String(sessionId);
                    return markShowUp({
                      ...prev,
                      datingPack: {
                        ...p,
                        liveMicroRepDone: { ...p.liveMicroRepDone, [key]: !p.liveMicroRepDone[key] },
                      },
                    });
                  })
                }
                onOpenCredits={() => setCreditsOpen(true)}
              />
            )
          ) : null}
          {tab === "today" && !introOpen && !inSession && !decodeOpen && !packState.open && !decodeLibState.open ? (
            <div key="tab-today" className="tab-view">
              <TodayScreen
                onDismissDayComplete={dismissDayComplete}
                onShareMilestone={(day) => setShareMilestoneDay(day)}
                state={state}
                planTitle={currentPlan.title}
                planTheme={currentPlan.subtitle}
                streak={streak}
                remainingToday={remainingToday}
                canShowInstall={
                  Object.keys(state.completedDays).length >= 1 &&
                  !state.installPromptDismissed &&
                  !isStandalone &&
                  (Boolean(deferredInstall) || isIosInstall)
                }
                isIosInstall={isIosInstall && !deferredInstall}
                onTriggerInstall={async () => {
                  if (!deferredInstall) return;
                  try {
                    await deferredInstall.prompt();
                    await deferredInstall.userChoice;
                  } catch {
                    /* ignore */
                  } finally {
                    setDeferredInstall(null);
                    update({ installPromptDismissed: true });
                  }
                }}
                onDismissInstall={() => update({ installPromptDismissed: true })}
                onMode={(mode) => update({ preferredMode: mode })}
                onStart={(block) => startBlock(state.currentDay, state.preferredMode, block)}
                onResume={resumeSession}
                onOpenDecode={() => openDecode(false)}
                onReplayDecode={() => openDecode(true)}
                onRetakeDecode={retakeDecodeCard}
                onOpenDecodeHub={() => openDecodeHub("today")}
                onStartDailyDecode={() => startDailyDecode("today")}
                onOpenDecodeDeck={(deckId) => startDeckRun(deckId, false)}
                onOpenDatingPack={openPackHub}
                onResumeDatingPack={resumePackSession}
                deferredBaselineOpen={deferredBaselineOpen}
                deferredBaselineRevealed={deferredBaselineRevealed}
                onToggleDeferredBaseline={() => {
                  setDeferredBaselineOpen((v) => !v);
                  setDeferredBaselineRevealed(false);
                }}
                onRevealDeferredBaseline={() => setDeferredBaselineRevealed(true)}
                onBaselineSaved={(take, metrics) => {
                  onBaselineSaved(take, metrics);
                  setDeferredBaselineOpen(false);
                }}
                onCheckLive={() =>
                  update({
                    liveMicroRepDone: { ...state.liveMicroRepDone, [String(state.currentDay)]: true },
                  })
                }
              />
            </div>
          ) : null}
          {tab === "today" && !introOpen && inSession && !decodeOpen && !packState.open && !decodeLibState.open && session && activeBlock ? (
            <SessionScreen
              state={state}
              block={activeBlock}
              blocks={sessionBlocks}
              onPause={pauseSession}
              onResume={resumeSession}
              onComplete={completeActiveBlock}
              blockDoneFlash={blockDoneFlash}
              onSelect={(block) => startBlock(session.day, session.mode, block, state.session?.blockId === block.id)}
              onLeave={() => {
                if (pendingAdvance.current) {
                  flushPendingAdvance();
                  setInSession(false);
                  return;
                }
                pauseSession();
                setInSession(false);
              }}
              onReveal={() => session && update({ session: { ...session, promptRevealed: true } })}
              onTakeSaved={onTakeSaved}
              onBaselineSaved={onBaselineSaved}
              onDeferBaseline={() => {
                update({ baselineDeferred: true });
                completeActiveBlock();
              }}
              onPracticeCheckin={onPracticeCheckin}
              scores={scores}
              setScores={setScores}
              note={note}
              setNote={setNote}
              onSaveScore={() => saveScorecard(session.day, session.day === 1 || session.day === 7 || session.day === 14 || session.day === 30 ? "checkpoint" : "daily")}
              compareUrls={compareUrls}
            />
          ) : null}
          {tab === "map" ? (
            <div key="tab-map" className="stack tab-view">
              <MapScreen
                state={state}
                selected={mapDay}
                onSelect={setMapDay}
                onStartDay={(day) => {
                  const mode = state.preferredMode;
                  const blocks = blocksFor(day, mode);
                  const done = new Set(dayBlocksDone(state, day));
                  const next = blocks.find((block) => !done.has(block.id)) ?? blocks[0];
                  if (next) {
                    updatePack({ open: false });
                    startBlock(day, mode, next);
                  }
                }}
              />
              <DatingPackMapSection
                pack={packState}
                onOpenHub={openPackHub}
                onStartSession={(sessionId) => {
                  const mode = packState.preferredMode;
                  const blocks = packBlocksFor(sessionId, mode);
                  const done = new Set(packBlocksDone(packState, sessionId));
                  const next = blocks.find((b) => !done.has(b.id)) ?? blocks[0];
                  if (next) {
                    startPackBlock(
                      sessionId,
                      mode,
                      next,
                      packState.activeSession?.sessionId === sessionId && packState.activeSession?.blockId === next.id,
                    );
                  }
                }}
              />
            </div>
          ) : null}
          {tab === "lab" ? (
            <div key="tab-lab" className="tab-view">
              <LabScreen
              labTab={labTab}
              setLabTab={setLabTab}
              day={state.currentDay}
              transcript={state.lastTranscript}
              metrics={state.lastLabMetrics}
              onTakeSaved={onTakeSaved}
              onTranscript={(value) => update({ lastTranscript: value })}
              />
            </div>
          ) : null}
          {tab === "progress" ? (
            <div key="tab-progress" className="tab-view">
              <ProgressScreen
                state={state}
                streak={streak}
                compareUrls={compareUrls}
                onOpenDecode={() => openDecode(decodeState.status === "completed")}
                onRetakeDecode={retakeDecodeCard}
                onOpenDecodeHub={() => openDecodeHub("progress")}
                onOpenDecodeDeck={(deckId) => startDeckRun(deckId, false)}
                onOpenCredits={() => setCreditsOpen(true)}
                onShareMilestone={(day) => setShareMilestoneDay(day)}
              />
            </div>
          ) : null}
        </main>
        <nav className="bottom-nav" aria-label="Primary">
          {TABS.map((item) => (
            <button
              key={item.id}
              className="nav-btn"
              aria-current={tab === item.id ? "page" : undefined}
              onClick={() => {
                if (pendingAdvance.current) flushPendingAdvance();
                else if (state.session?.running) pauseSession();
                if (packPendingAdvance.current) flushPackPendingAdvance();
                else if (state.datingPack?.activeSession?.running) pausePackSession();
                setTab(item.id);
                setInSession(false);
                setPackInSession(false);
                if (item.id === "today" && packState.open) {
                  updatePack({ open: false });
                }
                if (decodeLibState.open) {
                  updateDecodeLib({ open: false, activeRun: null });
                }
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
        <div className="sheet" onClick={() => setSettingsOpen(false)} role="dialog" aria-modal="true" aria-label="Settings" data-settings-sheet="true">
          <div className="sheet-card stack" onClick={(event) => event.stopPropagation()}>
            <p className="section-title">Settings</p>
            <p className="caption">Appearance</p>
            <div className="toggle" role="group" aria-label="Appearance">
              {(["dark", "light", "system"] as ThemePreference[]).map((theme) => (
                <button key={theme} aria-pressed={state.theme === theme} onClick={() => update({ theme })}>
                  {theme}
                </button>
              ))}
            </div>

            <p className="caption">Sound (gentle completion chime, off by default)</p>
            <div className="toggle" role="group" aria-label="Sound" data-pref-sound="true">
              <button
                aria-pressed={!(state.preferences ?? defaultPreferences()).sound}
                onClick={() =>
                  update((prev) => ({
                    ...prev,
                    preferences: { ...(prev.preferences ?? defaultPreferences()), sound: false },
                  }))
                }
              >
                Off
              </button>
              <button
                aria-pressed={(state.preferences ?? defaultPreferences()).sound}
                onClick={() =>
                  update((prev) => ({
                    ...prev,
                    preferences: { ...(prev.preferences ?? defaultPreferences()), sound: true },
                  }))
                }
              >
                On
              </button>
            </div>

            <p className="caption">
              Haptics {hapticsSupported() ? "(light tap on supported devices)" : "(not supported in this browser)"}
            </p>
            <div className="toggle" role="group" aria-label="Haptics" data-pref-haptics="true">
              <button
                aria-pressed={(state.preferences ?? defaultPreferences()).haptics}
                onClick={() =>
                  update((prev) => ({
                    ...prev,
                    preferences: { ...(prev.preferences ?? defaultPreferences()), haptics: true },
                  }))
                }
              >
                On
              </button>
              <button
                aria-pressed={!(state.preferences ?? defaultPreferences()).haptics}
                onClick={() =>
                  update((prev) => ({
                    ...prev,
                    preferences: { ...(prev.preferences ?? defaultPreferences()), haptics: false },
                  }))
                }
              >
                Off
              </button>
            </div>

            <p className="caption">Motion</p>
            <div className="toggle" role="group" aria-label="Motion" data-pref-motion="true">
              {(["system", "reduce"] as MotionPreference[]).map((motion) => (
                <button
                  key={motion}
                  aria-pressed={(state.preferences ?? defaultPreferences()).motion === motion}
                  onClick={() =>
                    update((prev) => ({
                      ...prev,
                      preferences: { ...(prev.preferences ?? defaultPreferences()), motion },
                    }))
                  }
                >
                  {motion === "system" ? "Follow system" : "Reduce"}
                </button>
              ))}
            </div>

            <p className="privacy">100% Private — Stays on Your Device</p>
            <p className="caption">Recordings stay in this browser. Nothing is uploaded.</p>
            <button
              className="btn"
              onClick={() => {
                setSettingsOpen(false);
                setCreditsOpen(true);
              }}
            >
              Credits &amp; Open Sources
            </button>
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
      {creditsOpen ? <CreditsModal onClose={() => setCreditsOpen(false)} /> : null}
      {shareMilestoneDay ? (
        <MilestoneShareModal
          state={state}
          day={shareMilestoneDay}
          onClose={() => setShareMilestoneDay(null)}
        />
      ) : null}
    </div>
  );
}

function applyTheme(theme: ThemePreference) {
  const root = document.documentElement;
  if (theme === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", theme);
}

function applyMotion(motion: MotionPreference) {
  const root = document.documentElement;
  if (motion === "reduce") root.setAttribute("data-motion", "reduce");
  else root.removeAttribute("data-motion");
}

function visibleDayComplete(state: AppState): DayCompleteMoment | null {
  const moment = state.dayComplete;
  if (!moment || moment.dismissed) return null;
  if (moment.date !== localDateKey()) return null;
  return moment;
}

function greetingFor(state: AppState, hour: number): { hello: string; line: string } {
  const day = state.currentDay;
  const blocks = blocksFor(day, state.preferredMode);
  const done = new Set(dayBlocksDone(state, day));
  const session = state.session;
  const minutes = state.preferredMode === "quick" ? 5 : 16;
  const timeWord = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const gap = state.lastShowUpDate ? daysBetween(state.lastShowUpDate, localDateKey()) : 0;
  const allDaysDone = Boolean(state.completedDays["14"]) && day === 14;
  if (session) {
    const part = blocksFor(session.day, session.mode).findIndex((block) => block.id === session.blockId) + 1;
    if (gap >= 2) {
      return { hello: "Welcome back.", line: "Pick up at Day " + session.day + ", part " + Math.max(1, part) + ". Nothing to catch up on." };
    }
    return { hello: timeWord + ".", line: "Day " + session.day + ", part " + Math.max(1, part) + " is paused right where you left it." };
  }
  if (gap >= 2) {
    const nextIndex = blocks.findIndex((block) => !done.has(block.id));
    const where = nextIndex > 0 ? "Day " + day + ", part " + (nextIndex + 1) : "Day " + day;
    return { hello: "Welcome back.", line: "Pick up at " + where + ". Nothing to catch up on." };
  }
  if (allDaysDone) {
    return { hello: timeWord + ".", line: "You finished all 14 days. Revisit any day from the Map whenever you like." };
  }
  if (done.size > 0 && done.size < blocks.length) {
    const left = blocks.length - done.size;
    return { hello: timeWord + ".", line: "Day " + day + " is partway done, " + left + " short part" + (left === 1 ? "" : "s") + " to go." };
  }
  return {
    hello: timeWord + ".",
    line: "Day " + day + " is ready, about " + minutes + " minutes" + (state.preferredMode === "quick" ? "." : ", or 5 if you're short on time."),
  };
}

function TodayScreen({
  state,
  planTitle,
  planTheme,
  streak,
  remainingToday,
  canShowInstall,
  isIosInstall,
  onTriggerInstall,
  onDismissInstall,
  onMode,
  onStart,
  onResume,
  onCheckLive,
  onOpenDecode,
  onReplayDecode,
  onRetakeDecode,
  onOpenDecodeHub,
  onStartDailyDecode,
  onOpenDecodeDeck,
  onOpenDatingPack,
  onResumeDatingPack,
  onDismissDayComplete,
  onShareMilestone,
  deferredBaselineOpen,
  deferredBaselineRevealed,
  onToggleDeferredBaseline,
  onRevealDeferredBaseline,
  onBaselineSaved,
}: {
  state: AppState;
  planTitle: string;
  planTheme: string;
  streak: number;
  remainingToday: number;
  canShowInstall: boolean;
  isIosInstall: boolean;
  onTriggerInstall: () => void;
  onDismissInstall: () => void;
  onMode: (mode: SessionMode) => void;
  onStart: (block: Block) => void;
  onResume: () => void;
  onCheckLive: () => void;
  onOpenDecode: () => void;
  onReplayDecode: () => void;
  onRetakeDecode: () => void;
  onOpenDecodeHub: () => void;
  onStartDailyDecode: () => void;
  onOpenDecodeDeck: (deckId: string) => void;
  onOpenDatingPack: () => void;
  onResumeDatingPack: () => void;
  onDismissDayComplete: (note?: string) => void;
  onShareMilestone: (day: MilestoneDay) => void;
  deferredBaselineOpen: boolean;
  deferredBaselineRevealed: boolean;
  onToggleDeferredBaseline: () => void;
  onRevealDeferredBaseline: () => void;
  onBaselineSaved: (take: TakeMeta, metrics: BaselineTakeMetrics) => void;
}) {
  const plan = getDay(state.currentDay);
  const blocks = blocksFor(state.currentDay, state.preferredMode);
  const done = new Set(dayBlocksDone(state, state.currentDay));
  const session = state.session;
  const moment = visibleDayComplete(state);
  const greeting = greetingFor(state, new Date().getHours());
  const nextBlock = blocks.find((block) => !done.has(block.id)) ?? null;
  const decode = state.decode ?? defaultDecode();
  const decodeLib = state.decodeLibrary ?? defaultDecodeLibrary();
  const decodePersonalization = getDecodePersonalization(decode.card);
  const dayMatchesDecode = decodePersonalization.matchingDays.includes(plan.day);

  if (moment) {
    return (
      <DayCompleteScreen
        state={state}
        moment={moment}
        onDone={onDismissDayComplete}
        onShareMilestone={onShareMilestone}
      />
    );
  }

  return (
    <div className="stack today">
      <div className="greeting">
        <h1 className="screen-title greeting-hello">{greeting.hello}</h1>
        <p className="muted">{greeting.line}</p>
      </div>

      {(() => {
        const pack = state.datingPack ?? defaultDatingPack();
        const todayKey = localDateKey();
        const pausedDaily =
          decodeLib.daily &&
          decodeLib.daily.date === todayKey &&
          !decodeLib.daily.completed &&
          Object.keys(decodeLib.daily.answers).length > 0
            ? decodeLib.daily
            : null;
        const pausedDeck = Object.values(decodeLib.deckRuns ?? {}).find(
          (r) => !r.completed && Object.keys(r.answers).length > 0,
        ) ?? null;
        const pausedWarmup = decode.status === "paused" || (decode.status === "in_progress" && !decode.open);

        type ResumeItem = { id: string; kicker: string; title: string; detail: string; actionLabel: string; onAction: () => void };
        const pausedItems: ResumeItem[] = [];
        if (session) {
          const sBlocks = blocksFor(session.day, session.mode);
          const partIdx = Math.max(0, sBlocks.findIndex((b) => b.id === session.blockId)) + 1;
          pausedItems.push({
            id: "sprint",
            kicker: `Day ${session.day} · ${session.mode === "quick" ? "Quick Mode" : "Full session"}`,
            title: `Day ${session.day}, part ${partIdx} of ${sBlocks.length}`,
            detail: `About ${remainingToday} min left today.`,
            actionLabel: "Continue session",
            onAction: onResume,
          });
        }
        if (pack.activeSession) {
          const pSession = getPackSession(pack.activeSession.sessionId);
          const pBlocks = packBlocksFor(pack.activeSession.sessionId, pack.activeSession.mode);
          const pIdx = Math.max(0, pBlocks.findIndex((b) => b.id === pack.activeSession!.blockId)) + 1;
          pausedItems.push({
            id: "dating",
            kicker: "Dating & 1-on-1",
            title: `Session ${pSession.id}: ${pSession.title}`,
            detail: `Part ${pIdx} of ${pBlocks.length} paused.`,
            actionLabel: "Continue Dating session",
            onAction: onResumeDatingPack,
          });
        }
        if (pausedDaily) {
          const doneN = Object.keys(pausedDaily.answers).length;
          pausedItems.push({
            id: "daily-decode",
            kicker: "Daily Decode",
            title: `Daily Decode (${doneN}/${pausedDaily.scenarioIds.length})`,
            detail: "Your answers are saved.",
            actionLabel: "Resume Daily Decode",
            onAction: onStartDailyDecode,
          });
        } else if (pausedDeck && pausedDeck.deckId) {
          const dDeck = getDecodeDeck(pausedDeck.deckId);
          const doneN = Object.keys(pausedDeck.answers).length;
          pausedItems.push({
            id: "deck-decode",
            kicker: "Decode deck",
            title: `${dDeck?.shortTitle ?? "Decode deck"} (${doneN}/${pausedDeck.scenarioIds.length})`,
            detail: "Pick up right where you paused.",
            actionLabel: "Resume deck",
            onAction: () => onOpenDecodeDeck(pausedDeck.deckId!),
          });
        }
        if (pausedWarmup) {
          pausedItems.push({
            id: "warmup",
            kicker: "Decode warmup",
            title: `Step ${decode.step} of 6`,
            detail: "Finish in about 2 minutes to personalize your plan.",
            actionLabel: "Resume warmup",
            onAction: onOpenDecode,
          });
        }
        if (pausedItems.length === 0) return null;
        const primary = pausedItems[0]!;
        const rest = pausedItems.slice(1);
        return (
          <div className="card active stack resume-card" data-resume-card="true">
            <p className="micro accent">Continue where you left off</p>
            <p className="card-title">{primary.title}</p>
            <p className="caption">
              {primary.kicker} · {primary.detail}
            </p>
            <button className="btn primary" onClick={primary.onAction}>
              {primary.actionLabel}
            </button>
            {rest.length > 0 ? (
              <div className="stack resume-secondary">
                {rest.map((item) => (
                  <div key={item.id} className="spread">
                    <div>
                      <p className="caption">
                        <strong>{item.title}</strong> · {item.detail}
                      </p>
                    </div>
                    <button className="btn ghost decode-mini" onClick={item.onAction}>
                      Resume
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        );
      })()}

      {!state.day1TakeId && state.currentDay <= 3 && (state.baselineDeferred || state.currentDay >= 2) ? (
        <div className="card stack" data-deferred-baseline="true">
          <div className="spread">
            <p className="micro accent">Before snapshot · Days 1–3</p>
            <span className="caption">Optional · 30s</span>
          </div>
          <p className="card-title">Ready for your 30-second “before” snapshot?</p>
          <p className="caption">
            Recording anytime before Day 4 still counts as your Day 1 baseline. Audio-only by default.
          </p>
          {!deferredBaselineOpen ? (
            <button className="btn" onClick={onToggleDeferredBaseline}>
              Record 30s Before snapshot
            </button>
          ) : (
            <div className="stack">
              <BaselineRecorder
                day={state.currentDay}
                prompt={getDay(1).checkpoint?.prompt ?? "Tell the story of a small, good moment from your past week — what happened, and why it stuck with you."}
                label="Day 1 Baseline"
                targetSeconds={30}
                promptHidden={!deferredBaselineRevealed}
                onRevealPrompt={onRevealDeferredBaseline}
                onSaved={onBaselineSaved}
                alreadySaved={Boolean(state.day1TakeId)}
              />
              <button className="btn ghost" onClick={onToggleDeferredBaseline}>
                Close for now
              </button>
            </div>
          )}
        </div>
      ) : null}

      {session ? null : (
        <div className="card active stack session-hero">
          <div className="spread">
            <p className="micro">
              {plan.day > SPRINT_DAYS ? "Level 2 · " : "Today’s session · "}Day {plan.day} · Phase {plan.phase}
            </p>
            {dayMatchesDecode ? <span className="decode-rec-badge">Matches your Decode</span> : null}
          </div>
          <p className="hero-title">{planTitle}</p>
          <p className="muted">{planTheme}</p>
          <p className="caption">
            About {state.preferredMode === "quick" ? 5 : 16} minutes, in {blocks.length} short parts
            {done.size > 0 ? " · " + done.size + " of " + blocks.length + " done" : ""}.
          </p>
          {nextBlock ? (
            <button className="btn primary" onClick={() => onStart(nextBlock)}>
              {done.size > 0 ? "Continue: " : "Start: "}
              {nextBlock.title}
            </button>
          ) : (
            <p className="caption">Every part of today is done.</p>
          )}
        </div>
      )}

      {canShowInstall ? (
        <div className="card stack install-card" data-install-prompt="true">
          <div className="spread">
            <p className="micro accent">Add to Home Screen</p>
            <button className="btn ghost" onClick={onDismissInstall} aria-label="Dismiss install prompt">
              Not now
            </button>
          </div>
          <p className="card-title">Keep CharmLab one tap away.</p>
          {isIosInstall ? (
            <p className="caption">
              In Safari, tap <strong>Share (□↑)</strong> → <strong>Add to Home Screen</strong> for a discreet, full-screen icon.
            </p>
          ) : (
            <>
              <p className="caption">Install the app on your home screen for quick offline access. No account needed.</p>
              <button className="btn primary" onClick={onTriggerInstall}>
                Add to Home Screen
              </button>
            </>
          )}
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

      <DailyDecodeTodayCard
        decode={decode}
        library={decodeLib}
        onStartDaily={onStartDailyDecode}
        onOpenHub={onOpenDecodeHub}
      />
      <DecodeTodayCard
        decode={decode}
        library={decodeLib}
        onOpen={onOpenDecode}
        onReplay={onReplayDecode}
        onRetake={onRetakeDecode}
        onOpenHub={onOpenDecodeHub}
        onOpenDeck={onOpenDecodeDeck}
      />
      <DatingPackTodayCard
        pack={state.datingPack ?? defaultDatingPack()}
        onOpen={onOpenDatingPack}
        onResume={onResumeDatingPack}
      />
      <div className="card spread">
        <div>
          <p className="micro">Never miss twice</p>
          <p className="card-title">{streak} day{streak === 1 ? "" : "s"} showing up</p>
          <p className="caption">{streakHint({ streakCount: state.streakCount, lastShowUpDate: state.lastShowUpDate, showUpDates: state.showUpDates })}</p>
        </div>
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

/** Q2: calm day-complete moment. Orbit rings settle into one ring, one specific win, tomorrow's preview, one button. */
function DayCompleteScreen({
  state,
  moment,
  onDone,
  onShareMilestone,
}: {
  state: AppState;
  moment: DayCompleteMoment;
  onDone: (note?: string) => void;
  onShareMilestone: (day: MilestoneDay) => void;
}) {
  const [winNote, setWinNote] = useState("");
  const day = moment.day;
  const next = day < TOTAL_DAYS ? getDay(day + 1) : null;
  const mode = state.completedDays[String(day)]?.mode;
  const chips = winMetricChips(state, day, moment.date);
  const milestone = isMilestoneDay(day) ? buildMilestoneSummary(state, day) : null;
  return (
    <div className="stack day-complete" role="status" data-day-complete="true" data-milestone-day={milestone ? String(milestone.day) : undefined}>
      <div className="orbit-done" aria-hidden="true">
        <svg viewBox="0 0 120 120" width="64" height="64">
          <ellipse className="orbit-a" cx="60" cy="60" rx="44" ry="26" transform="rotate(-28 60 60)" />
          <ellipse className="orbit-b" cx="60" cy="60" rx="44" ry="26" transform="rotate(28 60 60)" />
          <circle className="orbit-full" cx="60" cy="60" r="40" />
          <path className="orbit-check" d="M44 61 l11 11 l22 -24" />
        </svg>
      </div>
      <p className="micro accent center">
        {milestone ? milestone.kicker : `Day ${day} complete`}
        {mode === "quick" ? " · Quick Mode" : ""}
      </p>
      <h1 className="screen-title center">{milestone ? milestone.title : "Nice work showing up."}</h1>

      {milestone ? (
        <div className="card stack milestone-banner" data-milestone-moment="true">
          <div className="milestone-ring" aria-hidden="true">
            <svg viewBox="0 0 96 96" width="64" height="64">
              <circle className="m-ring-outer" cx="48" cy="48" r="40" />
              <circle className="m-ring-fill" cx="48" cy="48" r="40" transform="rotate(-90 48 48)" />
              <text x="48" y="54" textAnchor="middle" fill="var(--accent-bright)" fontSize="18" fontWeight="700">
                D{milestone.day}
              </text>
            </svg>
          </div>
          <p className="micro accent center">Personal before &amp; after</p>
          <p className="center">{milestone.beforeAfterLine}</p>
          <div className="milestone-chip-row">
            {milestone.stats.map((stat) => (
              <span key={stat} className="win-chip">{stat}</span>
            ))}
          </div>
          <button className="btn" onClick={() => onShareMilestone(milestone.day)}>
            Create shareable milestone card
          </button>
        </div>
      ) : null}

      <div className="card active stack">
        <p className="micro accent">One Win recap</p>
        <p className="card-title">{moment.win}</p>
        {chips.length > 0 ? (
          <div className="win-chips">
            {chips.map((chip) => (
              <span key={chip} className="win-chip">{chip}</span>
            ))}
          </div>
        ) : null}
        <label className="stack" style={{ gap: 4 }}>
          <span className="caption">Add a one-line note to save to Progress (optional)</span>
          <input
            type="text"
            className="win-note-input"
            maxLength={160}
            value={winNote}
            onChange={(event) => setWinNote(event.target.value)}
            placeholder="What felt a little easier today?"
            aria-label="One-line win note"
          />
        </label>
      </div>
      <div className="card stack">
        <p className="micro">{day === 14 ? "Level 2 unlocked" : next ? "Up next" : "All 30 days complete"}</p>
        {next ? (
          <>
            <p className="card-title">Day {next.day}: {next.title}</p>
            <p className="caption">{next.subtitle}</p>
            <p className="caption">
              {day === 14
                ? "Days 15–30 (Level 2) are now open whenever you are ready. Your Day 1 vs Day 14 video compare is on Progress."
                : "Unlocked and ready whenever you are."}
            </p>
          </>
        ) : (
          <p className="caption">You finished all 30 days. Your Day 1 → 7 → 14 → 30 growth arc and video comparison are on Progress.</p>
        )}
      </div>
      <button className="btn primary" onClick={() => onDone(winNote)}>
        {winNote.trim() ? "Save win & finish" : "Done for today"}
      </button>
    </div>
  );
}

function DecodeTodayCard({
  decode,
  library,
  onOpen,
  onReplay,
  onRetake,
  onOpenHub,
  onOpenDeck,
}: {
  decode: DecodeState;
  library: DecodeLibraryState;
  onOpen: () => void;
  onReplay: () => void;
  onRetake: () => void;
  onOpenHub: () => void;
  onOpenDeck: (deckId: string) => void;
}) {
  if (decode.status === "completed" && decode.card) {
    return (
      <div className="stack decode-today">
        <DecodeCardView
          decode={decode}
          library={library}
          compact
          onOpenHub={onOpenHub}
          onRetake={onRetake}
          onReplay={onReplay}
          onOpenDeck={onOpenDeck}
        />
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
  blockDoneFlash,
  onPause,
  onResume,
  onComplete,
  onSelect,
  onLeave,
  onReveal,
  onTakeSaved,
  onBaselineSaved,
  onDeferBaseline,
  onPracticeCheckin,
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
  blockDoneFlash: { part: number; total: number } | null;
  onPause: () => void;
  onResume: () => void;
  onComplete: () => void;
  onSelect: (block: Block) => void;
  onLeave: () => void;
  onReveal: () => void;
  onTakeSaved: (take: TakeMeta, metrics?: VoiceMetrics) => void;
  onBaselineSaved: (take: TakeMeta, metrics: BaselineTakeMetrics) => void;
  onDeferBaseline: () => void;
  onPracticeCheckin: (exampleId: string, value: PracticeCheckin) => void;
  scores: Record<string, number>;
  setScores: (scores: Record<string, number>) => void;
  note: string;
  setNote: (note: string) => void;
  onSaveScore: () => void;
  compareUrls: { day1?: string; day1Kind?: "audio" | "video"; day14?: string; day30?: string };
}) {
  const session = state.session!;
  const [showParts, setShowParts] = useState(false);
  const hidePrompt = block.promptReveal === "on_start" && !session.promptRevealed;
  const isRecordingBlock = Boolean(block.recording || block.kind === "lab");
  const isDay1Baseline = session.day === 1 && (block.mode === "baseline" || /baseline|before snapshot/i.test(block.title));
  const isDay1Warmup = session.day === 1 && (block.mode === "warmup" || /warm-up/i.test(block.title));
  const dayPracticeExamples = practiceForDay(session.day);
  const showPracticeHere =
    dayPracticeExamples.length > 0 &&
    (isDay1Warmup || (isRecordingBlock && !isDay1Baseline));
  const day1TakeMeta = state.day1TakeId ? state.takes.find((t) => t.id === state.day1TakeId) ?? null : null;
  const day1Metrics = state.baselineMetrics ?? day1TakeMeta?.metrics ?? null;
  const blockIndex = blocks.findIndex((item) => item.id === block.id);
  const blockDone = session.completedBlockIds.includes(block.id);
  const instructions = block.instructions.filter(
    // The curriculum repeats the hidden prompt inside the instructions; keep it hidden until Start.
    (line) => !(hidePrompt && /^prompt \(shown at start\)/i.test(line.trim())),
  );
  const day14LockedReview = session.day === 14 && block.mode === "review" && !state.day14Recorded;
  const day30LockedReview = session.day === 30 && block.mode === "review" && !state.day30Recorded;
  const lockedReview = day14LockedReview || day30LockedReview;
  const canCompare = (session.day === 14 && state.day14Recorded) || (session.day === 30 && Boolean(state.day30Recorded));
  const doneIds = new Set([...session.completedBlockIds, ...(state.completedBlockIdsByDay[String(session.day)] ?? [])]);
  const remainingAfter = blocks.filter((item) => item.id !== block.id && !doneIds.has(item.id)).length;
  // Q4 endowed start: on Day 1 the Decode warmup counts as the first filled segment once it's done or skipped.
  const decode = state.decode ?? defaultDecode();
  const endowed = session.day === 1 && (decode.status === "completed" || decode.status === "skipped");
  const showEndowedSlot = session.day === 1;
  const doneCount = blocks.filter((item) => doneIds.has(item.id)).length;
  const completeLabel = blockDone ? "Next part" : remainingAfter === 0 ? "Mark complete & finish day" : "Mark complete & next";
  return (
    <div className="stack session-screen">
      <button className="btn ghost" onClick={onLeave}>
        ← Back to Today (progress saved)
      </button>
      <p className="micro">
        Day {session.day} · {session.mode === "quick" ? "Quick Mode" : "Full session"}
      </p>
      <h1 className="screen-title">{block.title}</h1>
      <div className={`card active stack timer-card ${blockDoneFlash ? "flash" : ""}`}>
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
              Part {blockIndex + 1} of {blocks.length} · {session.running ? "In progress" : "Paused. Your place is saved."}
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
          {showEndowedSlot ? <span className={`endowed ${endowed ? "on" : ""}`} title="Decode Charisma warmup" /> : null}
          {blocks.map((item, index) => (
            <span key={item.id} className={`${doneIds.has(item.id) ? "on" : ""} ${index === blockIndex && !doneIds.has(item.id) ? "now" : ""}`} />
          ))}
        </div>
        <p className="caption segment-note">
          {showEndowedSlot && endowed ? "Decode warmup done · " : ""}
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
        {hidePrompt && !isDay1Baseline ? (
          <button className="btn primary" onClick={onReveal}>
            Start — show my prompt
          </button>
        ) : null}
      </div>

      {showPracticeHere ? (
        <PracticeBeforeRecord
          examples={dayPracticeExamples}
          checkins={state.practiceCheckins ?? {}}
          onCheckin={onPracticeCheckin}
          heading={isDay1Warmup ? "Easy practice first — no recording" : "Practice first — no recording"}
          subtitle={
            isDay1Warmup
              ? "Say these 3 short examples out loud once to warm up before anything is recorded."
              : "Try these quick no-recording reps out loud first so the optional recording feels easy."
          }
        />
      ) : null}

      {isDay1Baseline ? (
        <BaselineRecorder
          day={session.day}
          prompt={block.prompt}
          label="Day 1 Baseline"
          targetSeconds={30}
          promptHidden={hidePrompt}
          onRevealPrompt={onReveal}
          onSaved={onBaselineSaved}
          canDefer={session.day <= 3}
          onDefer={onDeferBaseline}
          alreadySaved={Boolean(state.day1TakeId)}
        />
      ) : hidePrompt ? (
        <div className="card active stack">
          <p className="card-title">Ready for your unrehearsed take?</p>
          <p className="muted">Tap Start above to reveal your prompt — no prep needed.</p>
        </div>
      ) : block.promptReveal === "on_start" || isRecordingBlock ? (
        <div className="card active stack" role="status">
          <p className="micro">Your prompt</p>
          <p className="card-title">{block.prompt}</p>
        </div>
      ) : null}

      {shouldShowSprintPacer(block) ? (
        <BreathingPacer
          title={block.mode === "warmup" ? "Breathing warm-up" : "Calm pause pacer"}
          subtitle={
            block.mode === "warmup"
              ? "4-4-6 slow rhythm · settle your voice and shoulders"
              : "Use one slow cycle to practice letting a silence land"
          }
          compact
        />
      ) : null}

      {instructions.length > 1 ? (
        <div className="stack" style={{ gap: 8 }}>
          <p>{instructions[0]}</p>
          <details className="card tips-collapse">
            <summary className="caption">Tips ({instructions.length - 1})</summary>
            <div className="stack" style={{ marginTop: 8 }}>
              {instructions.slice(1).map((line) => (
                <p key={line} className="caption">{line}</p>
              ))}
            </div>
          </details>
        </div>
      ) : (
        instructions.map((line) => <p key={line}>{line}</p>)
      )}

      {!hidePrompt && !isDay1Baseline && !isDay1Warmup && !(block.promptReveal === "on_start" || isRecordingBlock) && block.mode !== "review" ? (
        <div className="card">
          <p className="micro">Prompt</p>
          <p>{block.prompt}</p>
        </div>
      ) : null}

      {!isDay1Baseline && (block.recording || block.kind === "lab") ? (
        block.mode === "lab" && /voice|follow|melody|delivery|callback|pacing|pressure|disagree|subtext|free talk|turn|beat|tempo|paraphrase/i.test(block.title) ? (
          <VoiceLab day={session.day} label={block.recordingLabel ?? block.title} onSaved={onTakeSaved} />
        ) : (
          <CameraLab
            day={session.day}
            label={block.recordingLabel ?? (session.day === 14 ? "Day 14 Final" : session.day === 30 ? "Day 30 Final" : block.title)}
            allowRetake={block.allowRetake !== false}
            prompt={undefined}
            promptHidden={hidePrompt}
            onRevealPrompt={onReveal}
            onSaved={(take) => onTakeSaved(take)}
          />
        )
      ) : null}

      {block.mode === "review" ? (
        <div className="stack">
          {lockedReview ? (
            <div className="card">
              <p>
                {day30LockedReview
                  ? "Record the Day 30 take before watching earlier videos or reviewing notes."
                  : "Record the Day 14 take before watching Day 1 or reviewing notes."}
              </p>
            </div>
          ) : (
            <>
              {session.day === 1 ? (
                <div className="card active stack" data-day1-selfcheck="true">
                  <p className="micro accent">Your Before snapshot</p>
                  {compareUrls.day1 ? (
                    compareUrls.day1Kind === "audio" ? (
                      <audio src={compareUrls.day1} controls style={{ width: "100%" }} />
                    ) : (
                      <video src={compareUrls.day1} controls playsInline style={{ width: "100%", borderRadius: 12 }} />
                    )
                  ) : (
                    <p className="caption">
                      No Before snapshot recorded yet. You can record one anytime in Days 1–3 from Today, or just rate how your practice reps felt below.
                    </p>
                  )}
                  {day1Metrics ? (
                    <>
                      <div className="self-check-metrics">
                        <div className="self-check-stat">
                          <strong>{day1Metrics.durationSec}s</strong>
                          <span className="caption">Length</span>
                        </div>
                        <div className="self-check-stat">
                          <strong>{day1Metrics.wpm != null ? `~${day1Metrics.wpm}` : "—"}</strong>
                          <span className="caption">{day1Metrics.wpm != null ? "WPM (est.)" : "Pace n/a"}</span>
                        </div>
                        <div className="self-check-stat">
                          <strong>{day1Metrics.pauseCount}</strong>
                          <span className="caption">Calm pauses</span>
                        </div>
                      </div>
                      <p className="caption">
                        Measured on-device. Filler words and warmth aren’t counted automatically — listen once and rate 3 quick cues below.
                      </p>
                    </>
                  ) : null}
                </div>
              ) : null}
              {canCompare ? (
                <div className="compare">
                  <div>
                    <p className="caption">Day 1</p>
                    {compareUrls.day1 ? (
                      compareUrls.day1Kind === "audio" ? (
                        <audio src={compareUrls.day1} controls style={{ width: "100%" }} />
                      ) : (
                        <video src={compareUrls.day1} controls playsInline />
                      )
                    ) : (
                      <p className="caption">No Before snapshot yet.</p>
                    )}
                  </div>
                  <div>
                    <p className="caption">Day 14</p>
                    {compareUrls.day14 ? <video src={compareUrls.day14} controls playsInline /> : <p className="caption">No Day 14 video yet.</p>}
                  </div>
                  {session.day === 30 ? (
                    <div>
                      <p className="caption">Day 30</p>
                      {compareUrls.day30 ? <video src={compareUrls.day30} controls playsInline /> : <p className="caption">No Day 30 video yet.</p>}
                    </div>
                  ) : null}
                </div>
              ) : null}
              <ScoreFields scores={scores} setScores={setScores} includeGci={false} />
              <textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="One sentence on what you noticed." />
              <button className="btn primary" onClick={onSaveScore}>
                Save self-check
              </button>
            </>
          )}
        </div>
      ) : null}
      <button className="btn ghost parts-toggle" aria-expanded={showParts} onClick={() => setShowParts((value) => !value)}>
        {showParts ? "Hide parts" : "See all parts"} · {doneCount} of {blocks.length} done
      </button>
      {showParts ? (
        <div className="block-list">
          {blocks.map((item, index) => (
            <button key={item.id} className={`block-item ${doneIds.has(item.id) ? "done" : ""} ${item.id === block.id ? "current" : ""}`} onClick={() => onSelect(item)}>
              {index + 1}. {item.title}
              {doneIds.has(item.id) ? " · Complete" : ""}
            </button>
          ))}
        </div>
      ) : null}
      <p className="caption">Recording is optional. You can always mark this part complete or skip ahead.</p>
      <div className="session-actions">
        <button className="btn primary" onClick={onComplete} disabled={Boolean(blockDoneFlash)}>
          {blockDoneFlash ? "Saved" : completeLabel}
        </button>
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
  if (!nextBlock) {
    const day = session.day;
    const finished: AppState = {
      ...state,
      completedDays: {
        ...state.completedDays,
        [String(day)]: state.completedDays[String(day)] ?? {
          mode: session.mode,
          completedAt: new Date().toISOString(),
          blocks: planBlocks.map((block) => block.id),
          quickComplete: session.mode === "quick",
        },
      },
      quickModeCompletedDays:
        session.mode === "quick" && !state.quickModeCompletedDays.includes(day)
          ? [...state.quickModeCompletedDays, day]
          : state.quickModeCompletedDays,
      unlockedDay: Math.max(state.unlockedDay, Math.min(14, day + 1)),
      currentDay: day < 14 ? Math.max(state.currentDay, day + 1) : 14,
      session: null,
    };
    if (state.completedDays[String(day)]) return finished;
    const date = localDateKey();
    return { ...finished, dayComplete: { day, date, win: specificWin(finished, day, date), dismissed: false } };
  }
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
  const decodeMatchDays = new Set(getDecodePersonalization(state.decode?.card ?? null).matchingDays);
  const level2Open = isLevel2Unlocked(state);
  const level2DoneCount = LEVEL2_CURRICULUM.filter((d) => Boolean(state.completedDays[String(d.day)])).length;

  return (
    <div className="stack">
      <h1 className="screen-title">Your Training Map</h1>
      <p className="muted">
        {state.lastShowUpDate
          ? "Missed a day? The next session simply continues. No catching up required."
          : "Fourteen short days. Start with Day 1 whenever you are ready."}
      </p>
      {SPRINT_CURRICULUM.map((day) => {
        const locked = day.day > state.unlockedDay;
        const complete = Boolean(state.completedDays[String(day.day)]);
        const isSelected = selected === day.day;
        const isDecodeMatch = decodeMatchDays.has(day.day);
        return (
          <div key={day.day} className="stack">
            <button
              className={`map-day ${locked ? "locked" : ""} ${day.day === state.currentDay ? "current" : ""} ${isDecodeMatch ? "decode-match" : ""}`}
              onClick={() => onSelect(isSelected ? null : day.day)}
            >
              <div className="spread">
                <span className="card-title">
                  Day {day.day}: {day.title}
                </span>
                <span className="caption">{locked ? "Locked" : complete ? "Complete" : "Open"}</span>
              </div>
              <p className="caption">{day.subtitle}</p>
              {isDecodeMatch ? (
                <div className="row deck-badges">
                  <span className="decode-rec-badge">Matches your Decode</span>
                </div>
              ) : null}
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

      <div className="stack level2-header" data-level2-section="true" data-level2-unlocked={level2Open ? "true" : "false"}>
        <div className="spread">
          <div>
            <p className="micro accent">Days 15–30 · 16 deeper sessions</p>
            <h2 className="section-title">Level 2: Presence &amp; Mastery</h2>
          </div>
          <span className="level2-badge">{level2Open ? `${level2DoneCount} / 16` : "Preview"}</span>
        </div>
        <p className="muted">
          {level2Open
            ? "Storytelling arcs, group gravity, playful banter, awkwardness recovery, and calm leadership — same 16-min or 5-min Quick Mode."
            : "Unlocks automatically after Day 14. Tap any day below to preview what is waiting."}
        </p>
        {LEVEL2_PHASES.map((phase) => (
          <div key={phase.phase} className="stack">
            <p className="micro">Phase {phase.phase} · {phase.title}</p>
            {LEVEL2_CURRICULUM.filter((d) => d.phase === phase.phase).map((day) => {
              const locked = !level2Open || day.day > state.unlockedDay;
              const complete = Boolean(state.completedDays[String(day.day)]);
              const isSelected = selected === day.day;
              return (
                <div key={day.day} className="stack">
                  <button
                    className={`map-day ${locked ? "locked" : ""} ${day.day === state.currentDay ? "current" : ""}`}
                    onClick={() => onSelect(isSelected ? null : day.day)}
                    data-level2-day={String(day.day)}
                  >
                    <div className="spread">
                      <span className="card-title">
                        Day {day.day}: {day.title}
                      </span>
                      <span className="caption">
                        {!level2Open ? "Preview" : locked ? "Locked" : complete ? "Complete" : "Open"}
                      </span>
                    </div>
                    <p className="caption">{day.subtitle}</p>
                  </button>
                  {isSelected ? (
                    <div className="card stack" data-level2-preview={String(day.day)}>
                      <p className="caption">{day.whyItMatters}</p>
                      <ul className="level2-preview-list caption">
                        {day.fullBlocks.map((b) => (
                          <li key={b.id}>
                            {b.title} ({b.minutes} min)
                          </li>
                        ))}
                      </ul>
                      <p className="caption">
                        <strong>Real-world rep:</strong> {day.liveMicroRep}
                      </p>
                      {locked ? (
                        <p className="micro">
                          {!level2Open
                            ? "Complete Day 14 to unlock Level 2."
                            : `Complete Day ${day.day - 1} to unlock.`}
                        </p>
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
        ))}
      </div>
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
  labTab: "voice" | "camera" | "pacer" | "coach";
  setLabTab: (tab: "voice" | "camera" | "pacer" | "coach") => void;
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
        <button aria-pressed={labTab === "pacer"} onClick={() => setLabTab("pacer")}>
          Pacer
        </button>
        <button aria-pressed={labTab === "coach"} onClick={() => setLabTab("coach")}>
          Coach
        </button>
      </div>
      {labTab === "voice" ? <VoiceLab day={day} onSaved={onTakeSaved} /> : null}
      {labTab === "camera" ? <CameraLab day={day} onSaved={(take) => onTakeSaved(take)} /> : null}
      {labTab === "pacer" ? (
        <BreathingPacer
          title="Breathing & pause pacer"
          subtitle="4-4-6 slow rhythm · open anytime before a date, call, or conversation"
        />
      ) : null}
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
  onRetakeDecode,
  onOpenDecodeHub,
  onOpenDecodeDeck,
  onOpenCredits,
  onShareMilestone,
}: {
  state: AppState;
  streak: number;
  compareUrls: { day1?: string; day1Kind?: "audio" | "video"; day14?: string; day30?: string };
  onOpenDecode: () => void;
  onRetakeDecode: () => void;
  onOpenDecodeHub: () => void;
  onOpenDecodeDeck: (deckId: string) => void;
  onOpenCredits: () => void;
  onShareMilestone: (day: MilestoneDay) => void;
}) {
  const decode = state.decode ?? defaultDecode();
  const decodeLib = state.decodeLibrary ?? defaultDecodeLibrary();
  const decodeOverall = overallDecodeStats(decodeLib);
  const sprintCompleted = SPRINT_CURRICULUM.filter((d) => Boolean(state.completedDays[String(d.day)])).length;
  const level2Completed = LEVEL2_CURRICULUM.filter((d) => Boolean(state.completedDays[String(d.day)])).length;
  const level2Open = isLevel2Unlocked(state);
  const blocks = Object.values(state.completedBlockIdsByDay).reduce((sum, ids) => sum + ids.length, 0);
  const milestones = earnedMilestones(state);
  return (
    <div className="stack">
      <h1 className="screen-title">Progress</h1>
      {decode.card ? (
        <DecodeCardView
          decode={decode}
          library={decodeLib}
          compact
          onOpenHub={onOpenDecodeHub}
          onRetake={onRetakeDecode}
          onOpenDeck={onOpenDecodeDeck}
        />
      ) : (
        <div className="card stack">
          <p className="micro">Decode Charisma</p>
          <p className="caption">Your Personal Charisma Decode Card appears here after the 3-minute warmup.</p>
          <div className="row decode-card-footer">
            <button className="btn primary grow" onClick={onOpenDecode}>
              {decode.status === "paused" || decode.status === "in_progress" ? "Resume Warmup" : "Start 3-min Warmup"}
            </button>
            <button className="btn" onClick={onOpenDecodeHub}>
              Decode Hub
            </button>
          </div>
        </div>
      )}
      <div className="card">
        <p className="micro">Never miss twice</p>
        <p className="card-title">{streak} day streak</p>
        <p className="caption">{streakHint({ streakCount: state.streakCount, lastShowUpDate: state.lastShowUpDate, showUpDates: state.showUpDates })}</p>
      </div>
      <ShowUpRhythm state={state} />
      <div className="card">
        <p>14-Day Sprint: {sprintCompleted} / {SPRINT_DAYS}</p>
        {level2Open || level2Completed > 0 ? <p>Level 2 (Days 15–30): {level2Completed} / 16</p> : null}
        <p>Blocks complete: {blocks}</p>
        <p>Quick Mode days: {state.quickModeCompletedDays.length}</p>
        <p>Dating &amp; 1-on-1 pack: {Object.keys(state.datingPack?.completedSessions ?? {}).length} / 7</p>
        <p>
          Decode Library: {decodeOverall.seenCount} / {decodeOverall.totalScenarios}
          {decodeOverall.accuracyPct !== null ? ` (${decodeOverall.accuracyPct}% accuracy)` : ""}
        </p>
        <p className="caption">Last practice: {state.lastShowUpDate ?? "Not yet"}</p>
      </div>
      <GrowthArc state={state} compareUrls={compareUrls} />
      <div className="card stack" data-milestones-card="true">
        <div className="spread">
          <div>
            <p className="micro accent">Milestones · Days 7, 14 &amp; 30</p>
            <p className="card-title">Calm checkpoints</p>
          </div>
          <span className="caption">{milestones.length} / 3 earned</span>
        </div>
        {milestones.length === 0 ? (
          <p className="caption">
            Finish Day 7, Day 14, or Day 30 to unlock your personal before-and-after milestone card (opt-in, rendered locally).
          </p>
        ) : (
          <div className="stack">
            {milestones.map((day) => {
              const summary = buildMilestoneSummary(state, day);
              return (
                <div key={day} className="win-item stack" data-earned-milestone={String(day)}>
                  <div className="spread">
                    <span className="micro accent">{summary.kicker}</span>
                    <button className="btn ghost" onClick={() => onShareMilestone(day)}>
                      Share card
                    </button>
                  </div>
                  <p className="caption">{summary.beforeAfterLine}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <div className="card stack" data-wins-list="true">
        <div className="spread">
          <div>
            <p className="micro accent">Daily One Wins</p>
            <p className="card-title">Your wins</p>
          </div>
          <span className="caption">{(state.wins ?? []).length} saved</span>
        </div>
        {(state.wins ?? []).length === 0 ? (
          <p className="caption">Finish a day or Dating Pack session and your daily One Win cards will collect here.</p>
        ) : (
          <div className="wins-scroll stack">
            {(state.wins ?? []).map((item) => (
              <div key={item.id} className="win-item stack">
                <div className="spread">
                  <span className="micro accent">{item.title}</span>
                  <span className="caption">{item.date}</span>
                </div>
                <p>{item.metricWin}</p>
                {item.note ? <p className="win-user-note">“{item.note}”</p> : null}
                {item.metrics && item.metrics.length > 0 ? (
                  <div className="win-chips">
                    {item.metrics.map((chip) => (
                      <span key={chip} className="win-chip">{chip}</span>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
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
      <button className="btn" onClick={onOpenCredits}>
        Credits &amp; Open Sources
      </button>
    </div>
  );
}

/**
 * Show-Up Rhythm: one dot per sprint day (14). A dot fills on each day you practiced, in order.
 * Days not practiced yet stay neutral — never red, no missed-day markers.
 */
function ShowUpRhythm({ state }: { state: AppState }) {
  const practiced = new Set(state.showUpDates);
  for (const completion of Object.values(state.completedDays)) {
    const d = new Date(completion.completedAt);
    if (!Number.isNaN(d.getTime())) practiced.add(localDateKey(d));
  }
  const filled = Math.min(14, practiced.size);
  const today = localDateKey();
  const showedToday = practiced.has(today);
  return (
    <div className="card stack rhythm">
      <div className="spread">
        <p className="card-title">Show-up rhythm</p>
        <span className="caption">{filled} of 14 days</span>
      </div>
      <div className="rhythm-dots" role="img" aria-label={filled + " of 14 practice days shown up"}>
        {Array.from({ length: 14 }, (_, index) => (
          <span key={index} className={`rhythm-dot ${index < filled ? "on" : ""} ${index === filled && !showedToday ? "next" : ""}`}>
            <span className="rhythm-num">{index + 1}</span>
          </span>
        ))}
      </div>
      <p className="caption">
        {filled === 0
          ? "Each day you practice fills a dot. Quick Mode counts."
          : showedToday
            ? "You showed up today. Rest days stay neutral — no catching up required."
            : "Each day you practice fills the next dot. Rest days stay neutral."}
      </p>
    </div>
  );
}
