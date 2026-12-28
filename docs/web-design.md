# CharmLab — UX/UI Design Spec (v1)

Mobile-first PWA for everyday social and dating charisma practice. This document is the visual and interaction contract for builders. It does not contain application code.

**Companion:** product rules, persistence keys, streak math, and the acceptance checklist live in [`docs/pm-brief.md`](./pm-brief.md). Where this spec and the brief both speak, follow the brief for *behavior* and this spec for *layout, states, copy, accessibility, and motion*.

---

## 0. Design intent

CharmLab should feel like a precise, private instrument you open for sixteen minutes: midnight navy, crisp type, one thing to do next. The user is an adult practicing privately. The interface stays discreet on a phone in a café, a train, or a bedroom.

**Promise on screen:** show up, practice a small behavior, pause without losing your place, and see that you are changing.

**Aesthetic:** sleek modern. Deep midnight navy surfaces. Electric cyan accents used sparingly. Cool-white type. Clean light mode remains available.

**Platform:** mobile-first PWA, iOS Safari safe-area friendly, installable. Desktop uses the same phone-width column and the same bottom nav.

**Modes:** **dark mode is primary.** Light mode is fully supported. Appearance defaults to Dark. Settings also offers Light and System.

---

## 1. Foundations

### 1.1 Viewport, safe areas, and the app shell

- Design for **360–430 px** width first. Verify at 360, 390, and 430.
- Use `viewport-fit=cover`. Pad the shell with `env(safe-area-inset-*)` on all four sides.
- Top chrome sits below the status bar / Dynamic Island. Bottom nav sits above the home indicator. Content never draws under either.
- Minimum tap target **44×44 px**. Preferred primary controls **48 px** tall.
- Standalone (Add to Home Screen) and in-browser Safari both respect safe areas. No layout shift when the URL bar collapses: the session timer and Pause control stay put.
- Theme color matches the current background token (`#0A1128` in dark, `#F8FAFC` in light) so the iOS status bar blends with the page.
- `color-scheme: dark light` so native form controls follow the theme. Dark is listed first.

**Shell stack (top to bottom)**

1. Safe-area top inset  
2. App header (wordmark + optional overflow)  
3. Scrollable main  
4. Bottom tab bar + safe-area bottom inset  

The session player is a full-screen layer *inside* the shell. The tab bar may remain visible. Pause stays reachable above the tab bar at all times.

### 1.2 Desktop

- Viewport wider than 480 px: center a **430 px** column on a full-bleed midnight navy (or light) background.
- Same header, same bottom nav, same type scale. No sidebar, no stretched dashboard, no multi-column lab.
- Column has a hairline left and right edge (`--line`) so it reads as a phone on a desk, without a fake device bezel or drop shadow.
- Pointer hover is a 6% cool-white wash on interactive rows in dark mode, and a 4% navy wash in light mode. Keyboard focus rings remain visible.

### 1.3 Color tokens

Accents are tools, not decoration. Most of the UI is navy, slate, and cool-white. Cyan marks the current action, the active tab, and live meters.

#### Dark (primary)

| Token | Hex | Use |
|---|---|---|
| `--bg` | `#0A1128` | Page background |
| `--bg-subtle` | `#0F172A` | Recessed wells, timer field |
| `--raised` | `#131C31` | Cards, sheets |
| `--raised-2` | `#1E293B` | Tab bar, elevated cards, segmented control |
| `--ink` | `#F8FAFC` | Primary text, icons |
| `--muted` | `#94A3B8` | Secondary text, captions, inactive tabs |
| `--line` | `#334155` | Hairlines, dividers |
| `--cyan` | `#22D3EE` | Primary accent, active tab, live meter, focus |
| `--cyan-strong` | `#06B6D4` | Pressed accent, secondary cyan |
| `--cyan-soft` | `#123044` | Selected chip wash, Quick Mode wash |
| `--on-accent` | `#0A1128` | Text and icons on cyan fill |
| `--success` | `#34D399` | Complete |
| `--danger` | `#F87171` | Destructive only (delete recordings) |

#### Light (supported)

