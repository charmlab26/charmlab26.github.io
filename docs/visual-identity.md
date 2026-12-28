# CharmLab — Visual Identity Spec

Midnight Navy and Electric Cyan. Sleek, modern, discreet. This document is the visual contract for color, type, mark, icons, camera overlay, and voice meters. It contains no application UI code.

**Product fit:** CharmLab is a private practice PWA for everyday social and dating charisma. The interface should look like a quiet instrument panel on a phone, not a dating app and not a pickup-artist brand. No hearts, no flames, no neon gradients, no “rizz” chrome.

**Default appearance:** dark. Light mode is a full peer theme, not an afterthought.

**Companion docs:** behavior lives in [`pm-brief.md`](./pm-brief.md). Layout and interaction live in [`web-design.md`](./web-design.md). Where those files still name terracotta, amber, Fraunces, or warm paper, **this spec wins for visual identity**.

---

## Implementer quick reference

Copy these names and values first.

### Fonts

| Role | Family | Fallback stack |
|---|---|---|
| Headlines, wordmark, timer | **Plus Jakarta Sans** | `"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif` |
| UI, body, labels, meters | **Inter** | `Inter, ui-sans-serif, system-ui, sans-serif` |

Google Fonts CSS (latin):

```
https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap
```

### Dark tokens (primary theme)

| Token | Hex | Role |
|---|---|---|
| `--bg` | `#0A1128` | Page background, status bar, PWA splash |
| `--bg-subtle` | `#0F172A` | Secondary background, tab bar, sheets behind cards |
| `--surface` | `#131C31` | Cards, inputs, meter tracks’ wells |
| `--surface-elevated` | `#1E293B` | Raised cards, menus, pressed rows |
| `--ink` | `#F8FAFC` | Primary text and icons |
| `--muted` | `#94A3B8` | Secondary text, inactive tabs, captions |
| `--line` | `#1E293B` | Hairline dividers on `--bg` / `--surface` |
| `--cyan` | `#22D3EE` | Accent, active tab, focus, live meter, eye-contact fill |
| `--cyan-strong` | `#06B6D4` | Pressed accent, icon strokes on dark when a quieter cyan is needed |
| `--on-cyan` | `#0A1128` | Text and icons **on** cyan fills |
| `--success` | `#34D399` | Complete |
| `--warning` | `#FBBF24` | Caution, last 10 seconds, Quick Mode |
| `--danger` | `#F87171` | Destructive only |

### Light tokens

| Token | Hex | Role |
|---|---|---|
| `--bg` | `#F8FAFC` | Page background |
| `--bg-subtle` | `#F1F5F9` | Secondary background, tab bar |
| `--surface` | `#FFFFFF` | Cards, inputs |
| `--surface-elevated` | `#F8FAFC` | Nested wells on white cards |
| `--ink` | `#0F172A` | Primary text and icons |
| `--muted` | `#475569` | Secondary text. **Do not use `#94A3B8` on light** (2.45:1, fails AA) |
| `--line` | `#E2E8F0` | Hairline dividers |
| `--cyan` | `#0E7490` | Accent **text**, links, active tab label |
| `--cyan-fill` | `#06B6D4` | Primary button fill |
| `--cyan-bright` | `#22D3EE` | Highlight only (rings, meter glow). **Not for text on light** |
| `--on-cyan` | `#0A1128` | Text and icons on cyan fills |
| `--success` | `#047857` | Complete |
| `--warning` | `#B45309` | Caution |
| `--danger` | `#B91C1C` | Destructive only |

Cyan fills always take **navy** labels (`#0A1128`), never white. White on `#22D3EE` is 1.73:1.

---

## 1. Brand mark

### Concept

A small lab flask under a calm cyan arc, with a single observation dot.

- The **flask** is the lab: private practice, measurement, repetition.
- The **arc** is attention and warmth of presence, drawn as an instrument curve rather than a smile emoji or a heart.
- The **dot** is the lens / point of focus. It keeps the mark from reading as a potion bottle or a perfume ad.

The mark is geometric, two-tone, and quiet. It should still look like a utility icon on a home screen next to Notes and Calendar.

**Do not use:** hearts, lips, flames, eyes with lashes, speech bubbles with hearts, lightning, crowns, or a pickup “target.”

### Primary mark (inline SVG)

