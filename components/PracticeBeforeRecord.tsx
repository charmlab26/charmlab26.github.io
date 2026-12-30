"use client";

import type { PracticeCheckin, PracticeExample } from "@/lib/types";

type Props = {
  examples: PracticeExample[];
  checkins: Record<string, PracticeCheckin>;
  onCheckin: (exampleId: string, value: PracticeCheckin) => void;
  heading?: string;
  subtitle?: string;
};

export function PracticeBeforeRecord({
  examples,
  checkins,
  onCheckin,
  heading = "Practice first — no recording",
  subtitle = "Read the contrast, then say each one out loud once to warm up before any optional recording.",
}: Props) {
  if (examples.length === 0) return null;
  const triedCount = examples.filter((ex) => Boolean(checkins[ex.id])).length;

  return (
    <section className="stack practice-pack" aria-label="Practice examples before recording" data-practice-pack="true">
      <div className="spread">
        <div>
          <p className="micro accent">{heading}</p>
          <p className="caption">{subtitle}</p>
        </div>
        <span className="practice-badge" aria-live="polite">
          {triedCount}/{examples.length} tried
        </span>
      </div>

      {examples.map((ex, index) => {
        const picked = checkins[ex.id] ?? null;
        return (
          <div key={ex.id} className={`card stack practice-card ${picked ? "tried" : ""}`}>
            <p className="micro">Example {index + 1} of {examples.length}</p>
            <p className="picture-this">
              <strong>Picture this:</strong> {ex.pictureThis}
            </p>
            <p className="card-title">{ex.prompt}</p>
            {ex.stiff && ex.natural ? (
              <div className="practice-contrast">
                <div className="practice-line stiff">
                  <span className="micro">Stiff</span>
                  <p>{ex.stiff}</p>
                </div>
                <div className="practice-line natural">
                  <span className="micro accent">Natural</span>
                  <p>{ex.natural}</p>
                </div>
              </div>
            ) : ex.model ? (
              <div className="practice-line natural">
                <span className="micro accent">Model answer</span>
                <p>{ex.model}</p>
              </div>
            ) : null}
            <p className="caption">
              <strong>Say it out loud once (not recorded):</strong> {ex.sayAloud}
            </p>
            <div className="row practice-taps" role="group" aria-label={`How did example ${index + 1} feel?`}>
              <button
                type="button"
                className={`btn grow ${picked === "natural" ? "primary" : ""}`}
                aria-pressed={picked === "natural"}
                onClick={() => onCheckin(ex.id, "natural")}
              >
                Felt natural
              </button>
              <button
                type="button"
                className={`btn grow ${picked === "stiff" ? "primary" : ""}`}
                aria-pressed={picked === "stiff"}
                onClick={() => onCheckin(ex.id, "stiff")}
              >
                Felt stiff
              </button>
            </div>
            {picked ? (
              <p className="caption">
                {picked === "natural"
                  ? "Nice — keep that same relaxed pace."
                  : "Totally normal on the first try. Exhale once and say it 10% slower."}
              </p>
            ) : null}
          </div>
        );
      })}
    </section>
  );
}
