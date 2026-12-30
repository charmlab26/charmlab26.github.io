"use client";

import { isLevel2Unlocked } from "@/lib/curriculum";
import type { AppState, Scorecard } from "@/lib/types";

type RubricDef = {
  id: string;
  label: string;
  color: string;
};

const RUBRICS: RubricDef[] = [
  { id: "warmth_1to5", label: "Warmth", color: "var(--accent-primary)" },
  { id: "eyeContactFeel_1to5", label: "Eye-contact feel", color: "var(--accent-secondary)" },
  { id: "facialExpressivity_1to5", label: "Facial expressivity", color: "var(--success)" },
];

const CHECKPOINT_DAYS = [1, 7, 14, 30] as const;

function latestScorecardForDay(scorecards: Scorecard[], day: number): Scorecard | null {
  const matching = scorecards.filter((card) => card.day === day);
  if (matching.length === 0) return null;
  const preferred = matching.find((card) => card.kind === "checkpoint");
  return preferred ?? matching[0] ?? null;
}

export function GrowthArc({
  state,
  compareUrls,
}: {
  state: AppState;
  compareUrls: { day1?: string; day1Kind?: "audio" | "video"; day14?: string; day30?: string };
}) {
  const checkpoints = CHECKPOINT_DAYS.map((day) => ({
    day,
    card: latestScorecardForDay(state.scorecards, day),
  }));

  const scoredCount = checkpoints.filter((cp) => cp.card !== null).length;
  const level2Open = isLevel2Unlocked(state);

  const W = 320;
  const H = 168;
  const padL = 28;
  const padR = 22;
  const padT = 16;
  const padB = 30;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;

  const xFor = (idx: number) => padL + (idx / (CHECKPOINT_DAYS.length - 1)) * innerW;
  const yFor = (score: number) => {
    const clamped = Math.max(1, Math.min(5, score));
    return padT + ((5 - clamped) / 4) * innerH;
  };

  const series = RUBRICS.map((rubric) => {
    const points = checkpoints
      .map((cp, idx) => {
        const val = cp.card?.scores?.[rubric.id];
        if (typeof val !== "number" || !Number.isFinite(val)) return null;
        return { day: cp.day, idx, val, x: xFor(idx), y: yFor(val) };
      })
      .filter((pt): pt is NonNullable<typeof pt> => pt !== null);

    const first = points[0];
    const last = points[points.length - 1];
    const delta = first && last && points.length >= 2 ? last.val - first.val : null;
    return { rubric, points, first, last, delta };
  });

  const hasAnyPoints = series.some((s) => s.points.length > 0);
  const canShowDay14Compare = state.day14Recorded || state.currentDay < 14;
  const canShowDay30Compare = Boolean(state.day30Recorded) || state.currentDay < 30;

  return (
    <div className="card stack growth-arc" data-growth-arc="true">
      <div className="spread">
        <div>
          <p className="micro accent">Day 1 → 7 → 14 → 30</p>
          <p className="card-title">Your growth arc</p>
        </div>
        <span className="caption">{scoredCount} / 4 checkpoints</span>
      </div>

      <div className="growth-svg-wrap">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="growth-svg"
          role="img"
          aria-label={
            hasAnyPoints
              ? `Growth arc across ${scoredCount} of 4 checkpoints on a 1 to 5 scale`
              : "Empty Day 1, Day 7, Day 14, and Day 30 growth arc chart"
          }
        >
          {[1, 2, 3, 4, 5].map((level) => {
            const y = yFor(level);
            return (
              <g key={level}>
                <line
                  x1={padL}
                  y1={y}
                  x2={W - padR}
                  y2={y}
                  className="growth-grid"
                  strokeDasharray={level === 1 || level === 5 ? undefined : "3 4"}
                />
                <text x={padL - 8} y={y + 4} textAnchor="end" className="growth-axis">
                  {level}
                </text>
              </g>
            );
          })}

          {CHECKPOINT_DAYS.map((day, idx) => (
            <text key={day} x={xFor(idx)} y={H - 8} textAnchor="middle" className="growth-axis">
              Day {day}
            </text>
          ))}

          {series.map(({ rubric, points }) => (
            <g key={rubric.id}>
              {points.length >= 2 ? (
                <polyline
                  fill="none"
                  stroke={rubric.color}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={points.map((pt) => `${pt.x},${pt.y}`).join(" ")}
                />
              ) : null}
              {points.map((pt) => (
                <circle
                  key={`${rubric.id}-${pt.day}`}
                  cx={pt.x}
                  cy={pt.y}
                  r="4.5"
                  fill="var(--surface)"
                  stroke={rubric.color}
                  strokeWidth="2.5"
                />
              ))}
            </g>
          ))}
        </svg>
      </div>

      <div className="growth-legend">
        {series.map(({ rubric, first, last, delta }) => (
          <div key={rubric.id} className="growth-legend-item">
            <span className="growth-swatch" style={{ background: rubric.color }} aria-hidden="true" />
            <span className="caption">{rubric.label}</span>
            {first && last && delta !== null ? (
              <strong className="growth-delta">
                {first.val}→{last.val} ({delta > 0 ? `+${delta}` : delta})
              </strong>
            ) : first ? (
              <span className="caption">{first.val}/5</span>
            ) : null}
          </div>
        ))}
      </div>

      {!hasAnyPoints ? (
        <p className="caption">
          Save your Day 1, Day 7, Day 14, and Day 30 scorecards to plot your warmth, eye-contact feel, and facial expressivity here.
        </p>
      ) : null}

      <div className="growth-compare-block stack">
        <p className="micro">
          {level2Open ? "Peak moment · Day 1 vs Day 14 vs Day 30 video" : "Peak moment · Day 1 vs Day 14 video"}
        </p>
        {canShowDay14Compare && canShowDay30Compare ? (
          <div className="compare">
            <div className="compare-slot">
              <p className="caption">Day 1 baseline</p>
              {compareUrls.day1 ? (
                <video src={compareUrls.day1} controls playsInline />
              ) : (
                <div className="compare-empty">
                  <p className="caption">No Day 1 video saved yet. Record it in Day 1 or Camera Lab.</p>
                </div>
              )}
            </div>
            <div className="compare-slot">
              <p className="caption">Day 14 final</p>
              {state.day14Recorded && compareUrls.day14 ? (
                <video src={compareUrls.day14} controls playsInline />
              ) : (
                <div className="compare-empty">
                  <p className="caption">Unlocks after you record your unrehearsed Day 14 take.</p>
                </div>
              )}
            </div>
            {level2Open || state.day30Recorded ? (
              <div className="compare-slot">
                <p className="caption">Day 30 Level 2</p>
                {state.day30Recorded && compareUrls.day30 ? (
                  <video src={compareUrls.day30} controls playsInline />
                ) : (
                  <div className="compare-empty">
                    <p className="caption">Unlocks after you record your unrehearsed Day 30 take.</p>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        ) : (
          <div className="compare-empty">
            <p className="caption">
              {!canShowDay30Compare
                ? "Record your unrehearsed Day 30 take before watching earlier videos, so the comparison stays fair."
                : "Record your unrehearsed Day 14 take before watching Day 1, so the comparison stays fair."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