Stroke version for headers, favicons at 32 px, and in-app chrome. `currentColor` is the flask; the arc and dot use the cyan accent.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none" aria-hidden="true">
  <path d="M8.2 8.1c1.9-2.7 4.4-4.05 7.8-4.05s5.9 1.35 7.8 4.05" stroke="#22D3EE" stroke-width="1.7" stroke-linecap="round"/>
  <circle cx="16" cy="8.15" r="1.15" fill="#22D3EE"/>
  <path d="M13.15 11.1h5.7v3.55l4.55 8.7c.78 1.5-.32 3.25-2.02 3.25H10.62c-1.7 0-2.8-1.75-2.02-3.25l4.55-8.7V11.1Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
  <path d="M12.35 11.1h7.3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
</svg>
```

On dark UI, set `currentColor` to `#F8FAFC` or `#94A3B8`. On light UI, set `currentColor` to `#0F172A` and recolor the arc/dot to `#0E7490` so the accent still passes contrast.

### Compact monogram (16–24 px)

When the flask cannot hold its neck and base, use a **C** with the same cyan arc above it. No smile-mouth inside the C (that reads cute). The arc stays an instrument curve.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none" aria-hidden="true">
  <path d="M8.4 8.3c1.85-2.55 4.3-3.85 7.6-3.85s5.75 1.3 7.6 3.85" stroke="#22D3EE" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M21.9 10.4A8.7 8.7 0 1 0 21.9 23.2" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
</svg>
```

### Wordmark

- Text: **CharmLab**
- Face: Plus Jakarta Sans, weight 600, tracking −0.02em
- Size in header: 18 px / 24 px line
- Color: `--ink`
- Optional lockup: mark 20 px + 8 px gap + wordmark. Do not set the wordmark in cyan.

### Clear space and misuse

- Clear space around the mark: at least the height of the observation dot on all sides.
- Do not outline the flask in cyan and fill it with a gradient.
- Do not place the mark on a busy photo.
- Do not add a drop shadow to the mark.

Existing files in `public/icons/` already follow the navy flask + cyan arc direction. Keep that silhouette when exporting new sizes.

---

## 2. Color

Dark is the brand. Light is a clean clinical counterpart: cool slate paper, navy ink, cyan used with the same restraint.

### 2.1 Dark (primary)

| Token | Hex | Contrast notes |
|---|---|---|
| `--bg` `#0A1128` | Deepest navy | `--ink` 17.86:1 AAA. `--muted` 7.29:1 AAA. `--cyan` 10.34:1 AAA |
| `--bg-subtle` `#0F172A` | App chrome | `--ink` 17.06:1. `--muted` 6.96:1 AA. `--cyan` 9.88:1 |
| `--surface` `#131C31` | Cards | `--ink` 16.21:1. `--muted` 6.61:1 AA. `--cyan` 9.39:1 |
| `--surface-elevated` `#1E293B` | Raised | `--ink` 13.98:1. `--muted` 5.71:1 AA. `--cyan` 8.09:1. `--cyan-strong` 6.03:1 AA |
| `--ink` `#F8FAFC` | Text | Use on every dark background above |
| `--muted` `#94A3B8` | Secondary text | AA on all four dark backgrounds |
| `--cyan` `#22D3EE` | Accent | Text/icon on dark. Fill for primary buttons |
| `--cyan-strong` `#06B6D4` | Pressed / quieter accent | Still AA as text on all four dark backgrounds |
| `--on-cyan` `#0A1128` | Label on cyan | 10.34:1 on `#22D3EE`, 7.70:1 on `#06B6D4` |
| `--success` `#34D399` | Complete | ≥ 7.61:1 on all dark backgrounds |
| `--warning` `#FBBF24` | Caution | ≥ 8.76:1 on all dark backgrounds |
| `--danger` `#F87171` | Destructive | ≥ 5.29:1 on all dark backgrounds. `#EF4444` drops to 3.89:1 on `#1E293B` — do not use it for small text |

**Cyan wash (selected chips, live meter well):** `#083344`. `--cyan` on that wash is 7.41:1. `--ink` is 12.81:1.

**Hairlines:** `--line` `#1E293B` is decorative (about 1.3:1 on `--bg`). That is correct for editorial dividers. Interactive boundaries that must be seen (unchecked box, input outline) use `#64748B` (3.07–3.93:1, meets UI 3:1) or a cyan focus ring.

