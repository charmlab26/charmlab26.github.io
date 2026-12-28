import raw from "@/data/decode-library.json";
import { localDateKey, parseDateKey } from "./dates";
import type {
  CreditSource,
  DecodeCard,
  DecodeChoiceOption,
  DecodeFriction,
  DecodeGoal,
  DecodeLibraryDeck,
  DecodeLibraryScenario,
  DecodeLibraryState,
  DecodeRankOption,
  DecodeRunState,
  ScenarioHistoryEntry,
} from "./types";

type JsonLibrary = {
  version: number;
  totalDecks: number;
  totalScenarios: number;
  licenseNote: string;
  decks: DecodeLibraryDeck[];
};

const library = raw as JsonLibrary;

export const DECODE_DECKS: DecodeLibraryDeck[] = library.decks;
export const ALL_DECODE_SCENARIOS: DecodeLibraryScenario[] = DECODE_DECKS.flatMap((d) => d.scenarios);
export const DAILY_DECODE_COUNT = 3;

export const DECODE_EXTRA_CREDITS: CreditSource[] = [
  {
    id: "carnegie-esenwein-1915",
    title: "The Art of Public Speaking (1915)",
    author: "Dale Carnegie & J. Berg Esenwein",
    url: "https://www.gutenberg.org/ebooks/16317",
    license: "Public Domain (US)",
    licenseUrl: "https://www.gutenberg.org/ebooks/16317",
    attribution: "Public domain in the USA (1915 edition; distinct from later copyrighted works). Ideas on pause, pitch, pace, and vocal clarity inspired original Decode scenarios.",
    usedIn: "Decode Library (Voice & pacing, Group & workplace presence)",
  },
  {
    id: "guskaroska-2024",
    title: "Teaching Pronunciation with Confidence",
    author: "Guskaroska, Zawadzki, Levis et al. (Iowa State University, 2024)",
    url: "https://iastate.pressbooks.pub/teachingpronunciation/",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
    attribution: "Licensed under CC BY 4.0 (except where otherwise noted). Intonation, stress, and vocal prominence concepts inspired original voice-signal scenarios.",
    usedIn: "Decode Library (Voice & pacing)",
  },
  {
    id: "saylor-bus210",
    title: "BUS210: Business Communication",
    author: "Saylor Academy",
    url: "https://learn.saylor.org/course/bus210",
    license: "CC BY 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
    attribution: "Saylor-authored pages licensed under CC BY 3.0. Workplace clarity, concise updates, and constructive assertiveness concepts inspired original group scenarios.",
    usedIn: "Decode Library (Group & workplace presence)",
  },
];

export function getDecodeDeck(deckId: string): DecodeLibraryDeck | undefined {
  return DECODE_DECKS.find((d) => d.id === deckId);
}

export function getDecodeScenario(scenarioId: string): DecodeLibraryScenario | undefined {
  return ALL_DECODE_SCENARIOS.find((s) => s.id === scenarioId);
}

export function isRankOption(opt: DecodeChoiceOption | DecodeRankOption): opt is DecodeRankOption {
  return "rank" in opt;
}

export function addDays(dateKey: string, delta: number): string {
  const date = parseDateKey(dateKey);
  date.setDate(date.getDate() + delta);
  return localDateKey(date);
}

export type DecodePersonalization = {
  recommendedDeckIds: string[];
  matchingDays: number[];
  whatItMeans: string;
  whatToPractice: string;
};

const FRICTION_PRIMARY_DECK: Record<DecodeFriction, string> = {
  rushing: "voice-pacing",
  blank: "listening-followups",
  stiff: "body-signals",
  groups: "group-workplace",
};

const FRICTION_FALLBACK_DECK: Record<DecodeFriction, string> = {
  rushing: "warmth-presence",
  blank: "first-impressions",
  stiff: "humor-recovery",
  groups: "voice-pacing",
};

const GOAL_DECK: Record<DecodeGoal, string> = {
  dating: "dating-texting",
  confidence: "first-impressions",
  work: "group-workplace",
};

const FRICTION_DAYS: Record<DecodeFriction, number[]> = {
  rushing: [2, 3, 4],
  blank: [5, 6, 7],
  stiff: [5, 6, 7, 9],
  groups: [8, 9, 10, 11],
};

const FRICTION_MEANING: Record<DecodeFriction, string> = {
  rushing: "Your warmth is already there, but fast pacing or filler words can blur your Presence before your words land.",
  blank: "Running out of things to say usually means you feel pressure to perform—shifting to curious follow-ups takes that weight off.",
  stiff: "Coming across too polite or stiff usually means you hold back warmth signals like relaxed gaze, smile timing, and playful phrasing.",
  groups: "Losing the room in groups happens when your energy stays small; one unhurried sentence and inviting others in changes the whole dynamic.",
};

