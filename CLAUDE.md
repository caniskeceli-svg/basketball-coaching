# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Basket Taktik: a Turkish-language basketball tactics PWA for an 8-year-old and his parent (Vite + React 18 + TypeScript strict, SVG court, Vitest). The user communicates in Turkish; UI text, code comments, commit messages and README are in Turkish. README.md has a "Kararlar" section recording design decisions — append to it when you make a non-obvious choice.

## Commands

```bash
npm run dev            # http://localhost:5173/basketball-coaching/
npm test               # vitest run (all tests)
npx vitest run src/engine            # one folder / file
npx vitest run -t "pivot"            # tests whose name matches
npm run build          # tsc --noEmit && vite build (build = typecheck + bundle)
npm run lint           # ESLint (flat config, eslint.config.js); warnings fail
npm run check          # tsc + lint + vitest
npm run build && npm run test:e2e   # Playwright browser tests in e2e/ (vite preview on :4173; set PW_CHROMIUM=/opt/pw-browsers/chromium in this cloud env)
npm run i18n:sync      # copy new tr.json keys into en.json as "TODO"
npm run plays:sheet -- out.html      # render every step of every built-in play to one HTML page (visual check)
npx vite-node scripts/build-plays.ts   # REGENERATES src/plays/04–19 JSON (overwrites hand edits)
npx vite-node scripts/build-plays-2.ts # REGENERATES src/plays/20–28 JSON (learning-path plays)
```

`tsc --noEmit` (strict, `noUncheckedIndexedAccess`) and ESLint are the gates. CI: `.github/workflows/deploy.yml` runs `npm ci && npm test && npm run build` and deploys `dist/` to GitHub Pages on every push to `main`; `.github/workflows/ci.yml` runs tsc, lint, unit tests, build and Playwright on other branches and PRs. npm 10.9 crashes ("edgesOut") when resolving this dependency set — regenerate the lockfile with `npx npm@11 install --package-lock-only`; `npm ci` works on npm 10. The user wants work committed and pushed directly to `main` (no branches/PRs). `vite.config.ts` derives `base` from the repo name (`/basketball-coaching/`).

## Architecture

**Coordinates.** Everything on court is in meters: x 0→15 (left→right), y 0→28 from the TOP baseline. The offense always attacks the top basket at (7.5, 1.575). Half court is y ≤ 14. FIBA dimensions live in `src/court/dimensions.ts`. `CourtView` (`src/court/CourtView.tsx`) is the single SVG court used by every mode; it does nearest-player hit-testing with Pointer Events (≥26 px radius) and exposes tap/drag callbacks.

**Plays are data.** `src/plays/*.json` are loaded with `import.meta.glob` (sorted by filename) and validated by the zod schema in `src/plays/schema.ts`. Key semantics: a step's `players` are positions at the END of the step; `arrows` describe how players got there from the previous step (step 0 is the setup and has no arrows); movement arrows end at the player's position (no `to`), pass arrows have `to: PlayerId`; `order` sequences arrows into phases. Defenders D1–D5 are optional per step (all or none); `D3` guards `O3`. `team: offense|defense` decides whether O# or D# is highlighted. The highlighted position comes from `useEffectivePosition` (`src/state/position.ts`): profile position null = "Her pozisyon" (rotates per play), and the on-screen `PositionSwitcher` can override it. `focusNote` is keyed by position number "1"–"5". `src/plays/lint.ts` enforces content rules for built-ins (3–8 steps, ≤2 sentences per step, pass chain consistency, no overlapping players) and runs in tests. `src/anim/timeline.ts` turns (prevStep, step) into a timeline; tests assert every animation ends exactly at the step's positions.

**Man-to-man rule engine** (`src/engine/manToMan.ts`, constants in `config.ts`): pure functions; ball side vs help side is decided by the basket-to-basket midline (x = 7.5). Roles: onBall, deny, helpMidline/helpPaint (ball–man–basket triangle), postBehind/postSide. Used by Scenario mode, Quiz defense questions, the editor's "add defense" and `scripts/build-plays.ts`. Only man-to-man exists by design (`DefenseScheme` interface is the extension point).

