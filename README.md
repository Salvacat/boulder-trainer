# 🧗‍♂️ Boulder Technique Trainer

A mobile coaching workspace for teaching movement, budgeting sessions and planning with recurring clients.

🔗 **Live App:** [https://salvacat.github.io/boulder-trainer/](https://salvacat.github.io/boulder-trainer/)

---

## 📱 How to Add to Your Phone Home Screen (Like an App / APK)

This app is configured as a Progressive Web App (PWA) with offline support, app icons, and standalone fullscreen display.

### 🍏 iPhone (iOS / Safari)

1. Open [https://salvacat.github.io/boulder-trainer/](https://salvacat.github.io/boulder-trainer/) in **Safari**.
2. Tap the **Share** button (the square with an arrow pointing up at the bottom).
3. Scroll down and tap **"Add to Home Screen"**.
4. Tap **Add**. The Boulder Trainer icon will now appear on your home screen and open fullscreen without browser borders!

### 🤖 Android (Chrome)

1. Open [https://salvacat.github.io/boulder-trainer/](https://salvacat.github.io/boulder-trainer/) in **Chrome**.
2. Tap the **three dots menu** (⋮) in the top-right corner.
3. Tap **"Install app"** or **"Add to Home screen"**.
4. Confirm by tapping **Install**. It now behaves like a native APK app!

---

## ✨ Features

- **Coaching workspace.** Concepts link to movement studies and exercises. Library includes bouldering, running and general training. Timer and Clients are available from the main navigation.
- **Focused timer:** Choose a format first, edit essential times, then train with a large phase-colored clock. Advanced options, workout flow, saved timers, history and gym-display settings remain available without crowding the training view.
- **Distinct cues:** Work uses a rising two-tone signal, rest uses lower descending tones, round completion uses a crisp double beep, and workout completion uses a three-note chime. Choose sounds, voice, both or silence, with a preview for each phase. Existing voice/mute preferences are preserved. The spoken countdown announces 3, 2, 1 and the next work/rest phase.
- **9 October 2026 session:** Complete intermediate body-tension, heel-hook and toe-hook program, with 16 reusable drills, coaching cues, one-click session planning and an editable seven-block timer. The 15-minute warm-up and 30-minute finish follow the supplied program; other block durations are suggestions. Original program: [docs/body-tension-2026-10-09.md](docs/body-tension-2026-10-09.md).
- **Workout timers:** AMRAP, For Time (optional cap), EMOM (custom interval and Death By), Tabata, MIX, countdown, intervals and stopwatch. Includes intro countdown, rounds, sets, rest, count-up/down, skip, finish, manual round/lap splits, section repeats, block duplication/reordering and shared workout links.
- **Timer presets and log:** Device-local saved configurations, automatic completion logs, notes and images, CSV export, JSON backup/import. Import preserves unrelated existing entries. Preparation is excluded from workout scores. Up to 200 recent log entries are retained.
- **Gym display:** Large clock, gym/coach branding, logo tinting, workout text, adjustable text size, auto-scroll and high-visibility colors. Mirror the device screen or cast the browser tab to a TV.
- **Timer cues:** Seven original synthesized sound packs, volume/mute, browser-provided spoken voices, countdown/halfway/minute cues, vibration and screen wake lock where supported. Timestamp-based timing recovers after backgrounding, closing/reopening the timer or refreshing the app; browser sleep may suppress audio cues.
- **Curriculums:** Structured day-by-day lesson plans for Beginner, Intermediate, and Advanced technique courses.
- **Concept Library:** Deep dive into climbing physics, center of gravity (CoG), eindrehen, flagging, grip types, dynamic movements, and resting tactics.
- **Drill Library:** 22+ categorized drills (Ninja Feet, Carabiner Tail, Twist-Lock, Deadpointing, etc.) with detailed environment setups, execution steps, and common mistakes to watch for.
- **Fast Search:** Instant filter across all concepts, grips, and drills.
- **Offline Capable:** Service worker caches assets for instant loading even inside climbing gyms with weak reception.

---

## 🛠️ Local Development

```bash
# Install dependencies
npm install

# Run local development server
npm run dev

# Build for production
npm run build

# Check timer behavior
npm test
```

## Coaching workspace

Open a client profile to record observations, draft weekly training blocks or plan a dated session. In the session builder, each activity and break has an editable time allocation. The time ceiling and untimed activities stay visible. A template is reusable. A scheduled session is a snapshot for one client. Reopen that snapshot and choose **Update scheduled session** to update the same record.

The roster uses `boulder_students`. Existing IDs, skills and notes load directly. Scheduled sessions, block drafts and reviewed plans live inside the corresponding record and travel with it in a trainer backup. The working session list uses `boulder_current_session`. Its budget and client/date context use `boulder_session_details`. Save an unfinished session as a template before transferring it via backup.

Teaching collections live in `src/data`. `TeachingLibrary` links existing IDs to preserve favourites and practice logs. Add sport material in `coachingPacks.js`, with stable IDs for concepts and their exercises. Training-block arithmetic and session-budget checks are pure functions in `src/utils`. Draft generation allocates weeks and checks weekly availability. The coach chooses the exercises, loads and progression.

For an offline check, run `npm run build` and `npm run preview`, open the app online once, then reload offline after the service worker installs. The production worker includes the built app shell, styles and scripts. External reference videos and publisher links need a connection.

## Timer reference and platform limits

The design comes from the Stitch "Boulder Trainer — Training Companion" project, using the Kinetic Chalk system. Source screen IDs, tokens and implementation notes are recorded in [DESIGN.md](DESIGN.md).

Timer behavior was researched against the official [SmartWOD Timer](https://smartwod.app/wod-timer), [MIX guide](https://smartwod.app/custom-workout-timer) and [Box Timer guide](https://smartwod.app/box-timer). This implementation uses original code and synthesized sounds, with the voices available on the current device. It does not include SmartWOD's proprietary sound/voice assets, native Apple Watch/Apple Health integration, direct Chromecast phone-remote control, or separate phone/TV audio routing. Those require native integrations beyond this GitHub Pages web app.

Workout data stays on the device. Export a timer backup before clearing browser data or moving to a new device. A running timer is restored when opening the timer again; opening an explicitly configured session or shared workout starts a new setup. Keep the timer visible for reliable sound cues. Timing catches up when returning from background sleep.
