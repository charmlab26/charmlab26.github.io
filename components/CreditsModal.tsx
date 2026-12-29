"use client";

import { CREDITS_SOURCES } from "@/lib/dating-pack";
import { DECODE_EXTRA_CREDITS } from "@/lib/decode-library";
import { LEVEL2_CREDITS } from "@/lib/curriculum";

export function CreditsModal({ onClose }: { onClose: () => void }) {
  const allSources = [...CREDITS_SOURCES, ...DECODE_EXTRA_CREDITS, ...LEVEL2_CREDITS];
  return (
    <div className="sheet" onClick={onClose} role="dialog" aria-modal="true" aria-label="Credits and open sources">
      <div className="sheet-card credits-sheet stack" onClick={(event) => event.stopPropagation()}>
        <div className="spread">
          <div>
            <p className="micro accent">Open licenses</p>
            <p className="section-title">Credits &amp; Sources</p>
          </div>
          <button className="btn ghost" onClick={onClose} aria-label="Close credits">
            Close
          </button>
        </div>
        <p className="caption">
          CharmLab’s Level 2 (Days 15–30), Dating &amp; 1-on-1 Expansion, and Decode Charisma Library draw on verified Creative Commons (CC BY 4.0, CC BY-SA 4.0, CC BY 3.0) and US public-domain works, rewritten into original practice drills. Any text adapted from a CC BY-SA 4.0 source is shared under CC BY-SA 4.0.
        </p>
        <div className="stack credits-list">
          {allSources.map((source) => (
            <div key={source.id} className="card stack credit-item">
              <div className="spread">
                <span className="card-title">{source.title}</span>
                <span className="credit-badge">{source.license}</span>
              </div>
              <p className="caption">
                {source.author} · {source.usedIn}
              </p>
              <p className="caption">{source.attribution}</p>
              <div className="row credit-links">
                <a className="credit-link" href={source.url} target="_blank" rel="noopener noreferrer">
                  Source ↗
                </a>
                {source.licenseUrl !== source.url ? (
                  <a className="credit-link" href={source.licenseUrl} target="_blank" rel="noopener noreferrer">
                    License ↗
                  </a>
                ) : null}
              </div>
            </div>
          ))}
        </div>
        <button className="btn primary" onClick={onClose}>
          Done
        </button>
      </div>
    </div>
  );
}
