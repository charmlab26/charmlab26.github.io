import type { DecodeCard, DecodeFriction, DecodeGoal, DecodeState } from "./types";

export const DECODE_STEPS = 6;

export function defaultDecode(): DecodeState {
  return {
    status: "not_started",
    step: 1,
    open: false,
    answers: {},
    friction: null,
    goal: null,
    card: null,
    completedAt: null,
  };
}

const STATUSES = ["not_started", "in_progress", "paused", "completed", "skipped"];
const FRICTIONS: DecodeFriction[] = ["rushing", "blank", "stiff", "groups"];
const GOALS: DecodeGoal[] = ["dating", "confidence", "work"];

/** Safely migrates saved decode progress; older saves without it start fresh. */
export function normalizeDecode(raw: unknown): DecodeState {
  const base = defaultDecode();
  if (typeof raw !== "object" || raw === null) return base;
  const value = raw as Partial<DecodeState>;
  const step = Number(value.step);
  const answers: Record<string, string> = {};
  if (value.answers && typeof value.answers === "object") {
    for (const [key, pick] of Object.entries(value.answers)) {
      if (typeof pick === "string") answers[key] = pick;
    }
  }
  const card =
    value.card &&
    typeof value.card === "object" &&
    FRICTIONS.includes(value.card.friction) &&
    GOALS.includes(value.card.goal)
      ? value.card
      : null;
  return {
    status: STATUSES.includes(value.status as string) ? (value.status as DecodeState["status"]) : base.status,
    step: Number.isFinite(step) ? Math.min(DECODE_STEPS + 1, Math.max(1, Math.round(step))) : 1,
    open: value.open === true,
    answers,
    friction: FRICTIONS.includes(value.friction as DecodeFriction) ? (value.friction as DecodeFriction) : null,
    goal: GOALS.includes(value.goal as DecodeGoal) ? (value.goal as DecodeGoal) : null,
    card,
    completedAt: typeof value.completedAt === "string" ? value.completedAt : null,
  };
}

export type FormulaCell = {
  id: string;
  warmth: "high" | "low";
  presence: "high" | "low";
  label: string;
  decode: string;
};

export const FORMULA_CELLS: FormulaCell[] = [
  {
    id: "hw-lp",
    warmth: "high",
    presence: "low",
    label: "Friendly, forgettable",
    decode: "High Warmth + Low Presence: people like you, but the nerves or rush make you easy to forget.",
  },
  {
    id: "hw-hp",
    warmth: "high",
    presence: "high",
    label: "Magnetic",
    decode: "Warmth + Presence = magnetic. People feel safe and drawn in at the same time.",
  },
  {
    id: "lw-lp",
    warmth: "low",
    presence: "low",
    label: "Checked out",
    decode: "Low Warmth + Low Presence: the other person feels like nobody is really there.",
  },
  {
    id: "lw-hp",
    warmth: "low",
    presence: "high",
    label: "Intimidating",
    decode: "High Presence + Low Warmth = intimidating. Impressive, but people keep their guard up.",
  },
];

export type DecodeOption = {
  id: string;
  text: string;
  tag?: string;
  correct: boolean;
  decode: string;
};

export type ChoiceStep = {
  step: number;
  kicker: string;
  title: string;
  scene: string;
  question: string;
  options: DecodeOption[];
  signal: string;
};