| Token | Hex | Use |
|---|---|---|
| `--bg` | `#F8FAFC` | Page background |
| `--bg-subtle` | `#F1F5F9` | Recessed wells |
| `--raised` | `#FFFFFF` | Cards, sheets |
| `--raised-2` | `#F1F5F9` | Tab bar, elevated cards |
| `--ink` | `#0F172A` | Primary text, icons |
| `--muted` | `#475569` | Secondary text, captions |
| `--line` | `#E2E8F0` | Hairlines, dividers |
| `--cyan` | `#0E7490` | Primary accent on light surfaces (AA text and fill) |
| `--cyan-strong` | `#155E75` | Pressed accent |
| `--cyan-soft` | `#ECFEFF` | Selected chip wash, Quick Mode wash |
| `--on-accent` | `#F8FAFC` | Text on cyan fill |
| `--success` | `#047857` | Complete |
| `--danger` | `#B91C1C` | Destructive only |

**Why light cyan differs:** `#22D3EE` and `#06B6D4` fail contrast on `#F8FAFC` (1.73:1 and 2.32:1). Light mode uses `#0E7490` for text, icons, and fills. Dark mode keeps the electric pair.

**Contrast (measured):**

- Dark: `#F8FAFC` on `#0A1128` 17.86:1; on `#1E293B` 13.98:1. `#94A3B8` on `#0A1128` 7.29:1; on `#1E293B` 5.71:1. `#22D3EE` on `#0A1128` 10.34:1; on `#1E293B` 8.09:1. `#0A1128` on `#22D3EE` 10.34:1.
- Light: `#0F172A` on `#F8FAFC` 17.06:1. `#475569` on `#F8FAFC` 7.24:1. `#0E7490` on `#F8FAFC` 5.12:1. `#F8FAFC` on `#0E7490` 5.12:1.
- Do not put cool-white or white text on `#22D3EE` or `#06B6D4` (about 1.7–2.4:1, fails AA). Dark-mode primary buttons are cyan fill with `#0A1128` labels.
- Do not use `#94A3B8` as muted text in light mode (2.45:1 on `#F8FAFC`).

Focus ring: 2 px `--cyan` with 2 px offset, visible in both modes.

### 1.4 Typography

Sleek geometric sans. Load Plus Jakarta Sans and Inter; system UI is the fallback.

| Role | Face | Size / line | Weight |
|---|---|---|---|
| Display (day title, timer) | Plus Jakarta Sans | Timer 56/60; day title 28/34 | 600 |
| Title | Plus Jakarta Sans | 22/28 | 600 |
| Body | Inter | 16/24 | 400 |
| Label / tab | Inter | 12/16 | 600, tracking +0.02em |
| Caption | Inter | 13/18 | 400 |
| Numeric timer | Plus Jakarta Sans, tabular figures | 56/60 | 600 |

- Body never below 16 px. Captions never below 13 px.
- Line length in the column stays comfortable; no justified text.
- Avoid all-caps except short labels (tab names stay title case: Today, Map, Lab, Progress — see §1.6).

### 1.5 Space, radius, elevation

- Base unit 4 px. Screen padding 20 px horizontal, 16 px vertical between sections.
- Radius: 12 px cards, 10 px buttons, 999 px pills and the eye-contact ring.
- Elevation is a hairline and a 1-step surface change (`--bg` → `--raised` → `--raised-2`). No drop shadows, no glassmorphism, no gradients, no cyan glow.
- Dividers are 1 px `--line`.

### 1.6 Bottom navigation

Four tabs, always in this order:

| Tab | Label | Icon idea (stroke, 24 px) |
|---|---|---|
| Today | Today | Sun / small circle |
| 14-Day Map | Map | Path of dots |
| Practice Lab | Lab | Waveform |
| Progress | Progress | Two bars |

- Bar height 56 px plus safe-area bottom. Each tab is at least 44 px tall and equally wide. Bar surface is `--raised-2`.
- Active: cyan icon + label. Inactive: muted.
- Labels always visible (icon-only is not enough).
- App opens on **Today**.
- During an active timed block, tabs stay visible. Leaving the player via a tab **pauses and persists** remaining time; it does not discard the block.

### 1.7 Header

