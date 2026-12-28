# CharmLab Brand Kit — v2: Midnight Navy & Electric Cyan

Visual identity for CharmLab, a mobile-first PWA for everyday social and dating confidence. The user rejected the earlier terracotta / espresso "editorial warmth" direction and chose **Midnight Navy & Electric Cyan**: sleek, modern, high-confidence, minimal, and discreet on a phone home screen.

This v2 kit replaces the v1 palette, typography, and icons. The v1 icon files (`icon-1-warm-spark.png`, `icon-2-voice-wave.png`, `icon-3-monogram-cl.png`) are kept only for reference and should not be used.

Design principles:
- **Dark-first.** Midnight navy is the signature surface; light mode is a crisp ice-white counterpart for daytime readability.
- **Cyan is a signal, not a wash.** Use electric cyan for the primary action, active states, progress, and live meters. Keep large areas navy, ice, or slate.
- **Clean geometry.** Simple shapes, generous spacing, thin borders, soft cyan glows only on key moments (active day, live meter, completion).
- **Discreet.** Nothing in the icon or UI should announce "dating" or "self-help" to someone glancing at the phone.

Avoid: terracotta/amber warmth, serif editorial styling, hearts, pickup-artist imagery, and heavy purple AI-sparkle gradients. Indigo is used only as a subtle depth accent.

---

## 1. Color tokens

### Core palette

| Role | Name | Hex |
| --- | --- | --- |
| Navy deep | Midnight Navy | `#0A1128` |
| Navy base | Slate Navy | `#0F172A` |
| Navy raised | Deep Indigo Navy | `#131C31` |
| Navy line | Navy Border | `#1E2A47` |
| Cyan | Electric Cyan | `#06B6D4` |
| Cyan bright | Bright Cyan | `#22D3EE` |
| Cyan glow | Neon Cyan | `#00E5FF` |
| Cyan soft | Ice Cyan | `#67E8F9` |
| Cyan deep | Deep Teal Cyan (light-mode accent) | `#0E7490` |
| Depth | Cobalt | `#2563EB` |
| Depth | Indigo | `#4F46E5` |
| Neutral | Ice White | `#F8FAFC` |
| Neutral | Cool Slate | `#E2E8F0` |
| Neutral | Slate Text | `#475569` |

### Light mode

| Token | Hex | Use |
| --- | --- | --- |
| `--bg` | `#F8FAFC` | App background (ice white) |
| `--surface` | `#FFFFFF` | Cards, sheets, drill panels |
| `--surface-raised` | `#FFFFFF` | Modals, floating timer (use shadow + border) |
| `--surface-tint` | `#ECFEFF` | Soft cyan tint behind active blocks or tips |
| `--text-primary` | `#0A1128` | Headings and body (midnight navy) |
| `--text-muted` | `#475569` | Secondary labels, timestamps, hints |
| `--accent-primary` | `#0E7490` | Primary buttons, links, active day (deep cyan for contrast on white) |
| `--accent-primary-pressed` | `#155E75` | Pressed primary button |
| `--accent-on-primary` | `#FFFFFF` | Text/icons on the primary button |
| `--accent-bright` | `#06B6D4` | Progress fills, meter bars, decorative highlights (not small text) |
| `--accent-secondary` | `#4F46E5` | Indigo secondary chips, depth accents |
| `--accent-secondary-soft` | `#2563EB` | Cobalt highlights, charts |
| `--success` | `#047857` | Completed block, saved state |
| `--meter-low` | `#CBD5E1` | Meter idle / below target |
| `--meter-mid` | `#67E8F9` | Meter approaching target |
| `--meter-good` | `#06B6D4` | Meter in target range |
| `--meter-high` | `#B45309` | Meter above target (too fast / too loud), amber, not an error red |
| `--warning` | `#B45309` | Gentle caution |
| `--danger` | `#BE123C` | Destructive actions only (delete recording) |
| `--border` | `#E2E8F0` | Dividers, card outlines |
| `--focus-ring` | `#0E7490` | Keyboard / accessibility focus |
| `--glow` | `rgba(6, 182, 212, 0.25)` | Soft cyan glow on active elements |

### Dark mode (signature)