export const CHOICE_STEPS: ChoiceStep[] = [
  {
    step: 2,
    kicker: "Decode #1 · Voice & pacing",
    title: "“How’s your week going?”",
    scene: "Someone asks you this at the start of a 1-on-1.",
    question: "Which reply signals Presence?",
    options: [
      {
        id: "rushed",
        text: "“Um, yeah, it’s been, like, super crazy, you know, just work and stuff, so…”",
        tag: "Rushed, filler-packed",
        correct: false,
        decode: "Rushing plus fillers reads as nervous energy. The words disappear before they land.",
      },
      {
        id: "calm",
        text: "(one calm beat) “Pretty good. Busy, but I got a slow Saturday in.” ↓",
        tag: "1-second pause, voice settles down",
        correct: true,
        decode: "The beat shows you’re not scrambling, and the downward ending sounds settled. That’s Presence.",
      },
      {
        id: "flat",
        text: "“Fine.” (looks away)",
        tag: "Short and closed",
        correct: false,
        decode: "Calm, but closed off. Presence invites the other person in; it doesn’t shut the door.",
      },
    ],
    signal: "Listen for: a short pause before answering, and a voice that settles down at the end instead of rising.",
  },
  {
    step: 3,
    kicker: "Decode #2 · Warmth & listening",
    title: "“I just got back from a wild week in Lisbon.”",
    scene: "Your date shares something with a little sparkle in their voice.",
    question: "Which reply builds instant chemistry?",
    options: [
      {
        id: "oneup",
        text: "“Oh, I’ve been to Portugal too. My trip was even crazier…”",
        tag: "One-upping",
        correct: false,
        decode: "Turning it into your story tells them you weren’t really listening.",
      },
      {
        id: "flat",
        text: "“Nice. How was the weather?”",
        tag: "Polite but flat",
        correct: false,
        decode: "Polite, but it skips the feeling. “Wild” was the interesting word, and it went unnoticed.",
      },
      {
        id: "warm",
        text: "“Wild? Okay, now I need the story. What made it wild?”",
        tag: "Warm curiosity + callback",
        correct: true,
        decode: "You picked up their word “wild” and got curious about their experience. That’s Warmth: feeling seen.",
      },
    ],
    signal: "Listen for: replies that echo the other person’s own word and ask about the feeling behind it.",
  },
  {
    step: 4,
    kicker: "Decode #3 · Micro-signals",
    title: "Eye contact & smile timing",
    scene: "You meet someone new and they start talking.",
    question: "Which reaction lands as genuine?",
    options: [
      {
        id: "nervous",
        text: "Instant wide grin and lots of quick nodding",
        tag: "Eager, a bit anxious",
        correct: false,
        decode: "An instant grin plus over-nodding can look like you’re trying to please, not enjoying the moment.",
      },
      {
        id: "flood",
        text: "Relaxed 2-second gaze, then a smile that arrives a half-beat later",
        tag: "The “flooding smile”",
        correct: true,
        decode: "The small delay makes the smile look like a reaction to them. It reads as genuine interest.",
      },
      {
        id: "avoid",
        text: "Glance away quickly, small tight smile",
        tag: "Guarded",
        correct: false,
        decode: "Looking away fast can read as discomfort, even when you’re just shy.",
      },
    ],
    signal: "Watch for: easy eye contact and a smile that follows the moment instead of racing ahead of it.",
  },
  {
    step: 5,
    kicker: "Decode #4 · 10-second framing",
    title: "“So, what do you do?”",
    scene: "Story beats resume. Give people a hook they can grab.",
    question: "Which answer sparks a real conversation?",
    options: [
      {
        id: "resume",
        text: "“I’m a pharmacist. I work long shifts.”",
        tag: "Resume-style",
        correct: false,
        decode: "True, but it gives the other person nothing to ask about. The conversation stalls.",
      },
      {
        id: "vivid",
        text: "“I spend my days keeping people’s meds from clashing—and my nights hunting for the best tacos in town.”",
        tag: "Vivid human hook",
        correct: true,
        decode: "One vivid detail plus a personal side gives them two easy doors to walk through: the work or the tacos.",
      },
    ],
    signal: "Listen for: one concrete image and one human detail that invite a follow-up question.",
  },
];

export const FRICTION_OPTIONS: { id: DecodeFriction; label: string }[] = [
  { id: "rushing", label: "Rushing or nerves" },
  { id: "blank", label: "Running out of things to say" },
  { id: "stiff", label: "Coming across stiff or too polite" },
  { id: "groups", label: "Losing the room in groups" },
];

export const GOAL_OPTIONS: { id: DecodeGoal; label: string }[] = [
  { id: "dating", label: "1-on-1 / dating chemistry" },
  { id: "confidence", label: "Everyday confidence" },
  { id: "work", label: "Work & social ease" },
];

const LEVERS: Record<DecodeFriction, { lever: string; focus: string; days: string }> = {
  rushing: {
    lever: "Presence: the calm first beat",
    focus: "Pause one second before you answer, and let your voice settle downward at the end.",
    days: "Days 2–4 train pace, pauses, and a grounded voice.",
  },
  blank: {
    lever: "Warmth: curious follow-ups",
    focus: "Echo one word they used and ask about it. Curiosity keeps the conversation going for you.",
    days: "Days 5–7 train listening, follow-up questions, and callbacks.",
  },
  stiff: {
    lever: "Warmth: let it show",
    focus: "Hold a relaxed gaze, let your smile arrive a half-beat later, and name the feeling you hear.",
    days: "Days 5–7 and 9 train warmth, smile timing, and emotional callbacks.",
  },
  groups: {
    lever: "Presence: hold your ground",
    focus: "Say one grounded sentence at an unhurried pace, then invite one person in by name.",
    days: "Days 8–11 train presence, storytelling, and ease in groups.",
  },
};

const GOAL_LINES: Record<DecodeGoal, string> = {
  dating: "For dating chemistry, pair this with warm curiosity about what your date just shared.",
  confidence: "For everyday confidence, practice it in low-stakes moments: cashiers, coworkers, neighbors.",
  work: "For work and social ease, use it in your first sentence of a meeting or hallway chat.",
};

export function buildDecodeCard(friction: DecodeFriction, goal: DecodeGoal): DecodeCard {
  const lever = LEVERS[friction];
  return {
    friction,
    goal,
    frictionLabel: FRICTION_OPTIONS.find((item) => item.id === friction)?.label ?? friction,
    goalLabel: GOAL_OPTIONS.find((item) => item.id === goal)?.label ?? goal,
    lever: lever.lever,
    focus: lever.focus,
    goalLine: GOAL_LINES[goal],
    days: lever.days,
    createdAt: new Date().toISOString(),
  };
}

export function decodeScore(answers: Record<string, string>): number {
  return CHOICE_STEPS.filter((step) => step.options.some((option) => option.id === answers[String(step.step)] && option.correct)).length;
}