- Left: wordmark **CharmLab** in Plus Jakarta Sans, 18 px, weight 600.
- Right: overflow (⋯) opening Settings: appearance (Dark / Light / System), privacy, delete local data, install hint.
- On camera or mic screens, a compact privacy line sits under the header: **100% Private — Stays on Your Device**.

### 1.8 Iconography and imagery

- Stroke icons, 1.75 px, rounded caps, ink or muted. No emoji as UI.
- No stock photos of couples, no “alpha” posing, no neon glow or bloom around cyan.
- Camera preview is the user’s own face, unfiltered. No beauty smoothing.

---

## 2. Information architecture

```
Today (home)
  ├─ idle: day card, 4 blocks, Quick Mode, streak, Resume card
  ├─ in session: player (block list, timer, Pause/Resume)
  └─ Quick Mode player (5 min, 3 steps)

Map
  └─ days 1–14; tap unlocked → day overview → player
     tap locked → locked sheet (title + unlock copy)

Lab
  ├─ Drills (replay unlocked blocks)
  ├─ Voice
  ├─ Camera
  └─ Coach

Progress
  ├─ streak + completion
  ├─ Day 1 vs Day 14
  ├─ 1–5 scorecard history
  └─ Settings entry

Settings (sheet)
  appearance, privacy, delete data, install
```

Onboarding (first launch, under two minutes, not a fifth tab):

1. One sentence on what the 14 days train.  
2. Choose focus: Social, Dating, or Both.  
3. Privacy promise. Camera and mic explained **before** any permission prompt.  
4. Land on Today, Day 1.

Skip is allowed after the privacy screen. Permissions are requested only when the user opens Voice, Camera, or a recording block.

---

## 3. Screen-by-screen layout

Wireframes are 390 px mental models. Padding 20 px. Tab bar at the bottom. Default appearance is dark navy.

### 3.1 Today — idle

```
┌─────────────────────────────┐
│ CharmLab                 ⋯  │
│                             │
│ Day 4                       │
│ Warm openings               │
│ About 16 min · 4 blocks     │
│                             │
│ ┌ Resume ─────────────────┐ │  ← only if a block is paused
│ │ Block 2 · 1:42 left     │ │
│ │ [ Resume ]              │ │
│ └─────────────────────────┘ │
│                             │
│ ○ Warm-up          3 min    │
│ ● Core skill       4 min    │  ← current / next
│ ○ Chemistry rep    4 min    │
│ ○ Micro-rep        3 min    │
│                             │
│ [ Start today’s session ]   │
│                             │
│ ┌ Quick Mode ─────────────┐ │
│ │ 5 minutes          [○]  │ │  ← toggle
│ │ Warm-up, one rep, note  │ │
│ └─────────────────────────┘ │
│                             │
│ Streak 6 · Shown up today   │
├─────────────────────────────┤
│ Today   Map   Lab  Progress │
└─────────────────────────────┘
```

**Layout rules**

- Day number is a caption; title is the display line.
- Block rows are 56 px min height: status mark, name, duration. Entire row is tappable and starts that block (blocks may be done in any order).
- Primary button starts the next incomplete block, or the first block if none started.
- **Quick Mode** is a card with a real toggle (switch), not a buried link. Turning it on reveals the 5-minute plan and a **Start Quick Mode** button. Turning it off returns to the full day. The toggle does not start the timer by itself.
- Streak sits at the bottom of the scroll, quiet: “Streak 6” plus a one-line status (“Shown up today” / “A rest day is fine” / “Come back when you can”).
- If the full day is already complete, the primary button becomes **Review today’s blocks**. Quick Mode remains available.
- If the program is finished (Day 14 complete), Today shows a completion card and a path to Progress for the Day 1 / Day 14 comparison.

**Empty / first launch:** Day 1, four blocks, no Resume card, streak “—”. Copy: “Fourteen short days. Start with Day 1.”

### 3.2 Today — in session (player)

The player replaces the Today scroll. Header stays. Tab bar stays. Pause is a large control above the tab bar.