**i18n.** All UI strings are in `src/i18n/tr.json`; `t()` keys are type-checked against it, `tDyn()` for computed keys. `src/i18n/hardcoded.test.ts` fails if any `.tsx` contains JSX text, string `aria-label/placeholder/title/alt`, or string literals with Turkish characters — put new strings in tr.json and run `npm run i18n:sync`. Play texts may be plain strings or `{ tr, en }` (resolved by `lt()`).

**Persistent data** (`src/state/store.ts`) — read this before touching storage. One versioned key `basket-taktik.data.v2` holding profiles, myPlays, per-profile game stats, learning progress, per-profile answer records (`answers`, see `src/stats/answers.ts`; feeds the `#/gelisim` report), plus `stamps`/`deleted` (per-record timestamps and tombstones for sync). Rules: unreadable/corrupt data is never overwritten (quarantined to `corrupt.*`, then restored from backup); writes are read-modify-write via `update(fn)`; daily and pre-delete safety backups; v1 data is migrated. Always mutate through the helpers (`upsertProfile`, `removeProfile`, `upsertPlay`, `removePlay`, `recordGame`, `replaceWith`) so stamps/tombstones stay correct. `applyResetEpoch()` in `main.tsx` is a one-time-per-device wipe — do not change `RESET_EPOCH` unless a deliberate mass reset is wanted. The editor draft is a separate key (`state/storage.ts`). `AppState.tsx` exposes the active profile; theme and quizScope are per profile.

**Cross-device sync** (`src/sync/`): Supabase, no accounts. Data lives under a 12-char random "family code"; devices join via `#/aile/<code>`. Only the RPCs `get_family`/`put_family` (optimistic version lock) and backup RPCs are callable; the table is locked by RLS (`supabase/schema.sql`, `supabase/002_backups.sql` — the user runs these manually in the Supabase SQL editor). `merge.ts` merges per record (latest stamp wins, tombstones win over older edits, game scores take max). `.env.production` holds the public URL and publishable key; without them sync is disabled and the app is local-only. Never put the secret/service key in the repo.

