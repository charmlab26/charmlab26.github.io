import { overallDecodeStats } from "./decode-library";
import type { AppState, Scorecard } from "./types";

export type MilestoneDay = 7 | 14 | 30;
export const MILESTONE_DAYS: readonly MilestoneDay[] = [7, 14, 30];

export type MilestoneSummary = {
  day: MilestoneDay;
  kicker: string;
  title: string;
  beforeAfterLine: string;
  stats: string[];
  topWin: string | null;
};

export function isMilestoneDay(day: number): day is MilestoneDay {
  return day === 7 || day === 14 || day === 30;
}

function latestScorecard(scorecards: Scorecard[], day: number): Scorecard | null {
  const matching = scorecards.filter((c) => c.day === day);
  if (matching.length === 0) return null;
  return matching.find((c) => c.kind === "checkpoint") ?? matching[0] ?? null;
}

function avgRubric(card: Scorecard | null): number | null {
  if (!card) return null;
  const keys = ["warmth_1to5", "eyeContactFeel_1to5", "facialExpressivity_1to5"];
  const vals = keys
    .map((k) => card.scores?.[k])
    .filter((v): v is number => typeof v === "number" && Number.isFinite(v));
  if (vals.length === 0) return null;
  return Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1));
}

export function buildMilestoneSummary(state: AppState, day: MilestoneDay): MilestoneSummary {
  const kicker =
    day === 7
      ? "Day 7 Milestone"
      : day === 14
        ? "Day 14 · Sprint Complete"
        : "Day 30 · Level 2 Complete";
  const title =
    day === 7
      ? "Halfway through the sprint."
      : day === 14
        ? "You finished the 14-day sprint."
        : "You completed all 30 days.";

  const day1Card = latestScorecard(state.scorecards, 1);
  const milestoneCard = latestScorecard(state.scorecards, day);
  const avg1 = avgRubric(day1Card);
  const avgM = avgRubric(milestoneCard);

  const completedDaysCount = Object.keys(state.completedDays).length;
  const completedBlocksCount = Object.values(state.completedBlockIdsByDay).reduce(
    (sum, ids) => sum + ids.length,
    0,
  );
  const decodeStats = state.decodeLibrary ? overallDecodeStats(state.decodeLibrary) : null;

  let beforeAfterLine: string;
  if (avg1 !== null && avgM !== null) {
    const delta = Number((avgM - avg1).toFixed(1));
    const deltaText = delta > 0 ? `+${delta}` : String(delta);
    beforeAfterLine = `Before → After: Day 1 average ${avg1}/5 → Day ${day} ${avgM}/5 (${deltaText}) across warmth, eye contact, and expressivity.`;
  } else if (day === 7) {
    beforeAfterLine = `Before → After: From Day 1 baseline to ${completedDaysCount} completed days and ${completedBlocksCount} practice blocks — calm pacing is becoming a habit.`;
  } else if (day === 14) {
    beforeAfterLine = `Before → After: From an unrehearsed Day 1 baseline to ${completedDaysCount} finished days and ${completedBlocksCount} completed drills on your own schedule.`;
  } else {
    beforeAfterLine = `Before → After: From Day 1 baseline through Level 2 — ${completedDaysCount} days and ${completedBlocksCount} reps of stories, pauses, group presence, and calm composure.`;
  }

  const stats: string[] = [
    `${completedDaysCount} days done`,
    `${completedBlocksCount} parts practiced`,
  ];
  if (state.streakCount > 0) stats.push(`${state.streakCount}-day rhythm`);
  if (decodeStats && decodeStats.seenCount > 0) {
    stats.push(
      decodeStats.accuracyPct !== null
        ? `Decode ${decodeStats.accuracyPct}%`
        : `${decodeStats.seenCount} Decodes`,
    );
  }

  const topWin =
    (state.wins ?? []).find((w) => w.source === "sprint" && w.dayOrSession === day)?.metricWin ??
    (state.wins ?? [])[0]?.metricWin ??
    null;

  return { day, kicker, title, beforeAfterLine, stats, topWin };
}

