import { localDateKey } from "./dates";
import { applyShowUp, visibleStreak } from "./streak";
import { defaultDecode, normalizeDecode } from "./decode";
import { defaultDatingPack, normalizeDatingPack } from "./dating-pack";
import { defaultDecodeLibrary, normalizeDecodeLibrary } from "./decode-library";
import type { AppState, BaselineTakeMetrics, MotionPreference, OneWinEntry, PracticeCheckin, SessionMode, SessionState, ThemePreference, UserPreferences } from "./types";

export const STORAGE_KEY = "charmlab.v1";

export const CHECKLIST_KEYS = {
  currentDay: "charmlab.currentDay",
  activeBlock: "charmlab.activeBlock",
  remainingSeconds: "charmlab.remainingSeconds",
  elapsedSeconds: "charmlab.currentBlockElapsedSeconds",
  completedBlocks: "charmlab.completedBlocks",
  completedDays: "charmlab.completedDays",
  lastShowUpDate: "charmlab.lastShowUpDate",
  streakCount: "charmlab.streakCount",
  mode: "charmlab.mode",
} as const;

export function defaultState(): AppState {
  return {
    version: 1,
    theme: "dark",
    currentDay: 1,
    unlockedDay: 1,
    preferredMode: "full",
    session: null,
    completedDays: {},
    completedBlockIdsByDay: {},
    quickModeCompletedDays: [],
    liveMicroRepDone: {},
    quickShowUps: [],
    showUpDates: [],
    streakCount: 0,
    lastShowUpDate: null,
    scorecards: [],
    takes: [],
    day1TakeId: null,
    day7TakeId: null,
    day14TakeId: null,
    day30TakeId: null,
    lastLabMetrics: null,
    lastTranscript: "",
    day14Recorded: false,
    day30Recorded: false,
    decode: defaultDecode(),
    datingPack: defaultDatingPack(),
    decodeLibrary: defaultDecodeLibrary(),
    wins: [],
    preferences: defaultPreferences(),
    installPromptDismissed: false,
    introSeen: false,
    baselineDeferred: false,
    baselineMetrics: null,
    practiceCheckins: {},
  };
}

export function defaultPreferences(): UserPreferences {
  return {
    sound: false,
    haptics: true,
    motion: "system",
  };
}

export function normalizePreferences(raw: unknown): UserPreferences {
  const base = defaultPreferences();
  if (!isRecord(raw)) return base;
  const motion: MotionPreference = raw.motion === "reduce" ? "reduce" : "system";
  return {
    sound: raw.sound === true,
    haptics: typeof raw.haptics === "boolean" ? raw.haptics : true,
    motion,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function normalizeWins(raw: unknown): OneWinEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: OneWinEntry[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    const id = typeof item.id === "string" ? item.id : "";
    const date = typeof item.date === "string" ? item.date : "";
    const createdAt = typeof item.createdAt === "string" ? item.createdAt : new Date().toISOString();
    const source = item.source === "dating" ? "dating" : "sprint";
    const dayOrSession = typeof item.dayOrSession === "number" && Number.isFinite(item.dayOrSession) ? item.dayOrSession : 1;
    const title = typeof item.title === "string" ? item.title : (source === "dating" ? `Dating Session ${dayOrSession}` : `Day ${dayOrSession}`);
    const metricWin = typeof item.metricWin === "string" ? item.metricWin : "";
    const note = typeof item.note === "string" ? item.note : "";
    const metrics = Array.isArray(item.metrics) ? item.metrics.filter((m): m is string => typeof m === "string") : undefined;
    if (!id || (!metricWin && !note)) continue;
    out.push({ id, date, createdAt, source, dayOrSession, title, metricWin, metrics, note });
  }
  return out;
}

export function loadState(): AppState {
  if (typeof window === "undefined") return defaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return hydrateFromChecklist(defaultState());
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!isRecord(parsed) || parsed.version !== 1) return defaultState();
    const normalizedDecode = normalizeDecode(parsed.decode);
    const hasPriorActivity =
      normalizedDecode.status !== "not_started" ||
      (Array.isArray(parsed.showUpDates) && parsed.showUpDates.length > 0) ||
      (isRecord(parsed.completedDays) && Object.keys(parsed.completedDays).length > 0) ||
      (typeof parsed.currentDay === "number" && parsed.currentDay > 1);
    const introSeen = typeof parsed.introSeen === "boolean" ? parsed.introSeen : hasPriorActivity;
    const rawCheckins = isRecord(parsed.practiceCheckins) ? parsed.practiceCheckins : {};
    const practiceCheckins: Record<string, PracticeCheckin> = {};
    for (const [k, v] of Object.entries(rawCheckins)) {
      if (v === "natural" || v === "stiff") practiceCheckins[k] = v;
    }
    const rawMetrics = isRecord(parsed.baselineMetrics) ? parsed.baselineMetrics : null;
    const baselineMetrics: BaselineTakeMetrics | null =
      rawMetrics && typeof rawMetrics.durationSec === "number"
        ? {
            durationSec: rawMetrics.durationSec,
            wpm: typeof rawMetrics.wpm === "number" ? rawMetrics.wpm : null,
            wpmSource: rawMetrics.wpmSource === "transcript" || rawMetrics.wpmSource === "estimate" ? rawMetrics.wpmSource : undefined,
            pauseCount: typeof rawMetrics.pauseCount === "number" ? rawMetrics.pauseCount : 0,
          }
        : null;
    return hydrateFromChecklist({
      ...defaultState(),
      ...parsed,
      version: 1,
      decode: normalizedDecode,
      datingPack: normalizeDatingPack(parsed.datingPack),
      decodeLibrary: normalizeDecodeLibrary(parsed.decodeLibrary),
      wins: normalizeWins(parsed.wins),
      day30TakeId: typeof parsed.day30TakeId === "string" ? parsed.day30TakeId : null,
      day30Recorded: Boolean(parsed.day30Recorded),
      preferences: normalizePreferences(parsed.preferences),
      installPromptDismissed: Boolean(parsed.installPromptDismissed),
      introSeen,
      baselineDeferred: Boolean(parsed.baselineDeferred) && !parsed.day1TakeId,
      baselineMetrics,
      practiceCheckins,
    });
  } catch {
    return defaultState();
  }
}

