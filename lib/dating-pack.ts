import raw from "@/data/dating-pack.json";
import type {
  CreditSource,
  DatingPackState,
  DayCompletion,
  PackBlock,
  PackSessionPlan,
  PackSessionState,
  SessionMode,
} from "./types";

type JsonPack = {
  packId: string;
  title: string;
  subtitle: string;
  unlockedAnytime: boolean;
  fullMinutes: number;
  quickMinutes: number;
  credits: CreditSource[];
  sessions: PackSessionPlan[];
};

const pack = raw as JsonPack;

export const DATING_PACK_META = {
  packId: pack.packId,
  title: pack.title,
  subtitle: pack.subtitle,
  fullMinutes: pack.fullMinutes,
  quickMinutes: pack.quickMinutes,
};

export const DATING_PACK_SESSIONS: PackSessionPlan[] = pack.sessions;
export const CREDITS_SOURCES: CreditSource[] = pack.credits;

export function getPackSession(sessionId: number): PackSessionPlan {
  return DATING_PACK_SESSIONS.find((s) => s.id === sessionId) ?? DATING_PACK_SESSIONS[0];
}

export function packBlocksFor(sessionId: number, mode: SessionMode): PackBlock[] {
  const session = getPackSession(sessionId);
  return mode === "quick" ? session.quickBlocks : session.fullBlocks;
}

export function defaultDatingPack(): DatingPackState {
  return {
    open: false,
    preferredMode: "full",
    activeSession: null,
    completedSessions: {},
    completedBlockIdsBySession: {},
    quickModeCompletedSessions: [],
    liveMicroRepDone: {},
    decodeAnswers: {},
    videoChecklist: {},
    sessionComplete: null,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function normalizeDatingPack(value: unknown): DatingPackState {
  const base = defaultDatingPack();
  if (!isRecord(value)) return base;

  const preferredMode: SessionMode = value.preferredMode === "quick" ? "quick" : "full";
  const open = Boolean(value.open);
  const completedSessions = isRecord(value.completedSessions)
    ? (value.completedSessions as Record<string, DayCompletion>)
    : {};
  const completedBlockIdsBySession = isRecord(value.completedBlockIdsBySession)
    ? (value.completedBlockIdsBySession as Record<string, string[]>)
    : {};
  const quickModeCompletedSessions = Array.isArray(value.quickModeCompletedSessions)
    ? value.quickModeCompletedSessions.filter((n): n is number => typeof n === "number")
    : [];
  const liveMicroRepDone = isRecord(value.liveMicroRepDone)
    ? (value.liveMicroRepDone as Record<string, boolean>)
    : {};
  const decodeAnswers = isRecord(value.decodeAnswers)
    ? (value.decodeAnswers as Record<string, string>)
    : {};
  const videoChecklist = isRecord(value.videoChecklist)
    ? (value.videoChecklist as Record<string, boolean>)
    : {};

  let activeSession: PackSessionState | null = null;
  if (isRecord(value.activeSession)) {
    const rawS = value.activeSession;
    const sessionId = Number(rawS.sessionId);
    const mode: SessionMode = rawS.mode === "quick" ? "quick" : "full";
    if (Number.isFinite(sessionId) && sessionId >= 1 && sessionId <= DATING_PACK_SESSIONS.length) {
      const blocks = packBlocksFor(sessionId, mode);
      const blockId =
        typeof rawS.blockId === "string" && blocks.some((b) => b.id === rawS.blockId)
          ? rawS.blockId
          : blocks[0].id;
      const matched = blocks.find((b) => b.id === blockId) ?? blocks[0];
      const remainingSeconds =
        typeof rawS.remainingSeconds === "number" && Number.isFinite(rawS.remainingSeconds)
          ? Math.max(0, rawS.remainingSeconds)
          : matched.seconds;
      const elapsedSeconds =
        typeof rawS.elapsedSeconds === "number" && Number.isFinite(rawS.elapsedSeconds)
          ? Math.max(0, rawS.elapsedSeconds)
          : 0;
      activeSession = {
        sessionId,
        mode,
        blockId,
        remainingSeconds,
        elapsedSeconds,
        running: false,
        completedBlockIds: Array.isArray(rawS.completedBlockIds)
          ? rawS.completedBlockIds.filter((id): id is string => typeof id === "string")
          : [],
        startedAt: typeof rawS.startedAt === "string" ? rawS.startedAt : new Date().toISOString(),
      };
    }
  }

  let sessionComplete = null;
  if (
    isRecord(value.sessionComplete) &&
    typeof value.sessionComplete.sessionId === "number" &&
    typeof value.sessionComplete.date === "string" &&
    typeof value.sessionComplete.win === "string"
  ) {
    sessionComplete = {
      sessionId: value.sessionComplete.sessionId,
      date: value.sessionComplete.date,
      win: value.sessionComplete.win,
      dismissed: Boolean(value.sessionComplete.dismissed),
    };
  }

  return {
    open,
    preferredMode,
    activeSession,
    completedSessions,
    completedBlockIdsBySession,
    quickModeCompletedSessions,
    liveMicroRepDone,
    decodeAnswers,
    videoChecklist,
    sessionComplete,
  };
}

export function createPackSession(
  sessionId: number,
  mode: SessionMode,
  blockId: string,
  remainingSeconds: number,
  completedBlockIds: string[] = [],
): PackSessionState {
  return {
    sessionId,
    mode,
    blockId,
    remainingSeconds,
    elapsedSeconds: 0,
    running: true,
    completedBlockIds,
    startedAt: new Date().toISOString(),
  };
}

export function packBlocksDone(packState: DatingPackState, sessionId: number): string[] {
  return packState.completedBlockIdsBySession[String(sessionId)] ?? [];
}

export function packWin(packState: DatingPackState, sessionId: number): string {
  const plan = getPackSession(sessionId);
  if (packState.quickModeCompletedSessions.includes(sessionId)) {
    return "You showed up with 5-minute Quick Mode and finished " + plan.title + ".";
  }
  return plan.winLine;
}