```
┌─────────────────────────────┐
│ Day 4 · Block 2 of 4     ✕  │
│                             │
│ Core skill                  │
│ Ask one follow-up           │
│                             │
│         1:42                │  ← remaining, large
│      remaining              │
│                             │
│ [ Pause ]                   │  ← 48 px, full width
│                             │
│ Prompt                      │
│ They mention a trip.        │
│ Ask about one detail        │
│ before you share yours.     │
│                             │
│ Blocks                      │
│ ✓ Warm-up                   │
│ ▶ Core skill     1:42       │
│ ○ Chemistry rep             │
│ ○ Micro-rep                 │
│                             │
│ 100% Private — Stays on     │
│ Your Device   (if recording)│
├─────────────────────────────┤
│ Today   Map   Lab  Progress │
└─────────────────────────────┘
```

**Player anatomy**

1. **Top:** day, block index, close (✕) which pauses and returns to Today idle with the Resume card.  
2. **Block title** and one-line skill.  
3. **Large remaining time** (`m:ss`), tabular, centered, on `--bg-subtle`. This is the visual anchor.  
4. **Pause / Resume** — one control that swaps label and icon. Cyan fill, `--on-accent` label.  
5. **Prompt** — the drill instruction, 16 px, short. Optional “Show an example” disclosure.  
6. **Block list** — four rows with complete / active / upcoming. Tapping another incomplete block pauses the current one (persist) and asks: “Pause this block and open Warm-up?” Confirm / Stay.  
7. Optional **record** control for blocks that offer a take. Recording is never required to finish.  
8. When remaining hits 0: block marks complete, a short complete state appears (see §4), then **Next block** or **Back to Today**.

**Paused player**

- Timer freezes on the exact remaining second.  
- Pause becomes **Resume**.  
- A muted line: “Paused. Your place is saved.”  
- Resume restores the same day, block, and second.

**Quick Mode player**

Same player chrome. Header: “Quick Mode · 5 min”. Three steps instead of four blocks: Warm-up, one core rep, one micro-rep. Completing Quick Mode marks the calendar day as shown up. It does not complete the four blocks and does not unlock the next day. End copy: “That counts as showing up. The full day is still here when you want it.”

**Close / background / lock**

Hiding the app, locking the phone, or switching tabs pauses and writes remaining seconds. On return, Today shows the Resume card. Resume must land on the same second.

### 3.3 14-Day Map

```
┌─────────────────────────────┐
│ 14-Day Map                  │
│ Presence, then voice,       │
│ then conversation.          │
│                             │
│ ● 1  Baseline               │  complete
│ ● 2  Grounded posture       │  complete
│ ● 3  Listening              │  complete
│ ◉ 4  Warm openings          │  current
│ ○ 5  Follow-up questions    │  locked
│ ○ 6  …                      │  locked (title visible)
│ …                           │
│ ○ 14 Day 14 comparison      │
├─────────────────────────────┤
│ Today   Map   Lab  Progress │
└─────────────────────────────┘
```

- Vertical path, days in order. A thin slate line connects the dots.  
- **Complete:** filled success mark, title, “Done”. Tappable to revisit.  
- **Current:** cyan ring, title, “Continue” or “Start”.  
- **Locked:** muted title still visible, lock mark, not startable. Tap opens a sheet: title, one-line description, “Complete Day N to unlock.”  
- Day 1 and Day 14 rows carry a small “Recording” caption so the proof moments are findable.  
- No calendar dates required. This is a path, not a planner.

### 3.4 Practice Lab

Lab is a skill room, separate from the daily timer. Segmented control under the header:

**Drills · Voice · Camera · Coach**

Default segment: **Drills**. Privacy line visible on Voice, Camera, and any drill that can record.

#### Drills

- List of replayable blocks from **unlocked** days, grouped by day or by skill (Warmth, Listening, Voice, Presence).  
- Each row: skill name, source day, duration. Tap opens the same player, without advancing the 14-day unlock.  
- Locked-day drills do not appear.

#### Voice Lab

```
┌─────────────────────────────┐
│ Lab                         │
│ Drills  Voice  Camera Coach │
│ 100% Private — Stays on     │
│ Your Device                 │
│                             │
│ Speak a short hello.        │
│                             │
│ Pitch                       │
│ ─────●────────  168 Hz      │
│ Comfortable range           │
│                             │
│ Volume                      │
│ ████████░░░░  Clear         │
│                             │
│ Pauses                      │
│ Silent 2 · Filled 1         │
│                             │
│ [ Start listening ]         │
│ [ Stop ]                    │
└─────────────────────────────┘
```