function hydrateFromChecklist(state: AppState): AppState {
  try {
    const currentDay = Number(window.localStorage.getItem(CHECKLIST_KEYS.currentDay));
    const remaining = window.localStorage.getItem(CHECKLIST_KEYS.remainingSeconds);
    const elapsed = window.localStorage.getItem(CHECKLIST_KEYS.elapsedSeconds);
    const activeBlock = window.localStorage.getItem(CHECKLIST_KEYS.activeBlock);
    if (Number.isFinite(currentDay) && currentDay >= 1) state.currentDay = currentDay;
    if (state.session && remaining != null && remaining !== "") {
      const seconds = Number(remaining);
      if (Number.isFinite(seconds)) state.session.remainingSeconds = seconds;
    }
    if (state.session && elapsed != null && elapsed !== "") {
      const seconds = Number(elapsed);
      if (Number.isFinite(seconds)) state.session.elapsedSeconds = seconds;
    }
    if (state.session && activeBlock) state.session.blockId = activeBlock;
  } catch {
    /* ignore quota / private mode */
  }
  return state;
}

export function saveState(state: AppState): void {
  if (typeof window === "undefined") return;
  const next: AppState = {
    ...state,
    streakCount: visibleStreak({
      streakCount: state.streakCount,
      lastShowUpDate: state.lastShowUpDate,
      showUpDates: state.showUpDates,
    }),
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Private mode / quota exceeded: keep the in-memory session working instead of crashing the save effect.
    return;
  }
  try {
  window.localStorage.setItem(CHECKLIST_KEYS.currentDay, String(next.currentDay));
  window.localStorage.setItem(CHECKLIST_KEYS.activeBlock, next.session?.blockId ?? "");
  window.localStorage.setItem(
    CHECKLIST_KEYS.remainingSeconds,
    String(next.session?.remainingSeconds ?? ""),
  );
  window.localStorage.setItem(
    CHECKLIST_KEYS.elapsedSeconds,
    String(next.session?.elapsedSeconds ?? ""),
  );
  window.localStorage.setItem(CHECKLIST_KEYS.mode, next.session?.mode ?? next.preferredMode);
  window.localStorage.setItem(
    CHECKLIST_KEYS.completedBlocks,
    JSON.stringify(next.session?.completedBlockIds ?? next.completedBlockIdsByDay[String(next.currentDay)] ?? []),
  );
  window.localStorage.setItem(CHECKLIST_KEYS.completedDays, JSON.stringify(Object.keys(next.completedDays)));
  window.localStorage.setItem(CHECKLIST_KEYS.lastShowUpDate, next.lastShowUpDate ?? "");
  window.localStorage.setItem(CHECKLIST_KEYS.streakCount, String(next.streakCount));
  } catch {
    /* checklist mirror is best-effort */
  }
}

export function markShowUp(state: AppState, today = localDateKey()): AppState {
  const streak = applyShowUp(
    {
      streakCount: state.streakCount,
      lastShowUpDate: state.lastShowUpDate,
      showUpDates: state.showUpDates,
    },
    today,
  );
  return { ...state, ...streak };
}

export function createSession(
  day: number,
  mode: SessionMode,
  blockId: string,
  remainingSeconds: number,
  completedBlockIds: string[] = [],
): SessionState {
  return {
    day,
    mode,
    blockId,
    remainingSeconds,
    elapsedSeconds: 0,
    running: true,
    completedBlockIds,
    startedAt: new Date().toISOString(),
    promptRevealed: false,
  };
}

export function setTheme(state: AppState, theme: ThemePreference): AppState {
  return { ...state, theme };
}

export function clearAllStorage(): void {
  if (typeof window === "undefined") return;
  const keys = Object.keys(window.localStorage).filter((key) => key.startsWith("charmlab."));
  for (const key of keys) window.localStorage.removeItem(key);
}

export function dayBlocksDone(state: AppState, day: number): string[] {
  return state.completedBlockIdsByDay[String(day)] ?? [];
}