### 2.2 Light (supported)

| Token | Hex | Contrast notes |
|---|---|---|
| `--bg` `#F8FAFC` | Cool paper | `--ink` `#0F172A` 17.06:1 AAA |
| `--surface` `#FFFFFF` | Cards | `--ink` 17.85:1 |
| `--ink` `#0F172A` | Text | Also acceptable: `#0A1128` at 17.86:1 on `--bg` |
| `--muted` `#475569` | Secondary text | 7.24:1 on `#F8FAFC`, 7.58:1 on white. `#64748B` is only 4.55:1 on `#F8FAFC` and 4.34:1 on `#F1F5F9` — keep it for large/UI, not captions |
| `--cyan` `#0E7490` | Accent text | 5.12:1 on `#F8FAFC`, 5.36:1 on white. `#06B6D4` is 2.32:1 on light — **never** as text or as a thin icon on light |
| `--cyan-fill` `#06B6D4` | Button fill | Label `#0A1128` at 7.70:1 |
| `--cyan-bright` `#22D3EE` | Highlight | Rings and meter fills only, always paired with a text label |
| `--success` `#047857` | Complete | 5.24:1 on `#F8FAFC`. White label on this fill is 5.48:1 |
| `--warning` `#B45309` | Caution | 4.80:1 on `#F8FAFC` |
| `--danger` `#B91C1C` | Destructive | 6.18:1 on `#F8FAFC`. White label 6.47:1 |

**Light cyan wash:** `#ECFEFF` with `#0E7490` text (5.15:1).

**Light hairline:** `#E2E8F0`. Input outlines that need UI contrast: `#64748B`.

### 2.3 Semantic chips

| State | Dark bg / fg | Light bg / fg |
|---|---|---|
| Success | `#052E1F` / `#34D399` (7.71:1) | `#ECFDF5` / `#047857` (5.21:1) |
| Warning | `#2A2108` / `#FBBF24` (9.53:1) | `#FFFBEB` / `#B45309` (4.84:1) |
| Danger | `#2A1214` / `#F87171` (6.35:1) | `#FEF2F2` / `#B91C1C` (5.91:1) |
| Accent | `#083344` / `#22D3EE` (7.41:1) | `#ECFEFF` / `#0E7490` (5.15:1) |

### 2.4 Usage rules

- Most of the UI is navy, slate, ink, and muted. Cyan marks **now**: active tab, primary action, live meter, gaze-on-lens, focus.
- One cyan fill per view is enough. Do not paint whole headers cyan.
- Warning is for time and caution, not for brand.
- Danger is for delete. Missed days and unlocked-later states stay muted, never red.
- Color is never the only signal. Pair with a word or a mark.
- Focus ring: 2 px `--cyan` (`#22D3EE` dark, `#0E7490` light) with 2 px offset. `#06B6D4` on light paper is 2.32:1 and fails as a focus indicator.

### 2.5 Theme chrome

- `color-scheme: dark light`
- Dark `theme-color`: `#0A1128`
- Light `theme-color`: `#F8FAFC`
- Default preference: **system**, with manual override. First paint should not flash warm paper.

---

## 3. Typography

Pairing: **Plus Jakarta Sans** for anything that titles or counts, **Inter** for everything the user reads or taps.

Both are on Google Fonts, variable, and readable at mobile sizes. Plus Jakarta Sans gives a slightly tighter, more contemporary headline than Inter alone, without becoming a display novelty.

### 3.1 Mobile type scale (360–430 px)

| Role | Face | Size / line | Weight | Notes |
|---|---|---|---|---|
| Timer | Plus Jakarta Sans | 56 / 60 | 600 | Tabular figures (`font-variant-numeric: tabular-nums`) |
| Display / day title | Plus Jakarta Sans | 28 / 34 | 600 | Tracking −0.02em |
| Title | Plus Jakarta Sans | 22 / 28 | 600 | |
| Section | Plus Jakarta Sans | 18 / 24 | 600 | Header wordmark uses this size |
| Body | Inter | 16 / 24 | 400 | Never below 16 px |
| Body strong | Inter | 16 / 24 | 600 | |
| Caption | Inter | 13 / 18 | 400 | `--muted`. Never below 13 px |
| Label / tab | Inter | 12 / 16 | 600 | Tracking +0.02em. Title case: Today, Map, Lab, Progress |
| Meter value | Inter | 14 / 20 | 600 | Tabular figures |
| Overline | Inter | 12 / 16 | 600 | Tracking +0.08em. Use sparingly; not all-caps paragraphs |