- **Pitch meter:** horizontal track, live cyan marker, numeric Hz, and a text band (“Low / Comfortable / High” relative to the user’s own range after a 3-second sample).  
- **Volume bar:** cyan fill plus a word label (Quiet / Clear / Loud). Never a red “too loud” alarm.  
- **Pause detector:** counts silent pauses and filled pauses (“um”, “uh”) for the current take. Show counts as text, not only as a flash.  
- Start / Stop are 48 px. A 60-second take is the default length; the user can stop early.  
- After Stop: a quiet summary (pace, pauses, pitch variety) labeled **Estimate**. Compare to the user’s last take, not to a celebrity.  
- If speech recognition is unavailable, pause counts can be entered manually after the take. The meters that do not need recognition still run.

#### Camera Mirror

```
┌─────────────────────────────┐
│ Lab                         │
│ Drills  Voice  Camera Coach │
│ 100% Private — Stays on     │
│ Your Device                 │
│                             │
│ ┌─────────────────────────┐ │
│ │     front camera        │ │
│ │      ┌─────────┐        │ │
│ │      │  face   │        │ │  framing guide
│ │      └─────────┘        │ │
│ │         ( ◎ )           │ │  eye-contact ring
│ │                         │ │
│ └─────────────────────────┘ │
│ Gaze toward the lens        │
│ Framing: centered           │
│                             │
│ [ Start mirror ]            │
└─────────────────────────────┘
```

- Front camera, mirrored preview, no filters.  
- **Framing guide:** soft rectangle for head-and-shoulders. Caption: “Centered” / “Move back a little” / “More light helps”.  
- **Eye-contact ring:** a circle near the top of the preview, aligned with the lens / camera cutout as well as the layout allows. When gaze is toward the lens, the ring fills with cyan. When gaze drifts, the ring is a slate outline. Always pair with the text line “Looking toward the lens” / “Looking aside”.  
- Expressivity, if shown, is a quiet caption (“Expression is changing with your words”), never a score that judges attractiveness.  
- Load the face model only when Camera opens. Show a short “Preparing the mirror…” state.  
- Start / Stop. A practice hold is 30–60 seconds.

#### Text Coaching (Coach)

- Prompt field: “Paste or type a line you might say.”  
- Optional context chips: Greeting, Follow-up, Plan, Decline.  
- Primary: **Get a note**.  
- Result: 1–2 suggestions in adult language, plus a rewritten line the user can copy.  
- If cloud coaching is off or unavailable: the tab still works as a **local checklist** (Did I ask a question? Did I leave room for them? Did I sound like myself?) and a private notes field.  
- If cloud coaching is on: disclose that **only the typed or transcribed text** is sent, never audio or video. A toggle in Settings turns it off.  
- Empty: “A line is enough. You can also practice without sending anything.”

### 3.5 Progress

```
┌─────────────────────────────┐
│ Progress                    │
│                             │
│ Streak 6                    │
│ Days complete  3 / 14       │
│ Blocks         12           │
│ Quick Mode     2            │
│ Last practice  Today        │
│                             │
│ Day 1 vs Day 14             │
│ ┌──────────┐ ┌──────────┐   │
│ │ Day 1    │ │ Day 14   │   │
│ │ [play]   │ │ [play]   │   │
│ └──────────┘ └──────────┘   │
│                             │
│ Scorecard                   │
│ Warmth      3 → 4           │
│ Listening   2 → 4           │
│ Voice       3 → 3           │
│ Presence    3 → 4           │
│ Curiosity   2 → 4           │
│                             │
│ History                     │
│ Day 1  ·  Day 7  ·  Day 14  │
└─────────────────────────────┘
```

