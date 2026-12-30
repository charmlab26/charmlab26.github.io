export type ThemePreference = "light" | "dark" | "system";
export type MotionPreference = "system" | "reduce";
export type UserPreferences = {
  sound: boolean;
  haptics: boolean;
  motion: MotionPreference;
};
export type SessionMode = "full" | "quick";
export type BlockKind = "warmup" | "core" | "lab" | "world" | "review";
export type LabMode = "voice" | "camera" | "both" | "none";
export type TabId = "today" | "map" | "lab" | "progress";
export type JsonBlockMode =
  | "warmup"
  | "core"
  | "lab"
  | "review"
  | "baseline"
  | "checkpoint"
  | "live";

export type Block = {
  id: string;
  title: string;
  minutes: number;
  seconds: number;
  kind: BlockKind;
  mode: JsonBlockMode;
  instructions: string[];
  prompt: string;
  successCue: string;
  recording: boolean;
  recordingLabel?: string;
  promptReveal?: "on_start";
  unrehearsed?: boolean;
  allowRetake?: boolean;
  capturesMetrics?: boolean | string[];
  timing?: "later_today";
};

export type Checkpoint = {
  type: string;
  prompt: string;
  promptTheme?: string;
  unrehearsed: boolean;
  metrics: string[];
  selfCheck?: string;
  compareWith?: string;
  saveAs: string;
  recordedBeforeReviewOrRehearsal?: boolean;
};

export type DayPlan = {
  day: number;
  phase: number;
  title: string;
  subtitle: string;
  whyItMatters: string;
  researchNote: string;
  labMode: LabMode;
  scorecard: string[];
  liveMicroRep: string;
  fullBlocks: Block[];
  quickBlocks: Block[];
  checkpoint?: Checkpoint;
};

export type SessionState = {
  day: number;
  mode: SessionMode;
  blockId: string;
  remainingSeconds: number;
  elapsedSeconds: number;
  running: boolean;
  completedBlockIds: string[];
  startedAt: string;
  promptRevealed: boolean;
};

export type DayCompletion = {
  mode: SessionMode;
  completedAt: string;
  blocks: string[];
  quickComplete: boolean;
};

export type Scorecard = {
  id: string;
  day: number;
  createdAt: string;
  scores: Record<string, number>;
  note: string;
  kind: "daily" | "checkpoint" | "gci";
};

export type BaselineTakeMetrics = {
  durationSec: number;
  wpm: number | null;
  wpmSource?: "transcript" | "estimate";
  pauseCount: number;
};

export type PracticeCheckin = "natural" | "stiff";

export type PracticeExample = {
  id: string;
  pictureThis: string;
  prompt: string;
  stiff?: string;
  natural?: string;
  model?: string;
  sayAloud: string;
};

export type PracticeGroup = {
  key: string;
  source: "sprint" | "level2" | "dating";
  number: number;
  title: string;
  examples: PracticeExample[];
};

export type TakeMeta = {
  id: string;
  kind: "audio" | "video";
  day: number | null;
  label: string;
  createdAt: string;
  mimeType: string;
  durationSec: number;
  metrics?: BaselineTakeMetrics;
};

export type VoiceMetrics = {
  durationSec: number;
  pauseCount: number;
  volumeMin: number;
  volumeMax: number;
  volumeRange: number;
  pitchMinHz: number | null;
  pitchMaxHz: number | null;
  pitchRangeHz: number | null;
  transcript: string;
  wpm: number | null;
  wpmSource?: "transcript" | "estimate";
  fillerCount: number;
  fillers: Record<string, number>;
  speechSupported: boolean;
};

export type CoachResult = {
  source: "local" | "llm";
  fillers: Record<string, number>;
  fillerCount: number;
  wpm: number | null;
  questionsAsked: number;
  wordCount: number;
  storyConcise: boolean;
  tips: string[];
  summary: string;
};

export type AppState = {
  version: 1;
  theme: ThemePreference;
  currentDay: number;
  unlockedDay: number;
  preferredMode: SessionMode;
  session: SessionState | null;
  completedDays: Record<string, DayCompletion>;
  completedBlockIdsByDay: Record<string, string[]>;
  quickModeCompletedDays: number[];
  liveMicroRepDone: Record<string, boolean>;
  quickShowUps: string[];
  showUpDates: string[];
  streakCount: number;
  lastShowUpDate: string | null;
  scorecards: Scorecard[];
  takes: TakeMeta[];
  day1TakeId: string | null;
  day7TakeId: string | null;
  day14TakeId: string | null;
  day30TakeId?: string | null;
  lastLabMetrics: VoiceMetrics | null;
  lastTranscript: string;
  day14Recorded: boolean;
  day30Recorded?: boolean;
  decode: DecodeState;
  /**
   * Optional (added in Phase 1). The calm day-complete moment, saved so a reload keeps it
   * for the rest of that calendar day. Older saves simply don't have it.
   */
  dayComplete?: DayCompleteMoment | null;
  /**
   * Optional (added in Dating & 1-on-1 Expansion). Safely migrated for older saves.
   */
  datingPack?: DatingPackState;
  /**
   * Optional (added in Decode Charisma Library expansion). Safely migrated for older saves.
   */
  decodeLibrary?: DecodeLibraryState;
  /**
   * Optional (added in Phase 2). Saved daily One Win recap cards shown on Progress.
   */
  wins?: OneWinEntry[];
  /**
   * Optional (added in Phase 3, D1). Sound (off by default), Haptics (on where supported), Motion (follow system).
   */
  preferences?: UserPreferences;
  /**
   * Optional (added in Phase 3, D5). True once the user dismisses or accepts the Add to Home Screen prompt.
   */
  installPromptDismissed?: boolean;
  /**
   * Optional (added in Focus Group Fixes). True once the 3-screen first-open intro is finished or skipped.
   * Older saves with existing progress automatically migrate to true.
   */
  introSeen?: boolean;
  /**
   * Optional (added in Focus Group Fixes). True when the user defers the 30s Before snapshot to Day 2 or 3.
   */
  baselineDeferred?: boolean;
  /**
   * Optional (added in Focus Group Fixes). Real on-device counts measured during the Before snapshot.
   */
  baselineMetrics?: BaselineTakeMetrics | null;
  /**
   * Optional (added in Focus Group Fixes). Self-taps on no-recording practice examples.
   */
  practiceCheckins?: Record<string, PracticeCheckin>;
};

