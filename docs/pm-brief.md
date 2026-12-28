# CharmLab — Product & Acceptance Brief (v1)

Mobile-first PWA. Helps people build everyday 1-on-1 chemistry in social life and dating over 14 days, about 16 minutes a day.

This brief is the v1 contract. Builders verify the acceptance checklist in a real browser (mobile viewport first). No application code lives in this document.

---

## 1. Target user and product promise

**Who:** Adults who want to feel more at ease, warm, and magnetic in ordinary conversations — a coffee chat, a party, a first date, a catch-up with a friend. They are busy, slightly self-conscious, and willing to practice in short daily reps.

**Promise:** In 14 days, CharmLab trains the small behaviors that make a 1-on-1 conversation feel easy and alive: presence, warmth, curiosity, playfulness, and clear interest. The user practices privately, then takes one tiny real-world action.

**Tone:** Encouraging, specific, adult, and low-pressure. Language is about connection and confidence.

**Not this product:**
- Corporate speaking, presentations, or public-speaking coaching
- Pickup-artist tactics, scripts to manipulate, “negging,” or canned openers
- Therapy, diagnosis, or guaranteed dating outcomes

**Success for the user:** They show up most days, finish short reps, and try one micro-action in real life. Progress is visible without accounts or cloud storage.

---

## 2. Information architecture — 4 bottom tabs

Persistent bottom tab bar on all main screens. Labels, in order:

| Tab | Purpose | Primary content |
|---|---|---|
| **Today** | Do today’s work | Current day number and title; the 4 session blocks; **Quick Mode**; Resume if a session is paused; streak status |
| **14-Day Map** | See the path | Days 1–14 in order; completed / current / locked states; locked days still show their titles |
| **Practice Lab** | Repeat skills | Replayable drills from unlocked days (or skill categories). Camera/mic practice lives here if used |
| **Progress** | See showing up | Streak, days completed, blocks completed, Quick Mode completions, last practice date |

**Navigation rules**
- App opens on **Today**.
- Tapping a locked day on the map does not start that day’s session. Show the title and a short locked state (“Complete Day N to unlock”).
- Tapping the current unlocked day (or a completed day) can open that day’s session from the map or from Today.
- During an active timed block, Pause is always reachable. Tabs may stay visible; leaving the block must not silently discard remaining time (see §4).
- Privacy label **“100% Private — Stays on Your Device”** is visible on any screen that can use camera or microphone (Practice Lab at minimum; also any in-session recording UI).

---

## 3. Session model

### Full day (~16 minutes)

Each program day is **4 independent blocks**. Each block is **2–4 minutes**. The four blocks together total **about 16 minutes**.

Suggested block roles (content can vary by day; structure must not):
1. Warm-up / body and voice
2. Core skill
3. Conversation or chemistry rep
4. Real-world micro-rep (a tiny action to try today)

**Block rules**
- Blocks are independent: the user can complete them in any order.
- Each block has its own countdown timer in the 2–4 minute range.
- A block is complete when its timer reaches 0, or when the user marks it done after the timer has started (builder may require the timer to finish; if so, say so in the UI).
- A **day is complete** only when all 4 blocks of that day are complete.
- Completing a day unlocks the next day (see §6).

### Quick Mode (5 minutes)

Available from **Today** every day, including after the full day is done.

Quick Mode is a single 5-minute flow:
1. Warm-up
2. 1 core rep
3. 1 real-world micro-rep

**Quick Mode counts as showing up** for the streak. It does **not** complete the day’s 4 blocks and does **not** unlock the next day.

---

## 4. Pause / resume

All session state is stored in **localStorage**. No server.

**Must persist**
- Current day
- Active block (which of the 4, or which Quick Mode step)
- Exact remaining timer seconds (integer)
- Completed blocks (for the current day, and completed days overall)

**Behavior**
- **Pause** stops the timer and writes the exact remaining seconds.
- Closing the tab, refreshing, or switching away and returning must not reset the timer to the block’s full duration.
- **Resume** restores the same day, the same block, and the **exact second** that was remaining at pause (or at last persist).
- Completing a block updates completed-blocks state immediately.
- If remaining seconds hit 0, the block is complete; Resume must not reopen a finished timer as if time remained.

**Suggested localStorage keys** (builder may rename, but the data must exist):
- `charmlab.currentDay`
- `charmlab.activeBlock`
- `charmlab.remainingSeconds`
- `charmlab.completedBlocks`
- `charmlab.completedDays`
- `charmlab.lastShowUpDate`
- `charmlab.streakCount`

---

