"use client";

import { useEffect, useRef, useState } from "react";
import { buildMilestoneSummary, renderMilestoneCard, type MilestoneDay } from "@/lib/milestones";
import { haptic } from "@/lib/feedback";
import type { AppState } from "@/lib/types";

export function MilestoneShareModal({
  state,
  day,
  onClose,
}: {
  state: AppState;
  day: MilestoneDay;
  onClose: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rendered, setRendered] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const summary = buildMilestoneSummary(state, day);

  useEffect(() => {
    let active = true;
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderMilestoneCard(canvas, summary).then(() => {
      if (active) setRendered(true);
    });
    return () => {
      active = false;
    };
  }, [day, summary.beforeAfterLine, summary.topWin]);

  function downloadFallback(canvas: HTMLCanvasElement) {
    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = url;
    link.download = `charmlab-day-${day}-milestone.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setStatus("Saved PNG to your device.");
  }

  async function handleShare() {
    haptic(10);
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
      if (blob && typeof navigator !== "undefined" && typeof navigator.share === "function") {
        const file = new File([blob], `charmlab-day-${day}-milestone.png`, { type: "image/png" });
        const canShareFiles =
          typeof navigator.canShare === "function" ? navigator.canShare({ files: [file] }) : false;
        if (canShareFiles) {
          await navigator.share({
            title: `CharmLab · ${summary.kicker}`,
            text: summary.beforeAfterLine,
            files: [file],
          });
          setStatus("Shared from your device.");
          return;
        }
      }
      downloadFallback(canvas);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      downloadFallback(canvas);
    }
  }

  function handleDownload() {
    haptic(10);
    const canvas = canvasRef.current;
    if (!canvas) return;
    downloadFallback(canvas);
  }

  return (
    <div className="sheet" onClick={onClose} role="dialog" aria-modal="true" aria-label="Share milestone card" data-share-modal="true">
      <div className="sheet-card share-sheet stack" onClick={(event) => event.stopPropagation()}>
        <div className="spread">
          <div>
            <p className="micro accent">Opt-in milestone card</p>
            <p className="section-title">Day {day} Progress Card</p>
          </div>
          <button className="btn ghost" onClick={onClose} aria-label="Close share card">
            Close
          </button>
        </div>

        <div className="share-canvas-wrap">
          <canvas
            ref={canvasRef}
            className="share-canvas"
            aria-label={`CharmLab Day ${day} milestone card preview`}
            data-rendered={rendered ? "true" : "false"}
          />
        </div>

        <p className="caption">
          Rendered locally on your device. Nothing is uploaded, and no audio or video recordings are included.
        </p>

        {status ? (
          <p className="micro accent" role="status" data-share-status="true">
            {status}
          </p>
        ) : null}

        <div className="stack">
          <button className="btn primary" onClick={handleShare} disabled={!rendered}>
            Share or save PNG
          </button>
          <button className="btn" onClick={handleDownload} disabled={!rendered}>
            Download PNG
          </button>
        </div>
      </div>
    </div>
  );
}
