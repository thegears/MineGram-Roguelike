# AGENTS.md

## Scope & Token Rules
- Modular, build-free structure (classic `<script src defer>`, NO `type="module"`, no bundler; must work on `file://` and GitHub Pages):
  - `index.html`: HTML skeleton + `<link>`/`<script>` tags only.
  - `css/style.css`: all CSS.
  - `js/data.js`: i18n (TR/EN), icons, constants, planet data.
  - `js/storage.js`: `localStorage` persistence (Run / Free Play / Daily saves, auto-save & resume).
  - `js/game.js`: PRNG, nonogram logic/solver/generator, game state, gameplay engine (flood-fill, `flagRuns === clues`, economy, combo), game launchers.
  - `js/ui.js`: audio, DOM refs, navigation, HUD, modals, settings/stats, canvas background effects, particles, event bindings, bootstrap.
  - Load order is `data → storage → game → ui` and files share one global scope (no IIFE); keep top-level names unique across files.
  - If you add a file, also add it to `PRECACHE_URLS` in `sw.js` and bump `CACHE_NAME`.
- Only edit the file relevant to the change. Do not create extra files or start servers unless asked.
- Inspect only the relevant section/function before editing; avoid rescanning whole files unnecessarily.
- Always commit with a clear English message and push to GitHub after changes.

## Design System & Performance
- All menus/modals use the **Floating Terminal Modal** layout (`max-height: 86vh`, `overflow-y: auto; flex: 1; min-height: 0;`, `flex-shrink: 0` on cards, 4 corner rivets, top neon cyan line, dark gradient background, `×` close button).
- **No heavy `filter: blur()` or `backdrop-filter`.**
- Extra gold cells use a subtle corner dot (`::after`, low opacity), never a full yellow border or pulse animation.

## Economy & Progression
- Keep `runGold` and `bankGold` strictly separated.
- Tight gold economy: target ~10–15G per sector (~50–75G total in the first 5 sectors).
- Dynamic hint cost starts at `75G` and scales `1.5x` per use.
- **Free Play:** zero gold/rewards (`runGold`/`bankGold`), hide gold HUD, and do not draw bonus gold indicators.
- **Combo:** carries over across sectors within an active Run; resets only on an unshielded mine hit or when a Run ends/restarts. Save/load `combo` with Run state.

## Core Mechanics & Fairness
- `maxShield = 1`.
- No auto-reveal or auto-fill mechanics. Auto-flag exists **only** while the player owns the Auto-Flag Chip relic (never part of default gameplay). Keep only classic 0-mine flood-fill. Chord works only when enabled in Settings.
- Nonogram clue completion (dim + `✓`) must check `flagRuns === clues` **only** — never leak real `isMine` positions.

## Save-State Isolation (`localStorage`)
- Use separate `localStorage` keys for **Run**, **Free Play**, and **Daily**.
- Free Play and Daily must never overwrite or clear an active Run save.
- Main menu **"GÖREVE DEVAM ET"** applies strictly to active Runs; Free Play and Daily show their Resume/New Game choice inside their own modals.