- **Streak** is the largest number. Supporting counts sit in a simple definition list, not a dashboard of charts.  
- **Day completion:** 14 ticks or a “3 / 14” line. Quick Mode completions are listed separately so they are not confused with unlocked days.  
- **Day 1 vs Day 14:** two equal columns, side by side even on 360 px (each ~160 px). Each has a poster frame, play, and duration. Playback is local. If Day 14 is not recorded yet, the right column is a locked/empty state: “Day 14 is the comparison. Keep the Day 1 take.”  
- Optional **Export** is a user-initiated download of their own files. Nothing uploads.  
- **1–5 scorecard:** five lines — Warmth, Listening, Voice, Presence, Curiosity. 1 = not yet, 3 = sometimes, 5 = consistent and natural. History shows Day 1, Day 7, Day 14 (and any extra self-scores). Tapping a history row opens that day’s scores.  
- Empty Progress (no sessions): “Your streak starts the first time you show up.” Comparison and scorecard show empty states, not zeros dressed as failure.

### 3.6 Permission-denied fallbacks

Denying camera or microphone never bricks the app. Today, Map, Progress, drills, timers, Quick Mode, and Coach (typed) keep working.

| Denied | Where it shows | Fallback |
|---|---|---|
| Microphone | Voice Lab, recording blocks | Banner: “Microphone is off. You can still practice with the timer and a self-check.” Timer + prompt + **Mark done**. Manual pause tally optional. Link: “How to allow the microphone” (platform steps, no nag loop). |
| Camera | Camera Mirror, video baseline | Banner: “Camera is off. You can still run the drill with the timer.” Framing and ring hidden. Self-check questions replace live gaze. |
| Both | Day 1 / Day 14 | Offer audio-only if mic works; otherwise a written self-score and timer. Day still completable. |
| Speech recognition | Voice Lab | Meters that use the mic still run if mic is allowed. Filled-pause count becomes manual. |

- Ask for permission only after an explainer on that screen.  
- If the user dismisses the system prompt, treat as denied and show the fallback immediately.  
- A single **Try again** is allowed; do not re-prompt on every visit.  
- Settings lists permission status in plain language.

### 3.7 Settings (sheet)

- Appearance: Dark (default), Light, System.  
- Privacy: recordings stay on this device; cloud coaching on/off.  
- Delete all local recordings. Delete all progress. Each is a confirm sheet with `--danger` on the confirm action only.  
- Install: iOS Safari “Share → Add to Home Screen”; Android “Install app”. Shown once, dismissible.

---

## 4. Component inventory and interaction states

States used across the product: **empty, active, paused, complete, locked, permission denied**. Also: idle, loading, error, disabled.

### 4.1 Buttons

| Component | Idle | Active / pressed | Disabled |
|---|---|---|---|
| Primary (cyan fill, `--on-accent` label) | Label, 48 px | `--cyan-strong` fill | 40% opacity, no press |
| Secondary (line) | Ink label | Ink wash | Muted |
| Ghost | Text only | Underline or wash | Muted |
| Destructive | Danger label | Confirm sheet | — |
| Icon (Pause, Play, Close) | 44 px hit area | Wash | — |

Pause / Resume is always Primary when the timer is running or paused.

### 4.2 Bottom tab

| State | Look |
|---|---|
| Idle | Muted icon + label |
| Active | Cyan icon + label |
| Session running | Tabs remain; Today may show a small cyan dot if a timer is live |

### 4.3 Block row

| State | Look | Action |
|---|---|---|
| Empty / upcoming | Open circle, muted duration | Start block |
| Active | Cyan play mark, remaining time | Open player |
| Paused | Cyan-strong pause mark, frozen remaining | Resume |
| Complete | Success check, “Done” | Replay |
| Locked | Not used on Today; Map uses locked day rows | — |

### 4.4 Resume card

| State | Look |
|---|---|
| Hidden | No paused session |
| Visible | Raised card, cyan Resume, block name, remaining time |
| After complete | Card gone; next incomplete block is primary |

### 4.5 Timer

| State | Look |
|---|---|
| Idle | Full block duration, “Start” |
| Active | Counting down, remaining label |
| Paused | Frozen digits, “Paused” |
| Complete | `0:00`, then complete state |
| Last 10 seconds | Digits shift to cyan; no flash, no sound by default |

### 4.6 Quick Mode toggle

| State | Look |
|---|---|
| Off | Card, switch off, one-line description |
| On | `--cyan-soft` wash, 5-minute plan, Start Quick Mode |
| In progress | Today idle replaced by Quick Mode player |
| Complete today | “Shown up with Quick Mode” caption; toggle still available |