| Token | Hex | Use |
| --- | --- | --- |
| `--bg` | `#0A1128` | App background (midnight navy) |
| `--surface` | `#0F172A` | Cards, sheets, drill panels |
| `--surface-raised` | `#131C31` | Modals, floating timer, bottom sheets |
| `--surface-tint` | `#0E2A3A` | Subtle cyan-navy tint behind active blocks |
| `--text-primary` | `#F1F5F9` | Headings and body (ice white) |
| `--text-muted` | `#94A3B8` | Secondary labels, timestamps, hints |
| `--accent-primary` | `#22D3EE` | Primary buttons, active day, progress |
| `--accent-primary-pressed` | `#06B6D4` | Pressed primary button |
| `--accent-on-primary` | `#0A1128` | Text/icons on the cyan button (navy on cyan) |
| `--accent-bright` | `#00E5FF` | Glow highlights, live meter peak, completion moment |
| `--accent-secondary` | `#818CF8` | Indigo secondary chips, depth accents |
| `--accent-secondary-soft` | `#3B82F6` | Cobalt highlights, charts |
| `--success` | `#34D399` | Completed block, saved state |
| `--meter-low` | `#334155` | Meter idle / below target |
| `--meter-mid` | `#67E8F9` | Meter approaching target |
| `--meter-good` | `#22D3EE` | Meter in target range |
| `--meter-high` | `#FBBF24` | Meter above target, amber, not an error red |
| `--warning` | `#FBBF24` | Gentle caution |
| `--danger` | `#FB7185` | Destructive actions only |
| `--border` | `#1E2A47` | Dividers, card outlines |
| `--focus-ring` | `#22D3EE` | Keyboard / accessibility focus |
| `--glow` | `rgba(34, 211, 238, 0.35)` | Soft cyan glow on active elements |

### Contrast notes (WCAG)

- Light: navy text `#0A1128` on ice `#F8FAFC` is about 17.9:1. Muted `#475569` on ice is about 7.2:1.
- Light: bright cyan `#06B6D4` on white is only about 2.3:1, so never use it for text or button labels in light mode. Use deep cyan `#0E7490` (about 5.4:1 with white text) for buttons and links; keep `#06B6D4` for fills, bars, and decoration.
- Dark: bright cyan `#22D3EE` on midnight `#0A1128` is about 10.3:1; navy `#0A1128` text on a `#22D3EE` button is the same ratio. Neon `#00E5FF` on navy is about 12.2:1.
- Dark: muted `#94A3B8` on `#0A1128` is about 7.3:1 and on raised `#131C31` about 6.6:1.
- Indigo `#4F46E5` with white text is about 6.3:1; `#818CF8` on navy is about 6.3:1.

### CSS starter

```css
:root {
  color-scheme: light dark;

  /* Light mode */
  --bg: #F8FAFC;
  --surface: #FFFFFF;
  --surface-raised: #FFFFFF;
  --surface-tint: #ECFEFF;
  --text-primary: #0A1128;
  --text-muted: #475569;
  --accent-primary: #0E7490;
  --accent-primary-pressed: #155E75;
  --accent-on-primary: #FFFFFF;
  --accent-bright: #06B6D4;
  --accent-secondary: #4F46E5;
  --accent-secondary-soft: #2563EB;
  --success: #047857;
  --meter-low: #CBD5E1;
  --meter-mid: #67E8F9;
  --meter-good: #06B6D4;
  --meter-high: #B45309;
  --warning: #B45309;
  --danger: #BE123C;
  --border: #E2E8F0;
  --focus-ring: #0E7490;
  --glow: rgba(6, 182, 212, 0.25);
}

@media (prefers-color-scheme: dark) {
  :root {
    --bg: #0A1128;
    --surface: #0F172A;
    --surface-raised: #131C31;
    --surface-tint: #0E2A3A;
    --text-primary: #F1F5F9;
    --text-muted: #94A3B8;
    --accent-primary: #22D3EE;
    --accent-primary-pressed: #06B6D4;
    --accent-on-primary: #0A1128;
    --accent-bright: #00E5FF;
    --accent-secondary: #818CF8;
    --accent-secondary-soft: #3B82F6;
    --success: #34D399;
    --meter-low: #334155;
    --meter-mid: #67E8F9;
    --meter-good: #22D3EE;
    --meter-high: #FBBF24;
    --warning: #FBBF24;
    --danger: #FB7185;
    --border: #1E2A47;
    --focus-ring: #22D3EE;
    --glow: rgba(34, 211, 238, 0.35);
  }
}

/* Optional manual override: <html data-theme="dark"> / data-theme="light" */
:root[data-theme="dark"] {
  --bg: #0A1128;
  --surface: #0F172A;
  --surface-raised: #131C31;
  --surface-tint: #0E2A3A;
  --text-primary: #F1F5F9;
  --text-muted: #94A3B8;
  --accent-primary: #22D3EE;
  --accent-primary-pressed: #06B6D4;
  --accent-on-primary: #0A1128;
  --accent-bright: #00E5FF;
  --accent-secondary: #818CF8;
  --accent-secondary-soft: #3B82F6;
  --success: #34D399;
  --meter-low: #334155;
  --meter-mid: #67E8F9;
  --meter-good: #22D3EE;
  --meter-high: #FBBF24;
  --warning: #FBBF24;
  --danger: #FB7185;
  --border: #1E2A47;
  --focus-ring: #22D3EE;
  --glow: rgba(34, 211, 238, 0.35);
}

:root[data-theme="light"] {
  --bg: #F8FAFC;
  --surface: #FFFFFF;
  --surface-raised: #FFFFFF;
  --surface-tint: #ECFEFF;
  --text-primary: #0A1128;
  --text-muted: #475569;
  --accent-primary: #0E7490;
  --accent-primary-pressed: #155E75;
  --accent-on-primary: #FFFFFF;
  --accent-bright: #06B6D4;
  --accent-secondary: #4F46E5;
  --accent-secondary-soft: #2563EB;
  --success: #047857;
  --meter-low: #CBD5E1;
  --meter-mid: #67E8F9;
  --meter-good: #06B6D4;
  --meter-high: #B45309;
  --warning: #B45309;
  --danger: #BE123C;
  --border: #E2E8F0;
  --focus-ring: #0E7490;
  --glow: rgba(6, 182, 212, 0.25);
}
```