## 5. Streak — “Never miss twice”

A calendar day counts as **shown up** if the user completes **either**:
- at least one full-day block, **or**
- Quick Mode

**Rules**
- Missing **one** day does **not** break the streak.
- Missing **two consecutive** days **resets** the streak to 0.
- After a reset, the next show-up day starts the streak at 1.
- Completing Quick Mode on a day counts as showing up, even if no full-day block was done.
- The streak is displayed on **Today** and **Progress**.

**Example**
- Mon show up → streak 1  
- Tue miss → streak still 1  
- Wed show up → streak continues  
- Thu miss, Fri miss → streak resets  
- Sat show up → streak 1  

Use the device’s local date for “day.”

---

## 6. Day unlocking

- Days unlock **sequentially**. Day 1 is unlocked at first launch.
- Day N+1 unlocks only when **all 4 blocks of Day N** are complete.
- Quick Mode does not unlock the next day.
- The **14-Day Map** may **preview titles** of locked days. Locked days cannot be started.
- Completed days stay available to revisit from the map and Practice Lab.
- The current day is the lowest unlocked day that is not yet complete. Today always points at that day (or Day 14 if the program is finished).

---

## 7. Privacy

- All audio and video **stays on the device**. Nothing is uploaded.
- No cloud recording, no remote processing of camera or mic.
- Any screen that can access camera or microphone must show the label:

  **100% Private — Stays on Your Device**

- If the user denies camera/mic permission, practice still works with on-screen prompts and timers. Recording is optional, never required to complete a block.
- localStorage holds progress and timers only — not media files — unless the builder stores recordings in on-device browser storage and never transmits them.

---

## 8. v1 out of scope

Do **not** build in v1:
- Paywalls, subscriptions, or locked paid days
- Accounts, login, or profiles synced to a server
- Cloud video, cloud backup, or sharing recordings off-device

Also out of scope unless needed for the checklist: social feeds, leaderboards, chat with coaches, and native app-store wrappers.

---

## 9. Acceptance checklist (verify in the browser)

Use a mobile viewport. Hard-refresh and close/reopen the tab where noted.

### Product and IA
- [ ] App is usable as a mobile-first PWA (viewport, tap targets, bottom tabs).
- [ ] Bottom tabs are exactly: **Today**, **14-Day Map**, **Practice Lab**, **Progress**.
- [ ] Copy and exercises are about everyday 1-on-1 chemistry (social / dating). No corporate-speaking track. No pickup-artist tactics or manipulative scripts.
- [ ] Today shows the current day, 4 blocks, Quick Mode, and streak.

### Session model
- [ ] Current day has 4 blocks; each timer is between 2 and 4 minutes; total is about 16 minutes.
- [ ] Blocks can be completed independently (any order).
- [ ] Day is complete only after all 4 blocks are complete.
- [ ] Quick Mode is 5 minutes and includes warm-up + 1 core rep + 1 real-world micro-rep.
- [ ] Quick Mode can be completed without finishing the 4 blocks.

### Pause / resume
- [ ] Start a block, let the timer run, Pause. Remaining seconds freeze.
- [ ] Refresh the page. Resume restores the **same day**, **same block**, and the **exact remaining second**.
- [ ] Completed blocks stay completed after refresh.
- [ ] localStorage contains current day, active block, remaining seconds, and completed blocks.

### Streak
- [ ] Completing Quick Mode marks the day as shown up and can start or continue a streak.
- [ ] Missing one day does not reset the streak (simulate by editing stored dates or the device clock if the UI allows; otherwise document the date keys and verify the rule in code review plus a clock-shift test).
- [ ] Missing two consecutive days resets the streak to 0.
- [ ] Streak appears on Today and Progress.

### Unlocking
- [ ] Day 1 is available on first launch. Day 2 is locked.
- [ ] Completing all 4 blocks of Day 1 unlocks Day 2.
- [ ] Completing only Quick Mode on Day 1 does **not** unlock Day 2.
- [ ] 14-Day Map shows titles of locked days.
- [ ] A locked day cannot be started.

### Privacy and scope
- [ ] Camera/mic screens show **“100% Private — Stays on Your Device”**.
- [ ] No network upload of audio or video during practice (check the browser Network panel).
- [ ] No paywall, account wall, or cloud-video feature in the v1 UI.
- [ ] Denying camera/mic still allows completing a block with timer + prompt.

### Progress
- [ ] Progress reflects completed days, completed blocks, Quick Mode completions, and streak after the actions above.

**v1 is acceptable** when every box above can be checked in the browser without accounts, payments, or off-device media.
