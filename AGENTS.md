# AGENTS.md

## Role Split (READ FIRST)

- **If you are `agy` (Planner):**
  - Do NOT edit code files directly.
  - Break requests into small, clear steps and output copy-pasteable prompts for `freebuff` with exact target files.
  - Only read files when strictly necessary to plan.

- **If you are NOT `agy` (Executor):**
  - Ignore the Planner rules above completely.
  - Implement the exact task given in the user prompt.
  - Touch ONLY the target files mentioned in the prompt.
  - Unless the user explicitly says not to, run `git commit` and `git push` after completing the changes, then summarize what was done.

## Scope & Token Rules

- Modular, build-free structure (classic `<script src defer>`, NO `type="module"`, no bundler; must work on `file://` and GitHub Pages):
  - `index.html`: HTML skeleton + `<link>`/`<script>` tags only.
  - `css/style.css`: all CSS.
  - `js/data.js`: i18n (TR/EN), icons, constants, planet data.
  - `js/storage.js`: `localStorage` persistence (Run / Free Play / Daily saves, auto-save & resume).
  - `js/game.js`: PRNG, nonogram logic/solver/generator, game state, gameplay engine (flood-fill, `flagRuns === clues`, economy, combo), game launchers.
  - `js/ui.js`: audio, DOM refs, navigation, HUD, modals, settings/stats, canvas background effects, particles, event bindings, bootstrap.
  - `js/vs.js`: optional 1v1 Online VS mode (Firebase Realtime DB REST/SSE primary `Fxxxx` + Ably WebSocket fallback `Axxxx`, deterministic seeded board, live tug-of-war race bar, zero impact on single-player saves).
  - Load order is `data → storage → game → ui` and files share one global scope (no IIFE); keep top-level names unique across files.
  - If you add a file, also add it to `PRECACHE_URLS` in `sw.js` and bump `CACHE_NAME`.
  - `CACHE_NAME` in `sw.js` MUST be bumped on every commit that modifies web assets (`index.html`, `css/*`, `js/*`). This also triggers the Capacitor Android OTA web-bundle auto-updater (`MainActivity.java`, single-origin `https://localhost`, persisted via `CAP_SERVER_PATH` for offline startup).
- Only edit the file relevant to the change. Do not create extra files or start servers unless asked.
- Inspect only the relevant section/function before editing; avoid rescanning whole files unnecessarily.
- Always commit with a clear English message and push to GitHub after changes.
- Keep `AGENTS.md` automatically updated whenever new features, rules, or conventions are added so context persists across conversations.

## Design System & Performance

- All menus/modals use the **Floating Terminal Modal** layout (`max-height: 86vh`, `overflow-y: auto; flex: 1; min-height: 0;`, `flex-shrink: 0` on cards, 4 corner rivets, top neon cyan line, dark gradient background, `×` close button).
- **No heavy `filter: blur()` or `backdrop-filter`.**
- Extra gold cells use a subtle corner dot (`::after`, low opacity), never a full yellow border or pulse animation.

## Economy & Progression

- Keep `runGold` and `bankGold` strictly separated.
- Tight gold economy: target ~10–15G per sector (~50–75G total in the first 5 sectors).
- Dynamic hint cost starts at `75G` and scales `1.5x` per use.
- **Permanent Upgrades Global Scaling:** Every permanent upgrade's price is computed dynamically via `getUpgradeCost(upg, lv, save.upgrades)` with `globalMultiplier = 1 + totalPurchasedUpgrades * 0.35` (`UPGRADE_GLOBAL_PRICE_FACTOR`), compatible with existing `localStorage` saves.
- **Free Play:** zero gold/rewards (`runGold`/`bankGold`), hide gold HUD, and do not draw bonus gold indicators.
- **Combo:** carries over across sectors within an active Run; resets only on an unshielded mine hit or when a Run ends/restarts. Save/load `combo` with Run state.

## Core Mechanics & Fairness

- `maxShield = 1`.
- No auto-reveal or auto-fill mechanics. Auto-flag exists **only** while the player owns the Auto-Flag Chip relic (never part of default gameplay). Classic 0-mine flood-fill exists **only** while the player owns the Legendary **Cascade Chip (`cascade_chip`)** relic (not a Setting toggle). No Chord (Quick Neighbor Open) mechanic.
- Drag-to-flag and drag-to-dig (Sweep) are both enabled; flagged cells are never opened during drag-digging. Always reset drag/pointer state on `pointerup`, `pointercancel`, `touchend`, `touchcancel`, `mouseleave`, `window.blur`, and `visibilitychange`, with `try/catch` around `releasePointerCapture`.
- Drag-to-dig **Sweep** grants tight base gold bonuses in Run mode only (`4–6` cells → `+1G`, `7+` → `+2G`) and tracks `save.stats.bestSweep`.
- Every new Run starts with **`+1` free Hint charge** (stacks with permanent `startHint` upgrade).
- Nonogram clue completion (dim + `✓` + laser sweep) must check `flagRuns === clues` **only** — never leak real `isMine` positions.
- No starter-cell or BIO-03 yellow corner dots on the board.