PWA theme colors: set `theme_color` to `#0A1128` and `background_color` to `#0A1128` in the manifest so the splash screen matches the dark-first icon.

---

## 2. Typography

Modern geometric/humanist sans-serif pairing, both on Google Fonts and easy to self-host for the PWA.

| Role | Font | Weights | Why |
| --- | --- | --- | --- |
| Display / headings | **Plus Jakarta Sans** (alternate: **Outfit**) | 600, 700 | Clean geometric sans with a confident, modern feel. Use for screen titles, day titles, the wordmark, and big numbers. |
| UI / body | **Inter** | 400, 500, 600 | Highly legible humanist sans at small sizes on phones. Use for instructions, buttons, timers, and labels. |
| Numbers / timers | **Inter**, tabular figures (`font-variant-numeric: tabular-nums`) | 600 | Keeps countdown digits from shifting as they tick. |

Fallbacks:

```css
--font-display: "Plus Jakarta Sans", "Outfit", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
--font-ui: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
```

Mobile type scale:

| Style | Size / line height | Font | Tracking |
| --- | --- | --- | --- |
| Display (Day 1 vs Day 14 numbers) | 36 / 42 | Plus Jakarta Sans 700 | -0.02em |
| Screen title | 28 / 34 | Plus Jakarta Sans 700 | -0.015em |
| Section heading | 22 / 28 | Plus Jakarta Sans 600 | -0.01em |
| Card title | 18 / 24 | Plus Jakarta Sans 600 | 0 |
| Body | 17 / 26 | Inter 400 | 0 |
| Button | 17 / 22 | Inter 600 | 0 |
| Caption / meta | 14 / 20 | Inter 500 | 0 |
| Micro label | 12 / 16 | Inter 600, uppercase optional | 0.06em |
| Timer | 44 / 48 | Inter 600, tabular | -0.01em |

Keep body text at 16px or larger. Use slightly tight tracking on large headings only; never tighten body text. Minimum tap target 44 x 44 px.

Wordmark: "CharmLab" set in Plus Jakarta Sans 700, written as one word with capital C and L. Midnight navy on ice in light mode; ice white on midnight navy in dark mode, optionally with the "Lab" portion in bright cyan `#22D3EE`. No tagline locked into the mark.

---

## 3. Voice and micro-copy

### Tone

- **Encouraging, not hyped.** Celebrate small, real progress. No "crush it", "dominate", or "become magnetic".
- **Grounded.** Talk about practice, reps, and noticing what changed. No promises about other people's reactions.
- **Calm and plain.** Short sentences. Speak like a thoughtful coach, not a salesperson. The sleek visual style should not make the copy cold.
- **Discreet.** Copy should be fine if someone glances at the screen. Avoid words like "dating hack", "seduction", or "game". Prefer "conversation", "presence", "connection".
- **Forgiving.** Pauses, missed days, and short sessions are normal. Never shame a gap, and never reset progress as a punishment.

### Words to use

practice, rep, presence, warmth, pace, pause, listen, notice, pick up where you left off, a few minutes

### Words to avoid

alpha, hack, dominate, crush, rizz, seduce, unlock your power, streak broken, you failed, don't lose your progress

### Pause and resume