export function earnedMilestones(state: AppState): MilestoneDay[] {
  return MILESTONE_DAYS.filter((day) => Boolean(state.completedDays[String(day)]));
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawVectorOrbitMark(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#22D3EE";
  ctx.save();
  ctx.rotate((-28 * Math.PI) / 180);
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.58, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = "#E2E8F0";
  ctx.globalAlpha = 0.8;
  ctx.save();
  ctx.rotate((28 * Math.PI) / 180);
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.58, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.globalAlpha = 1;
  ctx.fillStyle = "#06B6D4";
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * D3: Render an opt-in shareable milestone card locally on an HTML canvas (1080x1350).
 * Never uploads anything; never includes audio or video recordings.
 */
export async function renderMilestoneCard(
  canvas: HTMLCanvasElement,
  summary: MilestoneSummary,
): Promise<void> {
  const W = 1080;
  const H = 1350;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Midnight Navy gradient background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#0A1128");
  bg.addColorStop(0.55, "#0F172A");
  bg.addColorStop(1, "#0B1633");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle Electric Cyan radial glow
  const glow = ctx.createRadialGradient(W * 0.5, 290, 20, W * 0.5, 290, 420);
  glow.addColorStop(0, "rgba(6, 182, 212, 0.22)");
  glow.addColorStop(1, "rgba(6, 182, 212, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Outer sleek border
  ctx.strokeStyle = "#1E2A47";
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  // Brand mark (Orbit rings from public/icons/icon-192.png if available, else vector fallback)
  const icon = await loadImage("/icons/icon-192.png");
  if (icon) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(W / 2, 230, 82, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(icon, W / 2 - 82, 230 - 82, 164, 164);
    ctx.restore();
    ctx.strokeStyle = "#22D3EE";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(W / 2, 230, 84, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    drawVectorOrbitMark(ctx, W / 2, 230, 68);
  }

  // Kicker
  ctx.textAlign = "center";
  ctx.fillStyle = "#22D3EE";
  ctx.font = "600 28px Inter, system-ui, -apple-system, sans-serif";
  ctx.fillText(summary.kicker.toUpperCase(), W / 2, 385);

  // Title
  ctx.fillStyle = "#F8FAFC";
  ctx.font = "700 62px 'Plus Jakarta Sans', Inter, system-ui, sans-serif";
  const titleLines = wrapText(ctx, summary.title, W - 180, 2);
  titleLines.forEach((line, i) => {
    ctx.fillText(line, W / 2, 470 + i * 76);
  });

  // Before / After card box
  const boxY = 620;
  const boxH = 260;
  ctx.fillStyle = "#131C31";
  ctx.strokeStyle = "#06B6D4";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(96, boxY, W - 192, boxH, 24);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#67E8F9";
  ctx.font = "600 24px Inter, system-ui, sans-serif";
  ctx.fillText("PERSONAL BEFORE & AFTER", 140, boxY + 58);

  ctx.fillStyle = "#F8FAFC";
  ctx.font = "500 34px Inter, system-ui, sans-serif";
  const baLines = wrapText(ctx, summary.beforeAfterLine, W - 280, 4);
  baLines.forEach((line, i) => {
    ctx.fillText(line, 140, boxY + 112 + i * 44);
  });

  // Stat pills row
  const pillY = 935;
  ctx.textAlign = "center";
  ctx.font = "600 26px Inter, system-ui, sans-serif";
  const shownStats = summary.stats.slice(0, 3);
  const pillW = Math.floor((W - 192 - (shownStats.length - 1) * 20) / Math.max(1, shownStats.length));
  shownStats.forEach((stat, idx) => {
    const px = 96 + idx * (pillW + 20);
    ctx.fillStyle = "#131C31";
    ctx.strokeStyle = "#1E2A47";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(px, pillY, pillW, 76, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#E2E8F0";
    ctx.fillText(stat, px + pillW / 2, pillY + 47);
  });

  // Optional top win quote
  if (summary.topWin) {
    ctx.textAlign = "center";
    ctx.fillStyle = "#94A3B8";
    ctx.font = "500 28px Inter, system-ui, sans-serif";
    const winLines = wrapText(ctx, `“${summary.topWin}”`, W - 200, 2);
    winLines.forEach((line, i) => {
      ctx.fillText(line, W / 2, 1088 + i * 38);
    });
  }

  // Footer
  ctx.textAlign = "center";
  ctx.fillStyle = "#64748B";
  ctx.font = "500 24px Inter, system-ui, sans-serif";
  ctx.fillText("CharmLab · Everyday Social & Dating Confidence · 100% On-Device", W / 2, H - 102);
}
