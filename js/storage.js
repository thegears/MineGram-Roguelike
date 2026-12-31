"use strict";

      /* =========================================================
         STORAGE & PERSISTENCE
         ========================================================= */
      const STORAGE_KEY = "nonosweeper_prod_v1";
      const RUN_SAVE_KEY = "nonosweeper_active_run_v1";
      const FREE_PLAY_SAVE_KEY = "nonosweeper_free_play_v1";
      const DAILY_SAVE_KEY = "nonosweeper_daily_v1";
      const DAILY_COOLDOWN_KEY = "nonosweeper_daily_cooldown_v1";
      const DAILY_COOLDOWN_STEPS_MIN = [1, 3, 5, 10, 30];
      const ENDLESS_RECORD_SAVE_KEY = "nonosweeper_endless_record_v1";
      const TUTORIAL_SEEN_KEY = "minegram_tutorial_seen_v1";
      const HOME_TOUR_SEEN_KEY = "minegram_home_tour_seen_v1";
      const CAMPAIGN_COMPLETED_KEY = "minegram_campaign_completed_v1";
      const LANG_SAVE_KEY = "minegram_lang_v1";
      const GOLD_ECONOMY_VERSION = 2;

      function getDailyCooldownRemainingMs() {
        try {
          const raw = localStorage.getItem(DAILY_COOLDOWN_KEY);
          if (!raw) return 0;
          const parsed = JSON.parse(raw);
          if (!parsed || parsed.date !== getTodayKey()) {
            localStorage.removeItem(DAILY_COOLDOWN_KEY);
            return 0;
          }
          if (typeof parsed.until !== "number") return 0;
          const rem = parsed.until - Date.now();
          return rem > 0 ? rem : 0;
        } catch {
          return 0;
        }
      }

      function setDailyCooldown() {
        try {
          let prevFails = 0;
          const raw = localStorage.getItem(DAILY_COOLDOWN_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.date === getTodayKey()) {
              prevFails = Math.max(0, Math.floor(parsed.fails || 0));
            }
          }
          const nextFails = prevFails + 1;
          const mins = DAILY_COOLDOWN_STEPS_MIN[Math.min(nextFails - 1, DAILY_COOLDOWN_STEPS_MIN.length - 1)];
          localStorage.setItem(DAILY_COOLDOWN_KEY, JSON.stringify({
            date: getTodayKey(),
            fails: nextFails,
            until: Date.now() + mins * 60 * 1000
          }));
        } catch {}
      }

      function clearDailyCooldown() {
        try { localStorage.removeItem(DAILY_COOLDOWN_KEY); } catch {}
      }

      function detectDefaultLang() {
        try {
          const langs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ""];
          for (const l of langs) {
            if (typeof l === "string" && l.toLowerCase().startsWith("tr")) return "tr";
          }
        } catch {}
        return "en";
      }

      function defaultSave() {
        return {
          bankGold: 0,
          upgrades: {
            maxHp: 0,
            startShield: 0,
            startHint: 0,
            goldBonus: 0,
            skipAqua: 0,
            skipAquaEnabled: false,
            skipAquaGoldClaimed: false
          },
          settings: {
            lang: detectDefaultLang(),
            sound: true,
            volume: 80,
            haptics: true,
            autoClue: true,
            showTimer: true,
            bgEffects: true,
            colorBlind: false,
            fontSize: "md",
            theme: "midnight"
          },
          daily: {},    // "YYYY-MM-DD" -> { won: true, time: sec, stars: 1..3 }
          achievements: {}, // id -> timestamp
          discoveredRelics: [], // array of relic ids ever drafted
          planets: {
            aqua_01: { bestSector: 0, clearedSectors: 0, rescued: false, checkpointFloor: null, checkpointUsed: false }
          },
          stats: {
            played: 0,
            won: 0,
            perfect: 0,
            streak: 0,
            bestStreak: 0,
            bestSweep: 0,
            bestCombo: 0,
            bestFloor: 0,
            bestEndlessRecord: 0,
            bestEndlessCombo: 0,
            bestTimes: {
              "5x5": null,
              "6x6": null,
              "7x8": null,
              "8x10": null,
              "8x12": null,
              "9x13": null,
              "9x15": null
            },
            dailyWon: 0,
            totalPlaySeconds: 0
          }
        };
      }

      function loadSave() {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          const storedLang = localStorage.getItem(LANG_SAVE_KEY);
          const def = defaultSave();
          if (!raw) {
            if (storedLang === "en" || storedLang === "tr") def.settings.lang = storedLang;
            return def;
          }
          const parsed = JSON.parse(raw);
          const mergedSettings = { ...def.settings, ...(parsed.settings || {}) };
          if (storedLang === "en" || storedLang === "tr") mergedSettings.lang = storedLang;
          else if (mergedSettings.lang !== "en" && mergedSettings.lang !== "tr") mergedSettings.lang = "en";
          const rawPlanets = parsed.planets || {};
          const mergedPlanets = {};
          PLANETS.forEach(p => {
            const prev = rawPlanets[p.id] || {};
            const legacyBest = p.id === "aqua_01" ? ((parsed.stats && parsed.stats.bestFloor) || 0) : 0;
            const cleared = Math.min(p.totalSectors, Math.max(prev.clearedSectors || 0, Math.min(p.totalSectors, legacyBest)));
            const bestSec = Math.max(prev.bestSector || 0, cleared, legacyBest);
            mergedPlanets[p.id] = {
              bestSector: bestSec,
              clearedSectors: cleared,
              rescued: Boolean(prev.rescued || cleared >= p.totalSectors),
              checkpointFloor: typeof prev.checkpointFloor === "number" ? prev.checkpointFloor : null,
              checkpointUsed: Boolean(prev.checkpointUsed)
            };
          });
          const storedBestTimes = parsed.stats && parsed.stats.bestTimes &&
            typeof parsed.stats.bestTimes === "object"
            ? parsed.stats.bestTimes
            : {};
          const mergedBestTimes = { ...def.stats.bestTimes, ...storedBestTimes };
          for (const [legacySize, dimensionKey] of [[6, "6x6"], [7, "7x7"], [8, "8x8"]]) {
            const legacyRecord = mergedBestTimes[legacySize];
            if (mergedBestTimes[dimensionKey] == null && Number.isFinite(legacyRecord)) {
              mergedBestTimes[dimensionKey] = legacyRecord;
            }
          }
          const mergedUpgrades = { ...def.upgrades, ...(parsed.upgrades || {}) };
          mergedUpgrades.startShield = Math.min(1, Math.max(0, Math.floor(mergedUpgrades.startShield || 0)));
          mergedUpgrades.goldBonus = Math.min(3, Math.max(0, Math.floor(mergedUpgrades.goldBonus || 0)));
          return {
            bankGold: typeof parsed.bankGold === "number" && parsed.bankGold >= 0
              ? Math.floor(parsed.bankGold)
              : typeof parsed.gold === "number" && parsed.gold >= 0
                ? Math.floor(parsed.gold)
                : 0,
            upgrades: mergedUpgrades,
            settings: mergedSettings,
            daily: parsed.daily || {},
            achievements: (parsed.achievements && typeof parsed.achievements === "object") ? parsed.achievements : {},
            discoveredRelics: Array.isArray(parsed.discoveredRelics) ? parsed.discoveredRelics : [],
            planets: mergedPlanets,
            stats: {
              ...def.stats,
              ...(parsed.stats || {}),
              bestTimes: mergedBestTimes
            }
          };
        } catch {
          return defaultSave();
        }
      }

      let save = loadSave();
      migrateLegacyModeSaves();

      function getPlanetRecord(planetId = "aqua_01") {
        if (!save.planets) save.planets = {};
        if (!save.planets[planetId]) {
          save.planets[planetId] = {
            bestSector: 0,
            clearedSectors: 0,
            rescued: false,
            checkpointFloor: null,
            checkpointUsed: false
          };
        }
        return save.planets[planetId];
      }

      function hasCompletedAqua() {
        const aqua = getPlanetRecord(PLANETS[0].id);
        return Boolean(aqua.rescued || aqua.clearedSectors >= PLANETS[0].totalSectors || aqua.bestSector >= PLANETS[0].totalSectors);
      }

      function updatePlanetRecord(planetId, patch) {
        const rec = getPlanetRecord(planetId);
        Object.assign(rec, patch);
        persistSave();
        return rec;
      }

      function persistSave() {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
          localStorage.setItem(LANG_SAVE_KEY, getLang());
        } catch {}
      }

      /* =========================================================
         AUTO-SAVE & RESUME (ACTIVE RUN PERSISTENCE)
         ========================================================= */
      function getModeSaveKey(kind) {
        if (kind === "roguelike") return RUN_SAVE_KEY;
        if (kind === "endless") return FREE_PLAY_SAVE_KEY;
        if (kind === "daily") return DAILY_SAVE_KEY;
        if (kind === "endless_record") return ENDLESS_RECORD_SAVE_KEY;
        return null;
      }

      function hasSeenTutorial() {
        try {
          return localStorage.getItem(TUTORIAL_SEEN_KEY) === "true";
        } catch {
          return true;
        }
      }

      function markTutorialSeen() {
        try {
          localStorage.setItem(TUTORIAL_SEEN_KEY, "true");
        } catch {}
      }

      function hasSeenHomeTour() {
        try {
          return localStorage.getItem(HOME_TOUR_SEEN_KEY) === "true";
        } catch {
          return true;
        }
      }

      function markHomeTourSeen() {
        try {
          localStorage.setItem(HOME_TOUR_SEEN_KEY, "true");
        } catch {}
      }

      function isCampaignCompleted() {
        try {
          if (localStorage.getItem(CAMPAIGN_COMPLETED_KEY) === "true") return true;
        } catch {}
        return Boolean(typeof save !== "undefined" && save.planets && save.planets.cyber_05 && save.planets.cyber_05.rescued);
      }

      function markCampaignCompleted() {
        try {
          localStorage.setItem(CAMPAIGN_COMPLETED_KEY, "true");
        } catch {}
      }

      function clearModeSave(kind) {
        const key = getModeSaveKey(kind);
        if (!key) return;
        try {
          localStorage.removeItem(key);
        } catch {}
      }

      function clearAllModeSaves() {
        [RUN_SAVE_KEY, FREE_PLAY_SAVE_KEY, DAILY_SAVE_KEY, ENDLESS_RECORD_SAVE_KEY].forEach((key) => {
          try {
            localStorage.removeItem(key);
          } catch {}
        });
      }

      function clearActiveRun() {
        clearModeSave("roguelike");
      }

      function saveActiveRun() {
        const hasPendingRevive = Boolean(game.run && (
          game.run.pendingPhoenixRevive ||
          (game.run.pendingCheckpointRespawn && game.run.checkpointFloor !== null)
        ));
        if (!game.puzzle) return;
        const saveKey = getModeSaveKey(game.kind);
        if (!saveKey) return;
        if (game.run && game.run.expeditionComplete) return;
        if (game.kind !== "roguelike" && game.status === "won" && !hasPendingRevive) return;
        if (!hasPendingRevive && (game.status === "lost" || game.lives <= 0)) return;
        try {
          const payload = {
            v: 2,
            goldEconomyVersion: GOLD_ECONOMY_VERSION,
            kind: game.kind,
            dailyKey: game.dailyKey,
            endlessCount: game.endlessCount,
            rows: game.rows,
            cols: game.cols,
            mode: game.mode,
            lives: game.lives,
            maxLives: game.maxLives,
            hintsLeft: game.hintsLeft,
            status: game.status === "paused" ? "playing" : game.status,
            headerTag: el.gameModeTag.textContent,
            headerTitle: el.gameLevelName.textContent,
            seconds: game.seconds,
            timerStarted: game.timerStarted,
            puzzle: {
              rows: game.puzzle.rows,
              cols: game.puzzle.cols,
              grid: game.puzzle.grid,
              starterCell: game.puzzle.starterCell || null
            },
            cells: game.cells,
            rewardedSafe: game.rewardedSafe,
            rewardedFlag: game.rewardedFlag,
            revealedSafe: game.revealedSafe,
            flaggedCount: game.flaggedCount,
            explodedCount: game.explodedCount,
            combo: game.combo || 0,
            pendingDraftCardIds: game.pendingDraftCardIds || null,
            checkpointFloor: game.run.checkpointFloor,
            checkpointUsed: Boolean(game.run.checkpointUsed),
            run: { ...game.run }
          };
          localStorage.setItem(saveKey, JSON.stringify(payload));
        } catch {}
      }

      function loadModeSave(key, expectedKind) {
        try {
          const raw = localStorage.getItem(key);
          if (!raw) return null;
          const data = JSON.parse(raw);
          if (!data || !data.puzzle || !Array.isArray(data.puzzle.grid) || !Array.isArray(data.cells)) return null;
          if (!data.kind && expectedKind === "roguelike") data.kind = "roguelike";
          if (data.kind !== expectedKind) return null;
          const hasPendingRevive = Boolean(data.run && (
            data.run.pendingPhoenixRevive ||
            (data.run.pendingCheckpointRespawn && data.run.checkpointFloor !== null)
          ));
          if (!hasPendingRevive && (typeof data.lives !== "number" || data.lives <= 0)) return null;
          const rows = data.puzzle.rows || data.puzzle.N || data.rows || data.size;
          const cols = data.puzzle.cols || data.puzzle.N || data.cols || data.size;
          if (!Number.isInteger(rows) || rows < 1 || rows > 15 ||
              !Number.isInteger(cols) || cols < 1 || cols > 9 ||
              data.puzzle.grid.length !== rows || data.cells.length !== rows ||
              data.puzzle.grid.some(row => !Array.isArray(row) || row.length !== cols) ||
              data.cells.some(row => !Array.isArray(row) || row.length !== cols)) return null;
          return data;
        } catch {
          return null;
        }
      }

      function loadActiveRun() {
        return loadModeSave(RUN_SAVE_KEY, "roguelike");
      }

      function loadFreePlaySave() {
        const saved = loadModeSave(FREE_PLAY_SAVE_KEY, "endless");
        return saved && saved.status === "playing" ? saved : null;
      }

      function loadDailySave() {
        const saved = loadModeSave(DAILY_SAVE_KEY, "daily");
        return saved && saved.status === "playing" && saved.dailyKey === getTodayKey() ? saved : null;
      }

      function migrateLegacyModeSaves() {
        try {
          const raw = localStorage.getItem(RUN_SAVE_KEY);
          if (!raw) return;
          const data = JSON.parse(raw);
          if (!data || typeof data !== "object") return;
          const kind = data.kind || "roguelike";
          if (kind === "roguelike") return;
          const targetKey = getModeSaveKey(kind);
          if (!targetKey) return;
          if (!localStorage.getItem(targetKey)) localStorage.setItem(targetKey, raw);
          localStorage.removeItem(RUN_SAVE_KEY);
        } catch {}
      }

      function getUnbankedRunGold() {
        if (game.puzzle && game.run && !game.run.goldSettled) {
          return Math.max(0, Math.floor(game.run.runGold || 0));
        }
        const saved = loadActiveRun();
        if (!saved || saved.goldEconomyVersion !== GOLD_ECONOMY_VERSION || !saved.run) return null;
        return Math.max(0, Math.floor(saved.run.runGold || 0));
      }

      function settleRunGold() {
        if (game.puzzle && game.kind !== "roguelike") return 0;
        let runGold = 0;
        if (game.puzzle && game.run && !game.run.goldSettled) {
          runGold = Math.max(0, Math.floor(game.run.runGold || 0));
          game.run.runGold = 0;
          game.run.goldSettled = true;
          game.run.goldSettledAmount = runGold;
        } else if (!game.puzzle) {
          const saved = loadActiveRun();
          if (saved && saved.goldEconomyVersion === GOLD_ECONOMY_VERSION && saved.run) {
            runGold = Math.max(0, Math.floor(saved.run.runGold || 0));
          }
        }
        if (runGold > 0) save.bankGold = Math.max(0, Math.floor(save.bankGold || 0)) + runGold;
        persistSave();
        if (game.puzzle) updateHUD();
        if (game.puzzle && game.kind === "roguelike") saveActiveRun();
        return runGold;
      }

      function resumeSavedRun(saved) {
        if (!saved) return false;
        stopTimer();

        const rows = saved.puzzle.rows || saved.puzzle.N || saved.rows || saved.size;
        const cols = saved.puzzle.cols || saved.puzzle.N || saved.cols || saved.size;
        const grid = saved.puzzle.grid.map(row => row.map(Boolean));
        const puzzle = buildPuzzleObject(grid, rows, cols, saved.puzzle.starterCell || null);

        game.kind = saved.kind === "daily" || saved.kind === "endless" ? saved.kind : "roguelike";
        game.dailyKey = saved.dailyKey || getTodayKey();
        game.endlessCount = saved.endlessCount || 1;
        game.rows = rows;
        game.cols = cols;
        game.puzzle = puzzle;
        game.mode = saved.mode === "flag" ? "flag" : "dig";
        game.maxLives = Math.max(MAX_LIVES + (save.upgrades.maxHp || 0), saved.maxLives || MAX_LIVES);
        game.lives = Math.max(0, Math.min(game.maxLives, saved.lives));
        game.hintsLeft = typeof saved.hintsLeft === "number" ? Math.max(0, saved.hintsLeft) : (save.upgrades.startHint || 0);
        game.status = saved.status === "won" ? "won" : saved.status === "lost" ? "lost" : "playing";
        game.seconds = Math.max(0, saved.seconds || 0);
        game.timerStarted = Boolean(saved.timerStarted);
        game.cells = saved.cells.map(row => row.slice());
        game.rewardedSafe = Array.isArray(saved.rewardedSafe)
          ? saved.rewardedSafe.map(row => row.map(Boolean))
          : Array.from({ length: rows }, () => Array(cols).fill(false));
        game.rewardedFlag = Array.isArray(saved.rewardedFlag)
          ? saved.rewardedFlag.map(row => row.map(Boolean))
          : Array.from({ length: rows }, () => Array(cols).fill(false));
        game.revealedSafe = saved.revealedSafe || 0;
        game.flaggedCount = saved.flaggedCount || 0;
        game.explodedCount = saved.explodedCount || 0;
        game.combo = Math.max(0, saved.combo || 0);
        game.completedRows = Array(rows).fill(false);
        game.completedCols = Array(cols).fill(false);
        game.pendingDraftCardIds = Array.isArray(saved.pendingDraftCardIds) ? saved.pendingDraftCardIds.slice() : null;
        game.run = {
          ...createDefaultRunState(),
          checkpointFloor: typeof saved.checkpointFloor === "number" ? saved.checkpointFloor : null,
          checkpointUsed: Boolean(saved.checkpointUsed),
          ...(saved.run || {})
        };
        game.run.runGold = saved.goldEconomyVersion === GOLD_ECONOMY_VERSION
          ? Math.max(0, Math.floor(saved.run && saved.run.runGold || 0))
          : 0;
        game.run.shields = Math.min(MAX_SHIELDS, Math.max(0, Math.floor(game.run.shields || 0)));
        game.run.greedyStacks = Math.min(2, Math.max(0, Math.floor(game.run.greedyStacks || 0)));
        game.run.goldMultiplier = Math.min(1.5, Math.max(1, Number(game.run.goldMultiplier) || 1));
        game.run.dodgeChance = Math.min(0.30, Math.max(0, Number(game.run.dodgeChance) || 0));
        game.run.trapStacks = Math.min(2, Math.max(0, Math.floor(game.run.trapStacks || 0)));
        game.run.scavengerStacks = Math.min(2, Math.max(0, Math.floor(game.run.scavengerStacks || 0)));
        game.run.safeZoneFloors = Math.min(1, Math.max(0, Math.floor(game.run.safeZoneFloors || 0)));
        game.run.shieldsmithStacks = Math.min(1, Math.max(0, Math.floor(game.run.shieldsmithStacks || 0)));
        game.run.goldenAgeStacks = Math.min(2, Math.max(0, Math.floor(game.run.goldenAgeStacks || 0)));
        game.run.bastionStacks = Math.min(2, Math.max(0, Math.floor(game.run.bastionStacks || 0)));
        game.run.thriftStacks = Math.min(2, Math.max(0, Math.floor(game.run.thriftStacks || 0)));
        game.run.overdriveStacks = Math.min(1, Math.max(0, Math.floor(game.run.overdriveStacks || 0)));
        game.run.xrayStacks = Math.min(1, Math.max(0, Math.floor(game.run.xrayStacks || 0)));
        game.run.floorAutoFlagsUsed = Math.min(MAX_AUTO_FLAGS_PER_FLOOR, Math.max(0, Math.floor(game.run.floorAutoFlagsUsed || 0)));
        game.run.floorMineHintsUsed = Math.min(MAX_MINE_HINTS_PER_FLOOR, Math.max(0, Math.floor(game.run.floorMineHintsUsed || 0)));
        game.run.phoenixCharges = game.run.phoenixUsed ? 0 : Math.min(1, Math.max(0, Math.floor(game.run.phoenixCharges || 0)));
        game.run.goldSettled = Boolean(saved.run && saved.run.goldSettled);
        game.run.goldSettledAmount = Math.max(0, Math.floor(saved.run && saved.run.goldSettledAmount || 0));
        delete game.run.gold;
        if (!Number.isInteger(saved.run && saved.run.checkpointPurchases)) {
          game.run.checkpointPurchases = game.run.checkpointFloor !== null || game.run.checkpointUsed ? 1 : 0;
        }
        if (!saved.run || typeof saved.run.floorGoldStart !== "number") {
          game.run.floorGoldStart = game.run.runGold || 0;
        }
        const savedPlanet = PLANETS.find(planet => planet.id === (saved.run && saved.run.planetId)) || PLANETS[0];
        const assistRatio = saved.kind === "roguelike"
          ? getFloorConfig((saved.run && saved.run.floor) || 1, savedPlanet).assistRatio
          : 0.30;
        const floorAssistCap = Math.floor((rows * cols - puzzle.totalMines) * assistRatio);
        const savedAssistCells = Array.isArray(game.run.floorAssistCells)
          ? game.run.floorAssistCells.filter(id => Number.isInteger(id) && id >= 0 && id < rows * cols)
          : [];
        game.run.floorAssistCap = Number.isInteger(saved.run && saved.run.floorAssistCap)
          ? Math.min(floorAssistCap, Math.max(0, saved.run.floorAssistCap))
          : floorAssistCap;
        game.run.floorAssistCells = [...new Set(savedAssistCells)].slice(0, game.run.floorAssistCap);
        game.run.floorXrayLeft = Math.min(1, Math.max(0, game.run.floorXrayLeft || 0));

        if (game.run.floor > (save.stats.bestFloor || 0)) {
          save.stats.bestFloor = game.run.floor;
          persistSave();
        }
        if (game.kind === "roguelike") {
          const ap = getActivePlanet();
          const pr = getPlanetRecord(ap.id);
          if (game.run.floor > (pr.bestSector || 0)) {
            updatePlanetRecord(ap.id, { bestSector: game.run.floor });
          }
        }

        updateGameHeaderLabels();
        el.endOverlay.classList.remove("visible");
        el.rewardOverlay.classList.remove("visible");
        el.pauseOverlay.classList.remove("visible");
        el.resultBanner.classList.remove("visible");
        el.boardFrame.classList.remove("paused-blur");

        const isDig = game.mode === "dig";
        el.btnModeDig.classList.toggle("active", isDig);
        el.btnModeDig.setAttribute("aria-checked", String(isDig));
        el.btnModeFlag.classList.toggle("active", !isDig);
        el.btnModeFlag.setAttribute("aria-checked", String(!isDig));
        el.boardFrame.classList.toggle("mode-flag", !isDig);

        renderHearts();
        updateHUD();
        navigateTo("game");
        buildBoardDOM();

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            renderCell(r, c);
          }
        }
        updateComboUI(false);
        updateHUD();
        updateClueStates(false);

        if (game.run.pendingPhoenixRevive) {
          reviveWithPhoenix();
          return true;
        }
        if (game.run.pendingCheckpointRespawn && game.run.checkpointFloor !== null) {
          respawnAtCheckpoint();
          return true;
        }
        if (autoFlagCertainMines()) {
          updateHUD();
          updateClueStates(false);
        }
        saveActiveRun();
        if (game.status === "won") {
          if (game.run.pendingPlanetVictory) {
            applyPlanetVictoryTexts();
            el.endOverlay.classList.add("visible");
          } else {
            el.resultBannerText.textContent = t("bannerCleared", { f: game.run.floor, g: game.run.runGold });
            el.btnBannerAction.textContent = t("pickCard");
            showRewardDraftModal(game.pendingDraftCardIds);
          }
        } else if (game.timerStarted) {
          resumeTimer();
        }
        return true;
      }

      function updateConsoleTelemetry() {
        if (!el.consoleHudTop) return;
        const planet = getVisualPlanet();
        const fl = (game.run && game.run.floor) ? game.run.floor : 1;
        const depthTier = getRegionForFloor(fl);
        const depthM = fl * 80 + 40;
        const tel = planet.telemetry || {};
        let syncStatus = tel.ok || "SONAR_SYNC: OK";
        if (depthTier === "endless") syncStatus = tel.core || "ABYSS_LINK: DEEP";
        else if (depthTier === "core") syncStatus = tel.core || "CORE_ARMED: HIGH";
        else if (depthTier === "mid") syncStatus = tel.mid || "PRESSURE: RISING";
        if (game.lives === 1 && game.status === "playing") {
          syncStatus = "HULL_CRIT: 01HP";
        }
        if (game.kind === "daily") {
          el.consoleHudTop.textContent = `${getLang() === "en" ? "DAILY" : "GÜNLÜK"} // ${game.cols}×${game.rows}`;
        } else if (game.kind === "vs") {
          el.consoleHudTop.textContent = `1v1 VS // ${game.cols}×${game.rows}`;
        } else if (game.kind === "endless") {
          el.consoleHudTop.textContent = `${getLang() === "en" ? "FREE PLAY" : "SERBEST"} // ${game.cols}×${game.rows}`;
        } else {
          el.consoleHudTop.textContent = `${getPlanetCode(planet)} // -${depthM}m`;
        }
        el.consoleHudBotL.textContent = syncStatus;
        el.consoleHudBotR.textContent = `${tel.term || "TERM"}::0${game.cols}×0${game.rows}`;
      }

      function applyModeHudVisibility() {
        const isRun = game.kind !== "daily" && game.kind !== "endless" && game.kind !== "vs";
        const d = isRun ? "" : "none";
        const wrap = document.getElementById("planetProgressWrap");
        if (wrap) wrap.style.display = d;
        const floorPill = document.getElementById("floorPill");
        if (floorPill) floorPill.style.display = d;
        if (el.btnCheckpoint) el.btnCheckpoint.style.display = d;
        if (el.btnPauseCheckpoint) el.btnPauseCheckpoint.style.display = d;
      }

      function updatePlanetProgressBar() {
        const planet = getActivePlanet();
        const total = planet.totalSectors || 30;
        const fl = (game.run && game.run.floor) ? game.run.floor : 1;
        const cleared = game.status === "won" ? Math.min(total, fl) : Math.min(total, Math.max(0, fl - 1));
        const pct = Math.min(100, Math.round((cleared / total) * 100));
        const secStr = String(fl).padStart(2, "0");
        if (el.planetBarLabel) {
          el.planetBarLabel.textContent = `${getPlanetCode(planet)} · ${t("sectorOfTotal", { n: secStr, t: total })}`;
        }
        if (el.planetBarPct) el.planetBarPct.textContent = `${pct}%`;
        if (el.planetBarFill) {
          el.planetBarFill.style.transform = `scaleX(${Math.max(0.02, pct / 100).toFixed(3)})`;
        }
      }

      function updateZoneAccent(floor) {
        const root = document.documentElement.style;
        const planet = getVisualPlanet();
        const depthTier = getRegionForFloor(floor);
        const isLight = document.documentElement.getAttribute("data-theme") === "light";
        const palBank = isLight ? planet.paletteLight : planet.paletteDark;
        const pal = (palBank && palBank[depthTier]) || (planet.paletteDark && planet.paletteDark.surface);
        if (pal) {
          root.setProperty("--zone-color", pal.accent);
          root.setProperty("--zone-soft", pal.soft);
        }
        if (el.boardFrame) {
          el.boardFrame.setAttribute("data-region", depthTier);
          el.boardFrame.setAttribute("data-planet", planet.id);
        }
        if (el.regionTag) el.regionTag.textContent = getRegionLabel(depthTier);
        if (typeof BgSwirl !== "undefined") BgSwirl.setFloor(floor);
        updatePlanetProgressBar();
        updateConsoleTelemetry();
        applyModeHudVisibility();
      }

      function updateGameHeaderLabels() {
        updateZoneAccent(game.run.floor);
        const planet = getActivePlanet();
        const secStr = String(game.run.floor).padStart(2, "0");
        const sectorTitle = t("sectorOfTotal", { n: secStr, t: planet.totalSectors });
        if (game.kind === "daily") {
          el.gameModeTag.textContent = t("tagDaily");
          el.gameLevelName.textContent = `${getTodayDisplay()} · ${game.cols}×${game.rows}`;
        } else if (game.kind === "vs") {
          el.gameModeTag.textContent = "1v1 ONLINE VS";
          const codePrefix = (typeof vsState !== "undefined" && vsState.roomCode) ? `${vsState.roomCode} · ` : "";
          el.gameLevelName.textContent = `${codePrefix}${game.cols}×${game.rows}`;
        } else if (game.kind === "endless") {
          el.gameModeTag.textContent = t("tagEndless");
          el.gameLevelName.textContent = `${sectorTitle} · ${game.cols}×${game.rows}`;
        } else {
          el.gameModeTag.textContent = t("tagDungeon", { p: getPlanetCode(planet) });
          el.gameLevelName.textContent = `${sectorTitle} · ${game.cols}×${game.rows}`;
        }
      }

      function applyLanguage() {
        const lang = getLang();
        document.documentElement.lang = lang;
        document.title = t("pageTitle");
        el.btnCloseHintGuide.setAttribute("aria-label", t("hintGuideClose"));

        // Update all static text & HTML elements bound via data-i18n
        document.querySelectorAll("[data-i18n]").forEach(node => {
          node.textContent = t(node.dataset.i18n);
        });
        document.querySelectorAll("[data-i18n-html]").forEach(node => {
          node.innerHTML = t(node.dataset.i18nHtml);
        });
        if (typeof syncPauseActionLabel === "function") syncPauseActionLabel();

        // Update active state on EN | TR language switcher
        el.langBtns.forEach(btn => {
          btn.classList.toggle("active", btn.dataset.langPick === lang);
        });

        // Refresh all dynamic UI labels immediately without page reload
        renderHome();
        renderPlanetsSheet();
        renderStatsSheet();
        renderUpgradesSheet();
        updateInstallButton();
        renderDevPlanetPreviewBars();
        el.btnCloseHintGuide.setAttribute("aria-label", t("hintGuideClose"));
        if (activeHintGuide) {
          el.hintGuideText.textContent = t(activeHintGuide.messageKey, activeHintGuide.params);
        }

        if (game.puzzle) {
          if (game.run.floor > (save.stats.bestFloor || 0)) {
          save.stats.bestFloor = game.run.floor;
          persistSave();
        }
        if (game.kind === "roguelike") {
          const ap = getActivePlanet();
          const pr = getPlanetRecord(ap.id);
          if (game.run.floor > (pr.bestSector || 0)) {
            updatePlanetRecord(ap.id, { bestSector: game.run.floor });
          }
        }

        updateGameHeaderLabels();
          updateHUD();
          updateComboUI(false);

          if (el.pauseOverlay.classList.contains("visible")) {
            el.pauseSubDesc.textContent = t("pauseSub", {
              title: el.gameLevelName.textContent,
              time: formatTime(game.seconds)
            });
          }
          if (el.rewardOverlay.classList.contains("visible")) {
            showRewardDraftModal(game.pendingDraftCardIds);
          }
          if (game.status === "won") {
            if (game.run.pendingPlanetVictory) {
              applyPlanetVictoryTexts();
            } else {
              el.resultBannerText.textContent = t("bannerCleared", { f: game.run.floor, g: game.run.runGold });
              el.btnBannerAction.textContent = t("pickCard");
            }
          } else if (game.status === "lost") {
            if (game.run.pendingPhoenixRevive) {
              el.endTitle.textContent = t("phoenixTitle");
              el.endDesc.textContent = t("phoenixDesc", { f: game.run.floor });
              el.btnEndPrimary.textContent = t("phoenixBtn", { f: game.run.floor });
              el.btnBannerAction.textContent = t("phoenixBtn", { f: game.run.floor });
              el.resultBannerText.textContent = t("phoenixBanner", { f: game.run.floor });
            } else if (game.run.pendingCheckpointRespawn && game.run.checkpointFloor !== null) {
              el.endTitle.textContent = t("cpRespawnTitle");
              el.endDesc.textContent = t("cpRespawnDesc", { died: game.run.floor, cp: game.run.checkpointFloor });
              el.btnEndPrimary.textContent = t("cpRespawnBtn", { cp: game.run.checkpointFloor });
              el.btnBannerAction.textContent = t("cpRespawnBtn", { cp: game.run.checkpointFloor });
              el.resultBannerText.textContent = t("cpRespawnBanner", { cp: game.run.checkpointFloor });
            } else {
              el.endTitle.textContent = t("gameOverTitle", { f: game.run.floor });
              el.endDesc.textContent = t("gameOverDesc", { g: game.run.goldSettledAmount || 0 });
              el.btnEndPrimary.textContent = t("newRunFloor1");
              el.btnBannerAction.textContent = t("newRun");
              el.resultBannerText.textContent = t("bannerGameOver", { f: game.run.floor });
            }
            el.statLives.textContent = t("floorLabel", { n: game.run.floor });
          }
        }
      }