export type DayCompleteMoment = {
  day: number;
  /** Local date key (YYYY-MM-DD) when the day was finished. */
  date: string;
  win: string;
  dismissed: boolean;
};

export type OneWinEntry = {
  id: string;
  date: string;
  createdAt: string;
  source: "sprint" | "dating";
  dayOrSession: number;
  title: string;
  metricWin: string;
  metrics?: string[];
  note: string;
};

export type DecodeStatus = "not_started" | "in_progress" | "paused" | "completed" | "skipped";
export type DecodeFriction = "rushing" | "blank" | "stiff" | "groups";
export type DecodeGoal = "dating" | "confidence" | "work";

export type DecodeCard = {
  friction: DecodeFriction;
  goal: DecodeGoal;
  frictionLabel: string;
  goalLabel: string;
  lever: string;
  focus: string;
  goalLine: string;
  days: string;
  createdAt: string;
};

export type DecodeState = {
  status: DecodeStatus;
  /** 1-6 are exercise steps; 7 is the Personal Charisma Decode Card. */
  step: number;
  /** True while the warmup screen is showing, so a reload returns to it. */
  open: boolean;
  answers: Record<string, string>;
  friction: DecodeFriction | null;
  goal: DecodeGoal | null;
  card: DecodeCard | null;
  completedAt: string | null;
};

export type PackDecodeOption = {
  id: string;
  text: string;
  tag: string;
  correct: boolean;
  why: string;
};

export type PackDecodeScenario = {
  id: string;
  kind: "choice" | "sort";
  kicker: string;
  scene: string;
  question: string;
  options: PackDecodeOption[];
  takeaway: string;
};

export type VideoCheckItem = {
  id: string;
  label: string;
  tip: string;
};

export type PackBlock = {
  id: string;
  title: string;
  minutes: number;
  seconds: number;
  kind: "warmup" | "decode" | "speak" | "world";
  instructions: string[];
  prompt: string;
  successCue: string;
  lab?: "voice" | "camera" | "none";
  scenarios?: PackDecodeScenario[];
  videoChecklist?: VideoCheckItem[];
};

export type PackSessionPlan = {
  id: number;
  title: string;
  subtitle: string;
  whyItMatters: string;
  sources: string[];
  winLine: string;
  liveMicroRep: string;
  fullBlocks: PackBlock[];
  quickBlocks: PackBlock[];
};

export type CreditSource = {
  id: string;
  title: string;
  author: string;
  url: string;
  license: string;
  licenseUrl: string;
  attribution: string;
  usedIn: string;
};

export type PackSessionState = {
  sessionId: number;
  mode: SessionMode;
  blockId: string;
  remainingSeconds: number;
  elapsedSeconds: number;
  running: boolean;
  completedBlockIds: string[];
  startedAt: string;
};

export type PackSessionCompleteMoment = {
  sessionId: number;
  date: string;
  win: string;
  dismissed: boolean;
};

export type DatingPackState = {
  open: boolean;
  preferredMode: SessionMode;
  activeSession: PackSessionState | null;
  completedSessions: Record<string, DayCompletion>;
  completedBlockIdsBySession: Record<string, string[]>;
  quickModeCompletedSessions: number[];
  liveMicroRepDone: Record<string, boolean>;
  decodeAnswers: Record<string, string>;
  videoChecklist: Record<string, boolean>;
  sessionComplete: PackSessionCompleteMoment | null;
};

export type DecodeLibraryFormat = "reply" | "signal" | "rank" | "whats-happening";

export type DecodeChoiceOption = {
  id: string;
  text: string;
  tag: string;
  correct: boolean;
  why: string;
};

export type DecodeRankOption = {
  id: string;
  text: string;
  tag: string;
  rank: 1 | 2 | 3;
  why: string;
};

export type DecodeArt = {
  src: string;
  alt: string;
};

export type DecodeLibraryScenario = {
  id: string;
  deckId: string;
  format: DecodeLibraryFormat;
  kicker: string;
  pictureThis?: string;
  scene: string;
  art?: DecodeArt;
  question: string;
  options: (DecodeChoiceOption | DecodeRankOption)[];
  takeaway: string;
  sourceIds: string[];
};

export type DecodeLibraryDeck = {
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  focusTag: string;
  art?: DecodeArt;
  scenarios: DecodeLibraryScenario[];
};

export type ScenarioHistoryEntry = {
  attempts: number;
  correct: number;
  lastResult: "right" | "wrong";
  lastSeenDate: string;
  nextReviewDate: string;
  streak: number;
};

export type DecodeRunState = {
  kind: "daily" | "deck";
  deckId: string | null;
  date: string;
  scenarioIds: string[];
  index: number;
  answers: Record<string, string>;
  results: Record<string, boolean>;
  completed: boolean;
};

export type DecodeLibraryState = {
  open: boolean;
  returnTab: "today" | "progress";
  activeRun: DecodeRunState | null;
  daily: DecodeRunState | null;
  deckRuns: Record<string, DecodeRunState>;
  history: Record<string, ScenarioHistoryEntry>;
  dailyCompletedDates: string[];
};