const GOAL_PRACTICE: Record<DecodeGoal, string> = {
  dating: "Your Daily Decode weights 1-on-1 chemistry and texting reads alongside your core lever.",
  confidence: "Your Daily Decode weights effortless openers and everyday social ease alongside your core lever.",
  work: "Your Daily Decode weights concise group updates and calm workplace presence alongside your core lever.",
};

export function getDecodePersonalization(card: DecodeCard | null): DecodePersonalization {
  if (!card) {
    return {
      recommendedDeckIds: ["warmth-presence", "listening-followups"],
      matchingDays: [],
      whatItMeans: "Take the 3-minute Decode warmup to pinpoint your #1 charisma lever.",
      whatToPractice: "Start with Warmth vs. Presence or your 2-minute Daily Decode.",
    };
  }
  const primary = FRICTION_PRIMARY_DECK[card.friction];
  const goalDeck = GOAL_DECK[card.goal];
  const secondary = goalDeck !== primary ? goalDeck : FRICTION_FALLBACK_DECK[card.friction];
  const primaryTitle = getDecodeDeck(primary)?.title ?? primary;
  const secondaryTitle = getDecodeDeck(secondary)?.title ?? secondary;
  return {
    recommendedDeckIds: [primary, secondary],
    matchingDays: FRICTION_DAYS[card.friction],
    whatItMeans: FRICTION_MEANING[card.friction],
    whatToPractice: `Start with ${primaryTitle} and ${secondaryTitle}. ${GOAL_PRACTICE[card.goal]}`,
  };
}