### 4.7 Day row (Map)

| State | Look |
|---|---|
| Complete | Success mark, tappable |
| Current / active | Cyan ring |
| Locked | Muted title, lock, sheet on tap |
| Empty program | Day 1 current, rest locked |

### 4.8 Meters (Voice)

| State | Pitch meter | Volume bar | Pause detector |
|---|---|---|---|
| Empty | Track + “Start listening” | Empty track | “—” |
| Active | Live cyan marker + Hz + band label | Live cyan fill + word | Live counts |
| Paused / stopped | Last values held | Last values held | Final counts |
| Permission denied | Hidden; fallback copy | Hidden | Manual tally |
| Unavailable API | “Pitch needs the microphone” | Same | Manual |

Every meter has a visible text name and a text value. Color is never the only signal.

### 4.9 Camera chrome

| State | Preview | Ring | Guide |
|---|---|---|---|
| Empty | Placeholder, Start mirror | Hidden | Hidden |
| Loading | “Preparing the mirror…” | Hidden | Hidden |
| Active | Live preview | Slate outline or cyan fill + caption | On |
| Paused | Frozen or stopped | Last caption | On |
| Permission denied | Fallback panel | Hidden | Hidden |
| Low light / no face | Preview stays | Caption “Face the camera” | On |

### 4.10 Coach

| State | Look |
|---|---|
| Empty | Prompt + disabled Get a note until there is text |
| Active | Sending / thinking, 1–2 s, no spinner fireworks |
| Result | Suggestions + rewrite |
| Offline / flag off | Local checklist + notes |
| Error | “Couldn’t get a note. Your text is still here.” Retry |

### 4.11 Scorecard row

| State | Look |
|---|---|
| Empty | “Score after Day 1” |
| Editable | Five taps, 1–5, 44 px each |
| History | Previous → current |
| Complete day | Saved, still editable the same day |

### 4.12 Comparison pair

| State | Look |
|---|---|
| Empty Day 1 | “Record Day 1 to start the comparison” |
| Day 1 only | Left playable, right empty |
| Both | Side-by-side play |
| Permission denied at capture | Written scores still comparable |

### 4.13 Banners and sheets

- Permission banner: `--raised` surface, ink text, one action.  
- Locked sheet: title, reason, Close.  
- Confirm delete: title, consequence, Cancel + Delete.  
- Complete block: “Block saved.” Next / Today. No confetti.

### 4.14 Streak chip

| State | Copy |
|---|---|
| Empty | “—” |
| Active | “Streak 6” |
| Rest day (one miss) | “Streak 6 · A rest day is fine” |
| Reset | “Streak starts again when you show up” |

---

## 5. Copy voice

Calm, adult, encouraging. Specific. Low pressure. About connection and confidence.

**Sound like**

- “Ask about one detail before you share yours.”  
- “Paused. Your place is saved.”  
- “That counts as showing up.”  
- “A rest day is fine.”  
- “Microphone is off. You can still practice with the timer.”  
- “Day 14 is the comparison. Keep the Day 1 take.”

**Do not sound like**

- Hype: “Crush it”, “Level up your rizz”, “Become unstoppable”.  
- Pickup-artist: canned openers, negging, “high value”, scripts to manipulate, guaranteed attraction.  
- Corporate speaking: “own the room”, “executive presence”, slide-deck language.  
- Therapy or diagnosis: “fix your anxiety”, “cure shyness”.  
- Shame: “You broke your streak”, “Don’t be lazy”, red failure screens.  
- Cute overload: emoji strings, exclamation stacks, baby talk.

**Rules**

- Second person, present tense, short sentences.  
- Name the behavior, then the reason in one clause if needed.  
- Errors say what happened and what still works.  
- Dating copy is about interest, warmth, and respect. The other person is a person, not a target.  
- Estimates are labeled estimates.  
- Privacy line is exact: **100% Private — Stays on Your Device**.

**Sample strings**

