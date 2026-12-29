import raw from "@/data/curriculum-14day.json";
import rawLevel2 from "@/data/curriculum-level2.json";
import type { AppState, Block, BlockKind, Checkpoint, CreditSource, DayPlan, JsonBlockMode, LabMode } from "./types";

type JsonBlock = {
  id: string;
  title: string;
  minutes: number;
  mode: JsonBlockMode;
  instructions: string[];
  recording?: boolean;
  recordingLabel?: string;
  prompt?: string;
  promptReveal?: "on_start";
  unrehearsed?: boolean;
  allowRetake?: boolean;
  capturesMetrics?: boolean | string[];
  timing?: "later_today";
};

type JsonQuickStep = {
  title: string;
  minutes: number;
  instructions: string;
};

type JsonDay = {
  day: number;
  phase: number;
  title: string;
  theme: string;
  scienceNote: string;
  blocks: JsonBlock[];
  quickMode5Min: { steps: JsonQuickStep[]; note?: string };
  liveMicroRep: string;
  checkpoint?: Checkpoint;
};

type JsonCurriculum = {
  title: string;
  subtitle: string;
  days: JsonDay[];
  scoringRubric: {
    ratedMetrics: { id: string; label: string; scale: string }[];
    generalCharismaInventory: {
      influence: string[];
      affability: string[];
    };
    comparisonDays: number[];
    progressSummary: string;
  };
};

type JsonLevel2 = {
  title: string;
  subtitle: string;
  unlocksAfterDay: number;
  phases: { phase: number; days: number[]; title: string; goal: string }[];
  credits: CreditSource[];
  days: JsonDay[];
};

const curriculum = raw as JsonCurriculum;
const level2 = rawLevel2 as JsonLevel2;

export const SPRINT_DAYS = 14;
export const TOTAL_DAYS = 30;
export const LEVEL2_PHASES = level2.phases;
export const LEVEL2_CREDITS: CreditSource[] = level2.credits;

function kindFor(mode: JsonBlockMode): BlockKind {
  if (mode === "warmup") return "warmup";
  if (mode === "live") return "world";
  if (mode === "review") return "review";
  if (mode === "lab" || mode === "baseline" || mode === "checkpoint") return "lab";
  return "core";
}

function labModeFor(day: JsonDay): LabMode {
  const recordingBlocks = day.blocks.filter((block) => block.recording);
  if (recordingBlocks.length === 0) return "none";
  const titles = recordingBlocks.map((block) => `${block.title} ${block.mode}`).join(" ").toLowerCase();
  const camera = /camera|eye|face|baseline|checkpoint|story|intro|expression|flow|awkward|tactics|banter|group|authority|framing/.test(titles);
  const voice = /voice|follow|listening|melody|delivery|callback|pacing|pressure|disagree|subtext|free talk/.test(titles);
  if (camera && voice) return "both";
  if (voice) return "voice";
  return "camera";
}

function toBlock(block: JsonBlock, liveMicroRep: string): Block {
  const prompt =
    block.prompt ??
    (block.mode === "live" ? liveMicroRep : block.instructions[block.instructions.length - 1] ?? block.title);
  return {
    id: block.id,
    title: block.title,
    minutes: block.minutes,
    seconds: Math.round(block.minutes * 60),
    kind: kindFor(block.mode),
    mode: block.mode,
    instructions: block.instructions,
    prompt,
    successCue:
      block.mode === "live"
        ? "Check this off after you try it later today."
        : block.unrehearsed
          ? "One unrehearsed take is enough."
          : "Notice one thing that felt easier.",
    recording: Boolean(block.recording),
    recordingLabel: block.recordingLabel,
    promptReveal: block.promptReveal,
    unrehearsed: block.unrehearsed,
    allowRetake: block.allowRetake,
    capturesMetrics: block.capturesMetrics,
    timing: block.timing,
  };
}

function quickBlocks(day: JsonDay): Block[] {
  const kinds: BlockKind[] = ["warmup", "core", "world"];
  const isCheckpoint = day.day === 1 || day.day === 7 || day.day === 14 || day.day === 30;
  const modes: JsonBlockMode[] = ["warmup", isCheckpoint ? "baseline" : "core", "live"];
  return day.quickMode5Min.steps.map((step, index) => ({
    id: `d${day.day}-q${index + 1}`,
    title: step.title,
    minutes: step.minutes,
    seconds: Math.round(step.minutes * 60),
    kind: kinds[index] ?? "core",
    mode: modes[index] ?? "core",
    instructions: [step.instructions],
    prompt: day.checkpoint && index === 1 ? day.checkpoint.prompt : step.instructions,
    successCue: index === 2 ? "Check this off after you try it later today." : "Short and enough.",
    recording: Boolean(day.checkpoint) && index === 1,
    recordingLabel: day.checkpoint?.saveAs,
    promptReveal: day.checkpoint && index === 1 ? "on_start" : undefined,
    unrehearsed: Boolean(day.checkpoint) && index === 1,
    allowRetake: day.checkpoint && index === 1 ? false : undefined,
    timing: index === 2 ? "later_today" : undefined,
  }));
}

function mapDay(day: JsonDay): DayPlan {
  return {
    day: day.day,
    phase: day.phase,
    title: day.title,
    subtitle: day.theme,
    whyItMatters: day.theme,
    researchNote: day.scienceNote,
    labMode: labModeFor(day),
    scorecard: day.checkpoint?.metrics ?? ["warmth_1to5", "eyeContactFeel_1to5"],
    liveMicroRep: day.liveMicroRep,
    fullBlocks: day.blocks.map((block) => toBlock(block, day.liveMicroRep)),
    quickBlocks: quickBlocks(day),
    checkpoint: day.checkpoint,
  };
}

export const PROGRAM = {
  title: curriculum.title,
  subtitle: curriculum.subtitle,
  scoringRubric: curriculum.scoringRubric,
};

export const SPRINT_CURRICULUM: DayPlan[] = curriculum.days.map(mapDay);
export const LEVEL2_CURRICULUM: DayPlan[] = level2.days.map(mapDay);
export const CURRICULUM: DayPlan[] = [...SPRINT_CURRICULUM, ...LEVEL2_CURRICULUM];

export function isLevel2Unlocked(state: Pick<AppState, "completedDays" | "unlockedDay">): boolean {
  return Boolean(state.completedDays["14"]) || state.unlockedDay >= 15;
}

export function getDay(dayNumber: number): DayPlan {
  const plan = CURRICULUM.find((item) => item.day === dayNumber);
  if (!plan) throw new Error(`Unknown day ${dayNumber}`);
  return plan;
}

export function blocksFor(dayNumber: number, mode: "full" | "quick"): Block[] {
  const plan = getDay(dayNumber);
  return mode === "quick" ? plan.quickBlocks : plan.fullBlocks;
}

export function totalMinutes(blocks: Block[]): number {
  return blocks.reduce((sum, item) => sum + item.minutes, 0);
}

export const GCI_ITEMS = [
  ...curriculum.scoringRubric.generalCharismaInventory.influence.map((label) => ({
    id: label,
    group: "influence" as const,
    label,
  })),
  ...curriculum.scoringRubric.generalCharismaInventory.affability.map((label) => ({
    id: label,
    group: "affability" as const,
    label,
  })),
];

export const RATED_METRICS = curriculum.scoringRubric.ratedMetrics;