### 3.2 Rules

- Body copy stays Inter 16/24. Do not set long instructions in Plus Jakarta Sans.
- No justified text. No condensed novelty faces.
- Inputs stay 16 px so iOS Safari does not zoom on focus.
- Support 200% text zoom without clipping the timer or hiding Pause.
- System fallback must remain usable if Google Fonts fail: `system-ui` for both roles, same sizes.

---

## 4. Spacing, radius, elevation

Sleek, not glassy. Depth comes from the navy surface steps. Shadows stay barely there.

### 4.1 Spacing (4 px base)

| Token | Value | Use |
|---|---|---|
| `--space-1` | 4 px | Icon-to-label gap inside a chip |
| `--space-2` | 8 px | Tight stacks, mark-to-wordmark |
| `--space-3` | 12 px | Intra-card padding compact |
| `--space-4` | 16 px | Default stack, card padding |
| `--space-5` | 20 px | Screen horizontal padding |
| `--space-6` | 24 px | Section gap |
| `--space-8` | 32 px | Large section gap |
| `--space-10` | 40 px | Empty-state breathing room |

Tap targets stay ≥ 44×44 px. Primary buttons 48 px tall.

### 4.2 Radius

| Token | Value | Use |
|---|---|---|
| `--radius-sm` | 8 px | Inputs, small chips |
| `--radius-md` | 12 px | Buttons, meter tracks |
| `--radius-lg` | 16 px | Cards, sheets, camera preview |
| `--radius-xl` | 24 px | Bottom sheets top corners |
| `--radius-full` | 999 px | Pills, eye-contact ring, toggles |

Do not mix sharp 0-radius cards with pill buttons. Keep the set above.

### 4.3 Elevation

Prefer a 1-step surface change plus a hairline.

| Level | Dark | Light | Shadow |
|---|---|---|---|
| 0 page | `--bg` | `--bg` | none |
| 1 card | `--surface` + 1 px `--line` | `--surface` + 1 px `--line` | none |
| 2 raised | `--surface-elevated` | `--surface` | `0 1px 2px rgba(2, 6, 23, 0.24)` dark; `0 1px 2px rgba(15, 23, 42, 0.06)` light |
| 3 sheet | `--surface-elevated` | `--surface` | `0 8px 24px rgba(2, 6, 23, 0.32)` dark; `0 8px 24px rgba(15, 23, 42, 0.08)` light |

No glassmorphism, no cyan outer glow, no stacked neumorphism. A live meter may use a 6 px cyan bloom at **12% opacity** — that is the maximum glow in the product.

---

## 5. Iconography

### 5.1 Style

- 24×24 grid, 1.75 px stroke, round caps, round joins.
- Default color `--muted`; active `--cyan` (dark) or `#0E7490` (light).
- No filled cartoon icons, no emoji as UI, no two-tone dating glyphs.
- Optical size: icons sit on a 44 px hit area even when the glyph is 24 px.

### 5.2 Four tabs

| Tab | Label | Glyph | Notes |
|---|---|---|---|
| Today | Today | Small circle with a short horizon tick | A day, not a sunburst |
| 14-Day Map | Map | Four dots on a quiet path | Progress path, not a treasure map |
| Practice Lab | Lab | Flask matching the brand mark, simplified | Ties the tab to the identity |
| Progress | Progress | Two vertical bars, second taller | Measurement, not a trophy |

Active tab: cyan icon + cyan label. Inactive: muted. Labels always visible.

### 5.3 Session states

| State | Glyph | Color | Pairing text |
|---|---|---|---|
| Idle / upcoming | Open circle, 1.75 px | `--muted` | Duration |
| Ready | Circle with a small cyan center dot | `--cyan` | Start |
| Active / running | Play triangle, 16 px, inside 44 px hit | `--cyan` | Remaining `m:ss` |
| Paused | Two vertical bars | `--warning` | “Paused. Your place is saved.” |
| Complete | Check, 1.75 px | `--success` | “Done” / “Block saved.” |
| Locked | Closed lock, simple shackle | `--muted` | “Complete Day N to unlock.” |
| Recording (optional) | 8 px filled circle | `--cyan` | “Recording stays on this device.” |
| Permission denied | Camera or mic with a slash | `--muted` | Fallback sentence, never a red alarm |
| Error | Circle with a short dash | `--danger` | What failed and what still works |