| Place | Copy |
|---|---|
| Today first run | Fourteen short days. Start with Day 1. |
| Resume card | Block 2 · 1:42 left |
| Pause | Paused. Your place is saved. |
| Block complete | Block saved. |
| Day complete | Day 4 is done. Day 5 is open. |
| Quick Mode done | That counts as showing up. The full day is still here when you want it. |
| Locked day | Complete Day 3 to unlock. |
| Mic denied | Microphone is off. You can still practice with the timer and a self-check. |
| Camera denied | Camera is off. You can still run the drill with the timer. |
| Progress empty | Your streak starts the first time you show up. |
| Coach local | Cloud notes are off. You can still check the line yourself. |

---

## 6. Accessibility

- **Contrast:** WCAG AA. Body and captions 4.5:1 minimum. Large timer and titles 3:1 minimum. Tokens in §1.3 meet this; re-check if a token changes. Cyan on navy is for dark mode; light mode uses the darker cyan.  
- **Tap targets:** ≥ 44×44 px, including tabs, block rows, score 1–5, meter Start/Stop, toggle, and overflow.  
- **Labels for meters:** each meter has a visible name and a text value (`Pitch, 168 Hz, comfortable range`; `Volume, clear`; `Pauses, 2 silent, 1 filled`; `Gaze, looking toward the lens`). `aria-live="polite"` for pause counts and remaining time at sensible intervals (every 10 s, and at pause/resume/complete), not every animation frame.  
- **Timer:** remaining time is text, not only a ring. Pause/Resume has an accessible name that matches the visible label.  
- **Camera:** preview has a text alternative for status (“Camera on”, “Camera off”). Ring state is also text.  
- **Toggle:** Quick Mode switch is a real switch with name and on/off state.  
- **Focus:** visible cyan ring; logical order header → main → tabs. Sheets trap focus and restore it on close.  
- **Reduced motion:** honor `prefers-reduced-motion: reduce`. See §7.  
- **Color:** complete / locked / paused never rely on color alone; use marks and words.  
- **Type:** support 200% text zoom without clipping the timer or hiding Pause.  
- **Screen readers:** tab bar is a navigation landmark; current tab `aria-current="page"`.  
- **Language:** `lang="en"`. No auto-playing audio.  
- **iOS:** do not disable pinch-zoom. Inputs 16 px to avoid Safari zoom-on-focus.

---

## 7. Motion

Subtle, functional, never flashy.

| Event | Motion | Reduced motion |
|---|---|---|
| Tab change | Crossfade 120 ms | Instant swap |
| Sheet | Slide up 180 ms | Instant |
| Pause / Resume | Label swap, no bounce | Instant |
| Timer tick | Digit change only | Same |
| Block complete | Check fades in 160 ms | Instant check |
| Meter marker | Follows value, 80 ms ease | Jump to value |
| Eye-contact ring | Fill 120 ms | Instant fill |
| Resume card | Fade in 160 ms | Instant |

**Forbidden:** confetti, pulsing neon, cyan glow loops, shake, parallax, looping attention animations, flash on the last seconds, skeleton shimmer that never ends, celebratory sound.

Duration cap: 200 ms for UI. Easing: standard ease-out. No spring overshoot.

---

## 8. Privacy and trust in the UI

- Camera and mic screens always show **100% Private — Stays on Your Device**.  
- No network request carries audio, video, or frames.  
- Cloud coaching, if used, sends text only and is off unless the user turns it on.  
- Recordings are optional for completing a block.  
- Delete controls live in Settings and actually remove local media and progress.

---

## 9. Implementation notes for builders

- Persist pause/resume exactly as the PM brief requires (day, block, remaining seconds, completed blocks). The Resume card is the home for that state.  
- Quick Mode is a toggle on Today; it shows up for the streak; it does not unlock the next day.  
- Practice Lab includes Drills plus Voice, Camera, and Coach as specified here.  
- Progress includes streak, day completion, Day 1 vs Day 14 side by side, and 1–5 scorecard history, plus the brief’s block and Quick Mode counts.  
- Dark navy / cyan tokens are the default. Light tokens ship in the same set. Desktop is the centered 430 px column with the same bottom nav.  
- Verify on iPhone Safari (safe areas, Add to Home Screen) and a 360 px Android viewport, in both color modes, with mic and camera denied.

---

## 10. Out of scope for this spec

Paywalls, accounts, social feeds, leaderboards, live AI voice roleplay, native store chrome, and a desktop dashboard layout.