**Routing.** Hash router (`src/lib/router.ts`), screens switched in `src/App.tsx`: `ogren[/<ders>]` (learning path), `izle`, `senaryo[/<görev>|serbest|canli/<akış>|savun/<akış>]` (guided tasks in `src/engine/scenarioTasks.ts`; live flows in `src/engine/liveFlows.ts`: offense plays itself via `sampleFlow`, defense is recomputed every frame by the engine, "savun" mode scores the child's dragged defender against the engine target with a reaction grace period; `flowFocus` picks the defender that moves most so standing still scores low — enforced by tests), `quiz`, `oyunlar[/id]`, `like[/n]`, `ciz[/taslak]`, `p/<payload>` (shared play), `aile/<code>`, `sozluk`, `ayarlar`, `pozisyonlar` (position tour), `yildizim` (favorite NBA star/team, `src/nba/data.ts`), `gelisim` (progress report), `filmler` (basketball films, `src/films/data.ts`), `mac` (match simulator prototype). Bottom nav items are in `src/nav.ts`.

**Learning path** (`src/learn/`): `path.json` (validated by `learn/schema.ts`) = 5 units → 17 lessons. Each lesson: watch a play → "Neden?" rule card → practice (embedded `GuidedRun` from `screens/Scenario.tsx`, or "drag to the right spot" questions built by `placeCandidates` from given play steps) → multiple-choice decisions that snapshot a play step (`DecisionCard`). Completion is stored in `AppData.progress[profileId][lessonId]` (merged with max on sync). `learn/path.test.ts` checks every referenced play/step/player and that practice steps actually yield questions.

**Share links** (`src/share/link.ts`): play → compact JSON (decimeter ints, per-step position diffs) → lz-string in the URL hash, re-validated by zod on decode. The child's name is redacted from play texts before sharing; tests check link length and that no non-schema data leaks.

**Mini games** (`src/games/`): registered in `registry.ts` (id must also be in `GAME_IDS` in store.ts, strings under `games.<key>` in tr.json). Pure logic is in `logic.ts`/exported helpers and unit-tested. `hoopPhysics.ts` is ported from douvy/hooping (MIT, see THIRD_PARTY_NOTICES.md) and drives `DragShootCourt` (slingshot drag-to-shoot) used by Şut Merdiveni, Üçlük Yarışması, Funderstruck and the story mode. `likeStory.tsx` + `screens/LikeStory.tsx` implement story modes (`Story`: "Like {name}" at `#/like`, "Funderstruck: Uzay Maçı" at `#/funderstruck`); progress is stored as the `like` / `funder-hikaye` game's best score (= chapters completed). Üçlük Yarışması and story shots use `DragShootCourt` with `control="meter"` (hold, release in the green zone; zone computed from physics by `makeZone`). Smaç Uçuşu (`dunkFlight.ts`) is adapted from cxong/Dunkman (MIT). `ribaund-kap` stays in `GAME_IDS` only for old scores.

**Match simulator** (`src/match/`, route `#/mac`): renderer-independent engine in `src/match/engine/` (pure TS, fixed step `STEP = 1/60`, seeded RNG stored in state → deterministic; rule-based AI in `ai.ts`; virtual coach in `coach.ts`; tests in `match.test.ts` use a scripted "user bot"). Three renderers in `src/match/render/` read the same `MatchState`: A tactical SVG, B retro pixel canvas (224×240, pixelated; priority game look; sprites drawn in code in `pixelSprites.ts`, 4 directions × poses, outlined and cached), C modern 2.5D canvas; shared perspective in `project.ts`. Rules: dead-ball restarts via `next` (check / inbound / free throws), players walk to `setTarget`; fouls + FTs only in `rules: 'standard'`; screens/pick and roll via `Player.screen`; `switching` only in free mode. Sound: `match/sound.ts` (Web Audio, no files). Beginner coach sets `state.teach` → engine pauses; the screen offers retry from a snapshot. Test hook: `window.__basketMatch` only when `localStorage['basket-taktik.debug']==='1'`. Branch previews are published as a private claude.ai artifact built with `BASE_PATH=./ VITE_SUPABASE_URL= VITE_SUPABASE_ANON_KEY=` (sync off) — not to GitHub Pages. `screens/Match.tsx` keeps state in a ref so switching views never resets the match. Controls (`match/controls.tsx`): keyboard + touch joystick/buttons write the same `Input`. Prototype art is temporary; the match writes no persistent data. Design: `docs/GAME_ENGINE_DESIGN.md`.

## Project docs and working standards

Long-term plan and decisions live in `docs/` (PRODUCT_VISION, CURRENT_STATE_ANALYSIS, COMPETITIVE_ANALYSIS, ARCHITECTURE, DATABASE_ARCHITECTURE, GAME_ENGINE_DESIGN, CURRICULUM_DESIGN, UI_UX_DESIGN, SECURITY_AND_PRIVACY, DEVELOPMENT_ROADMAP, BACKLOG, TEST_STRATEGY, DEVELOPMENT_STATUS, THIRD_PARTY_LICENSES). Read DEVELOPMENT_STATUS.md and DEVELOPMENT_ROADMAP.md first when continuing the master plan; update DEVELOPMENT_STATUS.md at the end of each phase with real test results.

- Each phase ends with: `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e`, a Playwright check at 360 px and desktop (see TEST_STRATEGY.md), and an honest report (failed/untested items stated as such).
- Never report an untested feature as done; no placeholder content or fake stats presented as real.
- Licenses: MIT/BSD/Apache code may be used with notices kept (THIRD_PARTY_NOTICES.md). If asset rights are unclear, redraw assets; if code permission is unclear, study mechanics and write our own implementation. Document uncertainties but keep going.
- Child-facing gamification: no gambling-like mechanics, no paid random rewards, no pay-to-win; in-game ratings are never presented as real athletic measurements.
- Branch/push: the master plan (2026-12-01) asked for work on a feature branch and no push without approval — this overrides the earlier "push directly to main" habit for master-plan phases. Small fixes the user asks for directly may still go to main as before; ask if unsure.

## Constraints from the user

- No analytics, ads or tracking code. Child's name/jersey must never go into share links or exported backup files (sync to Supabase is allowed, by the user's explicit request).
- No child names hard-coded in the repo (it is public); names come from the profile (e.g. the "Like {name}" title).
- Mobile first: check layouts at 360 px width; touch targets ≥ 48 px; court is always vertical with the basket on top.
- Don't recreate copyrighted games/films by name or likeness; parody names the user chose (Funderstruck, Nevin Burant) are used as plain text only.