Paused uses warning color **and** the pause glyph **and** the word Paused. Complete uses a check, not a heart.

---

## 6. PWA icons

Navy field, cyan arc, slate flask. Discreet on a home screen.

### 6.1 Required files

| File | Size | Purpose |
|---|---|---|
| `icon-192.png` | 192×192 | Manifest, `"purpose": "any"` |
| `icon-512.png` | 512×512 | Manifest splash / install, `"purpose": "any"` |
| `icon-192-maskable.png` | 192×192 | Manifest, `"purpose": "maskable"` |
| `icon-512-maskable.png` | 512×512 | Manifest, `"purpose": "maskable"` |
| `apple-touch-icon.png` | 180×180 | iOS Home Screen via `<link rel="apple-touch-icon">` |
| `favicon.ico` | 32×32 (and 16×16) | Browser tab; compact monogram is acceptable at 16 px |

Do not mark the same file `"any maskable"`. Maskable padding makes the `any` icon look small.

### 6.2 Artwork

- Background: opaque `#0A1128` to every edge. No transparency on maskable or apple-touch icons (iOS composites transparency on black).
- Flask: filled `#1E293B` or `#334155`, no outline needed at icon sizes.
- Arc and observation dot: `#22D3EE`.
- Optional inner liquid line: `#0F172A` at low contrast, or omit below 192 px.
- No wordmark on the icon. No rounded-rect pre-mask; the OS supplies the mask.
- No terracotta, no cream paper, no amber dot.

### 6.3 Maskable safe zone

The safe zone is a **circle whose diameter is 80% of the icon width** (radius = 40% of width), centered.

| Canvas | Safe-zone diameter | Keep artwork inside |
|---|---|---|
| 192 | 154 px | Flask + arc |
| 512 | 410 px | Flask + arc |
| 180 apple-touch | treat as 144 px circle | Same artwork, slightly padded |

The outer 10% band on each side may be cropped. Only navy background lives there. Artwork corners of an 80% *square* still fall outside the circle — scale to the circle, not the square.