export function defaultDecodeLibrary(): DecodeLibraryState {
  return {
    open: false,
    returnTab: "today",
    activeRun: null,
    daily: null,
    deckRuns: {},
    history: {},
    dailyCompletedDates: [],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function normalizeRun(rawRun: unknown): DecodeRunState | null {
  if (!isRecord(rawRun)) return null;
  const kind = rawRun.kind === "daily" || rawRun.kind === "deck" ? rawRun.kind : null;
  if (!kind) return null;
  const scenarioIds = Array.isArray(rawRun.scenarioIds)
    ? rawRun.scenarioIds.filter((id): id is string => typeof id === "string" && Boolean(getDecodeScenario(id)))
    : [];
  if (scenarioIds.length === 0) return null;
  const answers: Record<string, string> = {};
  if (isRecord(rawRun.answers)) {
    for (const [k, v] of Object.entries(rawRun.answers)) {
      if (typeof v === "string") answers[k] = v;
    }
  }
  const results: Record<string, boolean> = {};
  if (isRecord(rawRun.results)) {
    for (const [k, v] of Object.entries(rawRun.results)) {
      if (typeof v === "boolean") results[k] = v;
    }
  }
  const rawIndex = Number(rawRun.index);
  const index = Number.isFinite(rawIndex) ? Math.min(scenarioIds.length, Math.max(0, Math.round(rawIndex))) : 0;
  return {
    kind,
    deckId: typeof rawRun.deckId === "string" ? rawRun.deckId : null,
    date: typeof rawRun.date === "string" ? rawRun.date : localDateKey(),
    scenarioIds,
    index,
    answers,
    results,
    completed: Boolean(rawRun.completed),
  };
}

export function normalizeDecodeLibrary(rawValue: unknown): DecodeLibraryState {
  const base = defaultDecodeLibrary();
  if (!isRecord(rawValue)) return base;

  const history: Record<string, ScenarioHistoryEntry> = {};
  if (isRecord(rawValue.history)) {
    for (const [id, entry] of Object.entries(rawValue.history)) {
      if (!getDecodeScenario(id) || !isRecord(entry)) continue;
      const attempts = Number(entry.attempts);
      const correct = Number(entry.correct);
      const streak = Number(entry.streak);
      history[id] = {
        attempts: Number.isFinite(attempts) ? Math.max(0, Math.round(attempts)) : 0,
        correct: Number.isFinite(correct) ? Math.max(0, Math.round(correct)) : 0,
        lastResult: entry.lastResult === "right" ? "right" : "wrong",
        lastSeenDate: typeof entry.lastSeenDate === "string" ? entry.lastSeenDate : localDateKey(),
        nextReviewDate: typeof entry.nextReviewDate === "string" ? entry.nextReviewDate : localDateKey(),
        streak: Number.isFinite(streak) ? Math.max(0, Math.round(streak)) : 0,
      };
    }
  }

  const deckRuns: Record<string, DecodeRunState> = {};
  if (isRecord(rawValue.deckRuns)) {
    for (const [deckId, run] of Object.entries(rawValue.deckRuns)) {
      const normalized = normalizeRun(run);
      if (normalized && getDecodeDeck(deckId)) {
        deckRuns[deckId] = normalized;
      }
    }
  }

  const dailyCompletedDates = Array.isArray(rawValue.dailyCompletedDates)
    ? rawValue.dailyCompletedDates.filter((d): d is string => typeof d === "string")
    : [];

  return {
    open: Boolean(rawValue.open),
    returnTab: rawValue.returnTab === "progress" ? "progress" : "today",
    activeRun: normalizeRun(rawValue.activeRun),
    daily: normalizeRun(rawValue.daily),
    deckRuns,
    history,
    dailyCompletedDates,
  };
}

export function evaluateScenarioAnswer(scenario: DecodeLibraryScenario, answer: string): boolean {
  if (scenario.format === "rank") {
    const picked = answer.split(",").filter(Boolean);
    if (picked.length !== scenario.options.length) return false;
    const expected = [...scenario.options]
      .filter(isRankOption)
      .sort((a, b) => a.rank - b.rank)
      .map((o) => o.id);
    return expected.length === picked.length && expected.every((id, i) => picked[i] === id);
  }
  const chosen = scenario.options.find((o) => o.id === answer);
  return Boolean(chosen && !isRankOption(chosen) && chosen.correct);
}

export function recordScenarioAttempt(
  history: Record<string, ScenarioHistoryEntry>,
  scenarioId: string,
  isCorrect: boolean,
  today = localDateKey(),
): Record<string, ScenarioHistoryEntry> {
  const prev = history[scenarioId];
  const streak = isCorrect ? (prev?.streak ?? 0) + 1 : 0;
  const intervalDays = !isCorrect ? 1 : streak === 1 ? 3 : streak === 2 ? 7 : 14;
  return {
    ...history,
    [scenarioId]: {
      attempts: (prev?.attempts ?? 0) + 1,
      correct: (prev?.correct ?? 0) + (isCorrect ? 1 : 0),
      lastResult: isCorrect ? "right" : "wrong",
      lastSeenDate: today,
      nextReviewDate: addDays(today, intervalDays),
      streak,
    },
  };
}

/**
 * Builds a 3-scenario Daily Decode set:
 * 1. Due spaced-repetition reviews (missed scenarios first).
 * 2. Unseen scenarios weighted toward the user's Decode Card recommended decks (up to 2 from recommended, 1 variety).
 * 3. Oldest-seen fallback once all 48 have been seen.
 */
export function buildDailyDecode(
  lib: DecodeLibraryState,
  card: DecodeCard | null,
  today = localDateKey(),
): DecodeRunState {
  const { recommendedDeckIds } = getDecodePersonalization(card);
  const recSet = new Set(recommendedDeckIds);
  const picked: string[] = [];
  const pickedSet = new Set<string>();

  const add = (id: string) => {
    if (picked.length < DAILY_DECODE_COUNT && !pickedSet.has(id)) {
      picked.push(id);
      pickedSet.add(id);
    }
  };

  // 1. Due review scenarios (missed ones first, then earliest nextReviewDate)
  const due = ALL_DECODE_SCENARIOS.filter((s) => {
    const h = lib.history[s.id];
    return h && h.nextReviewDate <= today;
  }).sort((a, b) => {
    const ha = lib.history[a.id];
    const hb = lib.history[b.id];
    if (ha.lastResult !== hb.lastResult) return ha.lastResult === "wrong" ? -1 : 1;
    return ha.nextReviewDate.localeCompare(hb.nextReviewDate);
  });
  for (const s of due) add(s.id);

  // 2. Unseen scenarios weighted by Decode Card recommendations
  const unseenRec = ALL_DECODE_SCENARIOS.filter((s) => !lib.history[s.id] && recSet.has(s.deckId));
  const unseenOther = ALL_DECODE_SCENARIOS.filter((s) => !lib.history[s.id] && !recSet.has(s.deckId));

  // Take up to 2 from recommended decks (preserving primary deck first)
  unseenRec.sort((a, b) => recommendedDeckIds.indexOf(a.deckId) - recommendedDeckIds.indexOf(b.deckId));
  let recAdded = 0;
  for (const s of unseenRec) {
    if (picked.length >= DAILY_DECODE_COUNT || recAdded >= 2) break;
    add(s.id);
    recAdded += 1;
  }
  // Fill remaining with variety from other decks, then any leftover recommended
  for (const s of unseenOther) add(s.id);
  for (const s of unseenRec) add(s.id);

  // 3. Fallback: oldest seen scenarios (preferring recommended decks on ties)
  if (picked.length < DAILY_DECODE_COUNT) {
    const oldest = [...ALL_DECODE_SCENARIOS]
      .filter((s) => !pickedSet.has(s.id))
      .sort((a, b) => {
        const ha = lib.history[a.id];
        const hb = lib.history[b.id];
        const cmp = (ha?.lastSeenDate ?? "").localeCompare(hb?.lastSeenDate ?? "");
        if (cmp !== 0) return cmp;
        return (recSet.has(b.deckId) ? 1 : 0) - (recSet.has(a.deckId) ? 1 : 0);
      });
    for (const s of oldest) add(s.id);
  }

  return {
    kind: "daily",
    deckId: null,
    date: today,
    scenarioIds: picked,
    index: 0,
    answers: {},
    results: {},
    completed: false,
  };
}

export function ensureDailyDecode(
  lib: DecodeLibraryState,
  card: DecodeCard | null,
  today = localDateKey(),
): DecodeRunState {
  if (lib.daily && lib.daily.date === today && lib.daily.scenarioIds.length > 0) {
    return lib.daily;
  }
  return buildDailyDecode(lib, card, today);
}

export function refreshDailyIfUnstarted(
  lib: DecodeLibraryState,
  card: DecodeCard | null,
  today = localDateKey(),
): DecodeLibraryState {
  if (!lib.daily || lib.daily.date !== today || Object.keys(lib.daily.answers).length === 0) {
    const nextDaily = buildDailyDecode(lib, card, today);
    const nextActive =
      lib.activeRun?.kind === "daily" && Object.keys(lib.activeRun.answers).length === 0
        ? nextDaily
        : lib.activeRun;
    return { ...lib, daily: nextDaily, activeRun: nextActive };
  }
  return lib;
}

export function createDeckRun(deckId: string, today = localDateKey()): DecodeRunState {
  const deck = getDecodeDeck(deckId) ?? DECODE_DECKS[0];
  return {
    kind: "deck",
    deckId: deck.id,
    date: today,
    scenarioIds: deck.scenarios.map((s) => s.id),
    index: 0,
    answers: {},
    results: {},
    completed: false,
  };
}

export type DeckStats = {
  deckId: string;
  title: string;
  shortTitle: string;
  total: number;
  seenCount: number;
  activeAnswered: number;
  attempts: number;
  correct: number;
  accuracyPct: number | null;
  inProgress: boolean;
  completed: boolean;
};

export function deckStats(lib: DecodeLibraryState, deckId: string): DeckStats {
  const deck = getDecodeDeck(deckId) ?? DECODE_DECKS[0];
  let seenCount = 0;
  let attempts = 0;
  let correct = 0;
  for (const s of deck.scenarios) {
    const h = lib.history[s.id];
    if (h && h.attempts > 0) {
      seenCount += 1;
      attempts += h.attempts;
      correct += h.correct;
    }
  }
  const savedRun = lib.deckRuns[deck.id];
  const activeAnswered = savedRun ? Object.keys(savedRun.answers).length : 0;
  const inProgress = Boolean(savedRun && !savedRun.completed && activeAnswered > 0);
  const completed = seenCount >= deck.scenarios.length;
  return {
    deckId: deck.id,
    title: deck.title,
    shortTitle: deck.shortTitle,
    total: deck.scenarios.length,
    seenCount,
    activeAnswered,
    attempts,
    correct,
    accuracyPct: attempts > 0 ? Math.round((correct / attempts) * 100) : null,
    inProgress,
    completed,
  };
}

export function overallDecodeStats(lib: DecodeLibraryState, today = localDateKey()) {
  let seenCount = 0;
  let totalAttempts = 0;
  let totalCorrect = 0;
  let dueReviewCount = 0;
  for (const s of ALL_DECODE_SCENARIOS) {
    const h = lib.history[s.id];
    if (h && h.attempts > 0) {
      seenCount += 1;
      totalAttempts += h.attempts;
      totalCorrect += h.correct;
      if (h.nextReviewDate <= today) dueReviewCount += 1;
    }
  }
  return {
    totalScenarios: ALL_DECODE_SCENARIOS.length,
    seenCount,
    totalAttempts,
    totalCorrect,
    accuracyPct: totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null,
    dueReviewCount,
  };
}