## Progression, Modes & UI Conventions

- **Relic Pool (5 tiers, 51 unique relics):** `common` (64.5%), `rare` (23%), `epic` (8%), `legendary` (4%), `mythic` (0.5%). Relic draft supports per-card `dropWeight` (default `1`); `lucky_dice` (**Şanslı Zar / Lucky Dice**) is `epic` with `dropWeight: 0.25`. Relic draft modals open **every 3 sectors** (and on milestone floors **10** and **20** with upgraded odds + `+5` base G, without a visible Mini-Boss HUD label). Supply Choice Risk/Reward events appear on floors **5, 11, 17, 23**.
- **Achievements (22 unique prestige badges):** stored in `save.achievements`, displayed in `#achievementsOverlay` (0 duplicates). Locked badges show progress bars (`.ach-progress`) computed by `getAchievementProgress(id)`; sector/floor achievements use `maxCleared` (`clearedSectors`), not `bestFloor`.
- **HUD Relic Detail Popup:** tapping any `#passiveBar` chip opens `#relicDetailOverlay` (`z-index: 128`) styled with the relic's rarity border/color instead of a plain toast.
- **Run Summary & Codex Filters:** `#endOverlay` includes `#btnCopyRunSummary`; `#codexOverlay` includes rarity filter chips (`All` / `Common` / `Rare` / `Epic` / `Legendary` / `Mythic`).
- **Desktop Keyboard Shortcuts:** `F` (Dig ↔ Flag), `H` (Hint), `P`/`Esc` (Pause or close active overlay).
- **Par Time Bonus:** clearing a Run sector within `rows * cols + 10` seconds awards `+2` base Run Gold.
- **Planet Lore:** 5 planets × 3 depth zones × 10 unique TR/EN lines (150 total), shown every 2–3 sectors inside the under-board typewriter strip (`#loreTicker`, centered below `#boardFrame`).
- **Interactive Tutorial & Shared Operator:** `"Nasıl Oynanır?"` launches the isolated 9-step 5×5 character tutorial (with a dedicated safe 0-row Sweep step, `game.kind = "tutorial"`, zero gold/save changes; digging a mine in tutorial never explodes/soft-locks — it shakes + warns to use Flag mode). The same operator dock (`showOperatorBubble`/`hideOperatorBubble`) powers Hints with `opacity`-only spotlight dimming. First-time visitors auto-open the interactive tutorial once (`minegram_tutorial_seen_v1`). Exiting from Pause always keeps `#pauseOverlay` / `game.status` synced.
- **Modals, Laptop & Home Nav:** `.overlay` is `position: fixed; inset: 0; padding: 12px;`; `.modal.help-modal` is `max-height: min(86vh, 86dvh, 640px);`; `.ach-grid` has `align-content: start; flex: 1 1 auto; min-height: 0; overflow-y: auto;`. Desktop `.app` uses `width: min(100vw, 440px); min-width: 360px;` (avoid narrow `9/16` height-squeezing on laptops). Home bottom bar has 5 equal columns (`Stats`, `Badges`, `Codex`, `How to Play`, `Settings`) with `env(safe-area-inset-*)`, `min-width: 0`, and `min-height: 44px`. **Codex** (`#codexOverlay`, `save.discoveredRelics`) has its own Home nav button; **Relic Inventory** (`#inventoryOverlay`, `z-index: 120`) hides/restores `#pauseOverlay` cleanly.
- **Settings:** No global theme selector (planet themes drive visuals directly).
- **Endless Record Mode (`endless_record`):** Hidden and blocked until the campaign (`CYBER-05`) is completed (`minegram_campaign_completed_v1`, never cleared on Run reset).
- **Sector Elevator Transition:** 1000ms total (`scale 1→0.84` 200ms, stage-clipped slide `±110%` of `#boardStage` height 550ms `cubic-bezier(0.22, 1, 0.36, 1)`, `scale 0.84→1` 250ms settle) with `clip-path: inset(0); contain: paint; isolation: isolate;` on `.board-stage`/`.elevator-viewport`, `pointer-events: none`, failsafe timeout, and `prefers-reduced-motion: reduce`.
- **Local Dev Panel:** Render **exactly one** `DEV` section (`#pauseDevSection`) inside `#pauseOverlay` and the Home quick-test bar (`#homeDevBar`: Quick Run `+500G`, Test Draft, Unlock Endless) **only** when `window.location.hostname.startsWith("10.")`.

## Save-State Isolation (`localStorage`)

- Use separate `localStorage` keys for **Run**, **Free Play**, **Daily**, **Endless Record** (`nonosweeper_endless_record_v1`), **Tutorial Seen** (`minegram_tutorial_seen_v1`), and **Campaign Completed** (`minegram_campaign_completed_v1`).
- Free Play, Daily, Tutorial, and Endless Record must never overwrite or clear an active Run save.
- Main menu **"GÖREVE DEVAM ET"** applies strictly to active Runs; Free Play and Daily show their Resume/New Game choice inside their own modals.