Preview with Chrome DevTools → Application → Manifest → “Show only the minimum safe area,” or [maskable.app](https://maskable.app).

### 6.4 Apple touch icon

- 180×180 PNG, opaque `#0A1128`.
- Same mark as maskable, artwork inside the center 80%.
- iOS rounds the corners itself. Do not pre-round.
- Link from HTML: `rel="apple-touch-icon"` `href="/icons/apple-touch-icon.png"`.

### 6.5 Manifest colors

- `background_color`: `#0A1128`
- `theme_color`: `#0A1128`
- Splash should match the dark page, not white.

---

## 7. Camera overlay

The Camera Mirror is a **practice mirror**, not a dating-app filter. The preview is the user’s unfiltered face. Overlay geometry is optical: framing and lens alignment. No beauty mesh, no face slimming, no heart stickers, no “looks” score.

### 7.1 Preview

- Front camera, mirrored, full width of the 430 px column minus 20 px padding.
- Corner radius `--radius-lg` (16 px).
- No color grade, no vignette, no skin smoothing.

### 7.2 Framing guide

Head-and-shoulders guide, not a beauty oval.

- Shape: rounded rectangle, corner radius 20 px.
- Size: width **62%** of preview width; height **72%** of preview height.
- Position: horizontally centered; top edge at **14%** of preview height so the head sits in the upper half.
- Stroke: 1.25 px, `#F8FAFC` at **22% opacity**.
- Optional corner emphasis: four L-brackets, arm length 16 px, same stroke at **36% opacity**. Brackets read as a camera viewfinder; a heavy full box reads as a dating crop.
- Fill: none.

Caption under the preview, Inter 13/18: “Centered” / “Move back a little” / “More light helps.”

### 7.3 Eye-contact ring (lens level)

The ring sits where the user should look: toward the **front lens**, not toward the middle of their own face on screen.

- Shape: circle.
- Diameter: **20%** of preview width, clamped to **72–104 px**.
- Position: horizontally centered; **center of the ring at 11%** of preview height (near the top edge, under the lens / Dynamic Island as layout allows). If the preview itself starts below the header, keep the ring in the top 16% of the preview.
- Idle / looking aside:
  - Outer halo: 3 px, `#0A1128` at **28% opacity** (keeps the ring visible on light scenes).
  - Stroke: 1.5 px, `#F8FAFC` at **40% opacity**.
  - Inner dot: 4 px, `#F8FAFC` at **28% opacity**.
- Looking toward the lens:
  - Stroke becomes `#22D3EE` at **70% opacity**.
  - Inner dot `#22D3EE` at **80% opacity**.
  - Optional fill `#22D3EE` at **12% opacity**. No pulse loop.
- Fill transition: 120 ms. Instant if `prefers-reduced-motion: reduce`.

Always pair the ring with text: “Looking toward the lens” / “Looking aside” / “Face the camera.” Color and fill are never the only gaze signal.

### 7.4 What the overlay must not do

- No landmark mesh drawn on the face.
- No attractiveness, symmetry, or “smile more” scoring.
- No animated arrows bouncing toward the lens.
- No red flash when gaze drifts. Aside is a muted caption, not a failure.

---

## 8. Voice meters

Meters should feel like a small lab readout: named, numbered, calm. Scientific enough to trust, warm enough to practice with. They describe the user’s own take. They do not grade attractiveness or “vocal fry.”

Shared chrome:

- Each meter is a card on `--surface`, 16 px padding, `--radius-lg`.
- Name on the left (Inter 13/18, `--muted`). Value on the right (Inter 14/20, 600, tabular, `--ink`).
- Track height 8 px, radius 999 px, track color `#1E293B` dark / `#E2E8F0` light.
- Live fill or marker: `#22D3EE` dark, `#0E7490` light.
- Every meter has a **word label** as well as a graphic.

### 8.1 Pitch

- Horizontal track representing the user’s sampled range after a 3-second baseline.
- A 10 px circular marker rides the track. Marker fill `#22D3EE`, 2 px ring `#0A1128` so it stays visible on the cyan comfort band.
- Comfort band: a rounded segment covering the middle of the user’s own range, fill `#22D3EE` at **18% opacity**. Not a universal “sexy voice” window.
- Readout: `168 Hz` plus band word **Low / Comfortable / High**, relative to that user.
- Empty: track + “Start listening.” Held: last Hz remains after Stop.

### 8.2 Volume

- Continuous bar, not a 1980s LED rainbow.
- Fill `#22D3EE`. Peak-hold tick: 2 px, `#F8FAFC` at 70% opacity (dark) or `#0F172A` (light).
- Word label: **Quiet / Clear / Loud**. Loud is not red. Quiet is not a scolding.
- Optional numeric: relative 0–100, labeled Estimate.

### 8.3 Pause

- Timeline ribbon, 24 px tall, full card width.
- Speech: `#94A3B8` segments at 80% opacity.
- Silence: gaps of `--bg` / card surface.
- Silent pause ≥ 0.6 s: a 2 px `#22D3EE` tick above the gap.
- Filled pause (“um”, “uh”): a 6 px `#FBBF24` dot, plus the running count in text.
- Readout: `Silent 2 · Filled 1`. Counts are text first; the ribbon is secondary.
- If speech recognition is unavailable, keep the ribbon from mic energy if possible, and let filled pauses be entered manually.

### 8.4 After the take

A quiet summary: pace, pause counts, pitch range, labeled **Estimate**. Compare to the user’s last take, not to a public figure. No letter grades, no “alpha voice,” no red failure state for a quiet take.

---

## 9. Motion and restraint

- UI duration cap 200 ms, ease-out, no spring overshoot.
- Meter marker may follow at 80 ms. Reduced motion: jump to value.
- Forbidden: confetti, pulsing neon, looping glow, shake, beauty-filter shimmer, celebratory sound.

---

## 10. Accessibility recap

- WCAG AA for text. Tokens in §2 were measured against their backgrounds.
- Dark muted `#94A3B8` is for dark surfaces only.
- Light accent text is `#0E7490`, not `#22D3EE`.
- Cyan buttons use `#0A1128` labels.
- Focus visible in both themes.
- Meters, gaze, and session state always include words.

---

## 11. Out of identity

Hearts, couple photography, neon dating gradients, terracotta paper, Fraunces editorial styling, trophy icons, and any mark that could be read as a dating-app logo.