| Moment | Copy |
| --- | --- |
| Pause button | Pause |
| Paused state | Paused. Your place is saved. |
| Resume button | Continue |
| Resume card on return | Pick up where you left off: Day 4, part 2 of 4. |
| Resume card, later the same day | Still here when you're ready. About 6 minutes left today. |
| Leaving mid-session | Saved. Come back anytime today or tomorrow. |
| App reopened after closing | Welcome back. Day 4, part 2 is right where you left it. |
| Next chunk available | Nice. That's one part done. Take the next when it suits you. |
| Busy-day option | Short on time? Do the 5-minute version. |
| Missed a day | Yesterday's session is still waiting. No catching up required. |
| Session complete | Done for today. Notice one conversation later and see how it felt. |
| Timer finished a block | Block complete. Breathe, then continue or pause here. |

### Other friendly examples

- Start of day: "Today: warmer openings. About 16 minutes, in four short parts."
- Recording prompt: "Record a short answer. Only you will see it. It stays on this phone."
- Low meter, pace: "A little quick. Try one calm pause."
- Meter in range: "Good pace. Keep that ease."
- Permission for camera: "The camera checks eye contact on your device. Nothing is uploaded."
- Empty progress: "Your first recording will show up here."

---

## 4. App icon concepts (v2)

All three are 1024 x 1024 PNGs, full-bleed squares with no text, no letters, and no pre-rounded corners. iOS and Android apply their own corner mask, so the navy artwork runs edge to edge. (The first generation pass produced icons drawn as rounded tiles on black or white margins; those were regenerated so the navy fills every corner.)

### Concept 1: Pulse spark
File: `/workspace/charmlab/brand/v2-icon-1-pulse-spark.png`

A sleek, faceted four-pointed prism spark in glowing electric cyan, centered on deep midnight navy with a soft cobalt-indigo halo. The facets give it a crisp, gem-like, geometric feel, and a tiny ice-white glint sits at the core.

- **Strengths:** Most premium and distinctive of the three. The glow reads as energy and confidence, and the dark field stands out cleanly on both light and dark home screens. Strong candidate for a brand mark that can also be reused small in the app header.
- **Watch-outs:** Four-point sparkles are widely used for AI features, so some people may read it as "AI" rather than "charisma". The fine facet lines soften at very small sizes (about 40 px), though the overall star silhouette stays clear.

### Concept 2: Cyan wave
File: `/workspace/charmlab/brand/v2-icon-2-cyan-wave.png`

A modern minimalist acoustic pulse: five rounded vertical bars, symmetric, with a tall electric-cyan center bar, cyan mid bars, and cobalt outer bars, flanked by faint thin cyan ripple arcs on midnight navy.

- **Strengths:** Clearest link to voice, pacing, and speaking practice, which matches the on-device voice meters. The bars stay crisp and readable at small icon sizes. Easy to extend into an in-app motif for the live voice meter and progress.
- **Watch-outs:** Bar-style waveforms are common among audio, podcast, and voice-assistant apps, so it is the least ownable. The ripple arcs are faint and may disappear at small sizes, which is fine because the bars carry the mark.

### Concept 3: Orbit rings
File: `/workspace/charmlab/brand/v2-icon-3-orbit-rings.png`

Two clean, thin intersecting rings side by side: one glowing electric cyan, one crisp ice white, overlapping on midnight navy with a soft glow where they meet. The overlap suggests two people and the space between them.

- **Strengths:** Strongest symbol of one-on-one chemistry and connection, which fits the everyday social and dating focus and sets CharmLab apart from speech-rehearsal apps. Very minimal, elegant, and discreet. The thin strokes feel refined and modern.
- **Watch-outs:** The thin ring strokes are the most delicate of the three and could look lighter at very small sizes; a production pass could thicken the strokes slightly (about 1.3x) for 40 px rendering. The two-circle overlap is a familiar motif, so the cyan/white-on-navy treatment is what makes it CharmLab's.

### Comparison

| | Pulse spark | Cyan wave | Orbit rings |
| --- | --- | --- | --- |
| Core idea | Energy, spark, presence | Voice, pace, rhythm | One-on-one chemistry |
| Small-size legibility | Good | Excellent | Good (thin strokes) |
| Distinctiveness | High, but AI-sparkle association | Medium (common audio motif) | Medium-high |
| Discreet on home screen | Yes | Yes | Yes, most understated |
| Best fit | Confident, premium brand mark | Voice-coaching emphasis | Social / dating connection emphasis |

### Recommendation

**Concept 3 (orbit rings)** is the best default for CharmLab's positioning around everyday social and dating confidence, because it signals connection rather than speeches or AI. **Concept 1 (pulse spark)** is the strongest alternative if the priority is a bold, premium, eye-catching mark. **Concept 2 (cyan wave)** is the most literal about voice practice and works well as an in-app meter motif even if it is not chosen as the icon.

A useful combination: use Concept 3 as the app icon, and borrow the cadence bars from Concept 2 for the in-app voice meters and session progress.

The user has not chosen an icon yet.
