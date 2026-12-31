"use strict";

      /* =========================================================
         WEB AUDIO SYNTHESIZER (Depth-Aware Tone & Master Volume)
         ========================================================= */
      const Sound = (() => {
        let ctx = null;

        function ensureCtx() {
          if (!save.settings.sound) return null;
          if (!ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) ctx = new AudioCtx();
          }
          if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
          return ctx;
        }

        function volScale() {
          return Math.max(0.05, Math.min(1, (save.settings.volume || 80) / 100));
        }

        // Progressive depth acoustic shift inside active planet (1-10 Surface, 11-20 Mid, 21-30 Core, 31+ Endless)
        function getDepthProfile() {
          const inGame = typeof appState !== "undefined" && appState.activeScreen === "game";
          const floor = (inGame && typeof game !== "undefined" && game.run && game.run.floor) ? game.run.floor : 1;
          const region = getRegionForFloor(floor);
          if (region === "surface") {
            return { pitch: 1.0, dur: 1.0, filter: 1.0, subGain: 0, dry: false };
          }
          if (region === "mid") {
            return { pitch: 0.85, dur: 1.04, filter: 0.88, subGain: 0, dry: false };
          }
          if (region === "core") {
            return { pitch: 0.75, dur: 1.08, filter: 0.76, subGain: 0.055, dry: false };
          }
          return { pitch: 0.88, dur: 0.82, filter: 1.06, subGain: 0, dry: true };
        }

        function playTone({ type = "sine", freq = 440, endFreq = null, duration = 0.08, gain = 0.14, delay = 0, depthAware = true, subRes = false }) {
          const c = ensureCtx();
          if (!c) return;
          const prof = depthAware ? getDepthProfile() : { pitch: 1.0, dur: 1.0, filter: 1.0, subGain: 0, dry: false };
          const v = gain * volScale();
          const dur = Math.max(0.025, duration * prof.dur);
          const fStart = Math.max(24, freq * prof.pitch);
          const fEnd = endFreq !== null ? Math.max(20, endFreq * prof.pitch) : null;
          const t = c.currentTime + delay;

          const osc = c.createOscillator();
          const g = c.createGain();
          osc.type = (prof.dry && type === "sawtooth") ? "triangle" : type;
          osc.frequency.setValueAtTime(fStart, t);
          if (fEnd !== null) {
            osc.frequency.exponentialRampToValueAtTime(fEnd, t + dur);
          }
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(v, t + (prof.dry ? 0.004 : 0.008));
          g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
          osc.connect(g);
          g.connect(c.destination);
          osc.start(t);
          osc.stop(t + dur + 0.01);

          // Subtle low-frequency resonance in Deep Grid (Floor 21-30)
          if (subRes && prof.subGain > 0) {
            const sub = c.createOscillator();
            const sg = c.createGain();
            sub.type = "sine";
            sub.frequency.setValueAtTime(Math.max(42, fStart * 0.25), t);
            sg.gain.setValueAtTime(0.0001, t);
            sg.gain.linearRampToValueAtTime(prof.subGain * volScale(), t + 0.01);
            sg.gain.exponentialRampToValueAtTime(0.0001, t + dur * 1.25);
            sub.connect(sg);
            sg.connect(c.destination);
            sub.start(t);
            sub.stop(t + dur * 1.25 + 0.01);
          }
        }

        function playNoise({ duration = 0.18, gain = 0.2, filterType = "lowpass", filterFreq = 600, endFreq = 90, q = 1.2, delay = 0 }) {
          const c = ensureCtx();
          if (!c) return;
          const prof = getDepthProfile();
          const v = gain * volScale();
          const dur = Math.max(0.02, duration * prof.dur);
          const t = c.currentTime + delay;
          const len = Math.floor(c.sampleRate * dur);
          const buf = c.createBuffer(1, len, c.sampleRate);
          const data = buf.getChannelData(0);
          for (let i = 0; i < len; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.3));
          }
          const src = c.createBufferSource();
          src.buffer = buf;

          const filter = c.createBiquadFilter();
          filter.type = filterType;
          filter.frequency.setValueAtTime(Math.max(60, filterFreq * prof.filter), t);
          filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq * prof.filter), t + dur);
          filter.Q.value = q;

          const g = c.createGain();
          g.gain.setValueAtTime(v, t);
          g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

          src.connect(filter);
          filter.connect(g);
          g.connect(c.destination);
          src.start(t);
          src.stop(t + dur + 0.01);
        }

        // C-Major Pentatonic scale for addictive combo pitch escalation
        const PENTATONIC = [392.00, 440.00, 523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66, 1318.51];

        return {
          unlock() { ensureCtx(); },
          uiTap() {
            playTone({ type: "sine", freq: 520, endFreq: 640, duration: 0.036, gain: 0.065, depthAware: false });
          },
          dig(comboStep = 1) {
            const idx = Math.max(0, Math.min(PENTATONIC.length - 1, comboStep - 1));
            const base = PENTATONIC[idx];
            const isCyber = typeof game !== "undefined" && game.kind === "roguelike" && game.run && game.run.planetId === "cyber_05";
            if (isCyber) {
              playTone({ type: "square", freq: base * 1.15, endFreq: base * 1.4, duration: 0.045, gain: 0.075, depthAware: false });
              playTone({ type: "sine", freq: base * 2.2, endFreq: base * 2.5, duration: 0.035, gain: 0.04, delay: 0.01, depthAware: false });
              return;
            }
            playTone({ type: "sine", freq: base * 0.85, endFreq: base, duration: 0.065, gain: 0.14, subRes: true });
            playTone({ type: "triangle", freq: base * 1.5, endFreq: base * 2, duration: 0.055, gain: 0.055, delay: 0.012 });
            playNoise({ duration: 0.025, gain: 0.05, filterType: "bandpass", filterFreq: 1800, endFreq: 900, q: 1.5 });
          },
          flagOn() {
            const isCyber = typeof game !== "undefined" && game.kind === "roguelike" && game.run && game.run.planetId === "cyber_05";
            if (isCyber) {
              playTone({ type: "square", freq: 880, endFreq: 1240, duration: 0.04, gain: 0.07, depthAware: false });
              playTone({ type: "triangle", freq: 1320, endFreq: 1760, duration: 0.035, gain: 0.05, delay: 0.02, depthAware: false });
              return;
            }
            playNoise({ duration: 0.03, gain: 0.11, filterType: "highpass", filterFreq: 1900, endFreq: 1200, q: 1.1 });
            playTone({ type: "triangle", freq: 560, endFreq: 860, duration: 0.055, gain: 0.12, subRes: true });
            playTone({ type: "sine", freq: 1120, endFreq: 1320, duration: 0.045, gain: 0.06, delay: 0.024 });
          },
          flagOff() {
            playTone({ type: "triangle", freq: 520, endFreq: 300, duration: 0.058, gain: 0.1 });
          },
          lineComplete() {
            const notes = [659.25, 987.77, 1318.51];
            notes.forEach((f, i) => {
              playTone({ type: "triangle", freq: f, endFreq: f * 1.006, duration: 0.22, gain: 0.095, delay: i * 0.042, subRes: i === 0 });
              playTone({ type: "sine", freq: f * 2, duration: 0.14, gain: 0.035, delay: i * 0.042 });
            });
          },
          shieldBreak() {
            playNoise({ duration: 0.24, gain: 0.24, filterType: "highpass", filterFreq: 2600, endFreq: 900, q: 2.2 });
            playTone({ type: "triangle", freq: 1480, endFreq: 520, duration: 0.18, gain: 0.14, subRes: true });
            playTone({ type: "sine", freq: 2180, endFreq: 760, duration: 0.22, gain: 0.1, delay: 0.025 });
            playTone({ type: "sine", freq: 1790, endFreq: 610, duration: 0.19, gain: 0.08, delay: 0.05 });
          },
          hint() {
            playTone({ type: "sine", freq: 740, endFreq: 1110, duration: 0.12, gain: 0.12 });
            playTone({ type: "triangle", freq: 1110, endFreq: 1480, duration: 0.14, gain: 0.09, delay: 0.07 });
          },
          planetCue(planetId) {
            if (planetId === "desert_02") {
              playNoise({ duration: 0.24, gain: 0.04, filterType: "bandpass", filterFreq: 900, endFreq: 650, q: 1.4 });
            } else if (planetId === "volkan_04") {
              playTone({ type: "sine", freq: 110, endFreq: 82, duration: 0.28, gain: 0.055, depthAware: false });
            } else if (planetId === "cyber_05") {
              playTone({ type: "square", freq: 660, endFreq: 990, duration: 0.09, gain: 0.025, depthAware: false });
            } else if (planetId === "bio_03") {
              playTone({ type: "triangle", freq: 330, endFreq: 440, duration: 0.22, gain: 0.035, depthAware: false });
            } else {
              playTone({ type: "sine", freq: 520, endFreq: 480, duration: 0.26, gain: 0.035, depthAware: false });
            }
          },
          explode() {
            playTone({ type: "sine", freq: 120, endFreq: 26, duration: 0.42, gain: 0.3, subRes: true });
            playTone({ type: "triangle", freq: 86, endFreq: 24, duration: 0.36, gain: 0.24 });
            playTone({ type: "sawtooth", freq: 140, endFreq: 38, duration: 0.22, gain: 0.14 });
            playNoise({ duration: 0.34, gain: 0.3, filterType: "lowpass", filterFreq: 820, endFreq: 80, q: 0.9 });
          },
          star(idx) {
            const notes = [587.33, 739.99, 987.77];
            const f = notes[idx % notes.length];
            playTone({ type: "triangle", freq: f, endFreq: f * 1.02, duration: 0.18, gain: 0.13 });
          },
          win() {
            const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
            notes.forEach((n, idx) => {
              playTone({ type: "triangle", freq: n, endFreq: n * 1.005, duration: 0.24, gain: 0.13, delay: idx * 0.072, subRes: idx === 0 });
              playTone({ type: "sine", freq: n * 2, duration: 0.16, gain: 0.04, delay: idx * 0.072 });
            });
          },
          cardPick() {
            const notes = [587.33, 880.00, 1174.66];
            notes.forEach((n, idx) => {
              playTone({ type: "triangle", freq: n, endFreq: n * 1.01, duration: 0.2, gain: 0.13, delay: idx * 0.055 });
            });
          },
          lose() {
            const notes = [311.13, 277.18, 233.08, 174.61];
            notes.forEach((n, idx) => {
              playTone({ type: "sawtooth", freq: n, endFreq: n * 0.96, duration: 0.24, gain: 0.09, delay: idx * 0.11 });
            });
          }
        };
      })();

      function vibrate(pattern) {
        if (save.settings.haptics && navigator.vibrate) {
          navigator.vibrate(pattern);
        }
      }

      /* =========================================================
         DOM REFERENCES
         ========================================================= */
      const el = {
        app: document.getElementById("app"),
        bgSwirlCanvas: document.getElementById("bgSwirlCanvas"),
        fxCanvas: document.getElementById("fxCanvas"),
        floatLayer: document.getElementById("floatLayer"),
        impactFlash: document.getElementById("impactFlash"),
        damageFlash: document.getElementById("damageFlash"),
        shieldFlash: document.getElementById("shieldFlash"),
        lowHpVignette: document.getElementById("lowHpVignette"),
        // Screens
        screenHome: document.getElementById("screenHome"),
        screenGame: document.getElementById("screenGame"),
        // Home
        homeBestFloor: document.getElementById("homeBestFloor"),
        homeGoldPill: document.getElementById("homeGoldPill"),
        homeGoldVal: document.getElementById("homeGoldVal"),
        homeStreakVal: document.getElementById("homeStreakVal"),
        btnThemeToggle: document.getElementById("btnThemeToggle"),
        homePlayTitle: document.getElementById("homePlayTitle"),
        homePlaySub: document.getElementById("homePlaySub"),
        homePlanetsSub: document.getElementById("homePlanetsSub"),
        homeUpgradesSub: document.getElementById("homeUpgradesSub"),
        homeDailyDate: document.getElementById("homeDailyDate"),
        dailyStatusBadge: document.getElementById("dailyStatusBadge"),
        btnHomePlay: document.getElementById("btnHomePlay"),
        btnHomeNewRun: document.getElementById("btnHomeNewRun"),
        btnHomePlanets: document.getElementById("btnHomePlanets"),
        btnOpenDaily: document.getElementById("btnOpenDaily"),
        modeResumeOverlay: document.getElementById("modeResumeOverlay"),
        modeResumeTitle: document.getElementById("modeResumeTitle"),
        modeResumeSub: document.getElementById("modeResumeSub"),
        modeResumeDesc: document.getElementById("modeResumeDesc"),
        btnCloseModeResume: document.getElementById("btnCloseModeResume"),
        btnModeContinue: document.getElementById("btnModeContinue"),
        btnModeNewGame: document.getElementById("btnModeNewGame"),
        btnHomeUpgrades: document.getElementById("btnHomeUpgrades"),
        btnHomeStats: document.getElementById("btnHomeStats"),
        btnHomeAchievements: document.getElementById("btnHomeAchievements"),
        btnDailyCalendar: document.getElementById("btnDailyCalendar"),
        btnEndlessRecord: document.getElementById("btnEndlessRecord"),
        homeEndlessRecSub: document.getElementById("homeEndlessRecSub"),
        endlessRecBadge: document.getElementById("endlessRecBadge"),
        btnPauseInventory: document.getElementById("btnPauseInventory"),
        achievementsOverlay: document.getElementById("achievementsOverlay"),
        btnCloseAch: document.getElementById("btnCloseAch"),
        achProgressSub: document.getElementById("achProgressSub"),
        achGrid: document.getElementById("achGrid"),
        inventoryOverlay: document.getElementById("inventoryOverlay"),
        btnCloseInv: document.getElementById("btnCloseInv"),
        invSummaryRow: document.getElementById("invSummaryRow"),
        invList: document.getElementById("invList"),
        dailyCalendarOverlay: document.getElementById("dailyCalendarOverlay"),
        btnCloseDailyCal: document.getElementById("btnCloseDailyCal"),
        dailyCalSummary: document.getElementById("dailyCalSummary"),
        dailyCalGrid: document.getElementById("dailyCalGrid"),
        btnDailyCalPlay: document.getElementById("btnDailyCalPlay"),
        planetTransitionOverlay: document.getElementById("planetTransitionOverlay"),
        btnClosePt: document.getElementById("btnClosePt"),
        ptTitleText: document.getElementById("ptTitleText"),
        ptStatsGrid: document.getElementById("ptStatsGrid"),
        btnPtContinue: document.getElementById("btnPtContinue"),
        btnOpenCodex: document.getElementById("btnOpenCodex"),
        codexOverlay: document.getElementById("codexOverlay"),
        btnCloseCodex: document.getElementById("btnCloseCodex"),
        codexProgressSub: document.getElementById("codexProgressSub"),
        codexFilters: document.getElementById("codexFilters"),
        codexGrid: document.getElementById("codexGrid"),
        btnCopyRunSummary: document.getElementById("btnCopyRunSummary"),
        btnDailyCalShare: document.getElementById("btnDailyCalShare"),
        eventOverlay: document.getElementById("eventOverlay"),
        btnEventSafe: document.getElementById("btnEventSafe"),
        btnEventGold: document.getElementById("btnEventGold"),
        relicDetailOverlay: document.getElementById("relicDetailOverlay"),
        relicDetailCard: document.getElementById("relicDetailCard"),
        relicDetailRarity: document.getElementById("relicDetailRarity"),
        relicDetailTitle: document.getElementById("relicDetailTitle"),
        relicDetailIcon: document.getElementById("relicDetailIcon"),
        relicDetailStack: document.getElementById("relicDetailStack"),
        relicDetailDesc: document.getElementById("relicDetailDesc"),
        btnCloseRelicDetail: document.getElementById("btnCloseRelicDetail"),
        btnHomeHelp: document.getElementById("btnHomeHelp"),
        btnHomeSettings: document.getElementById("btnHomeSettings"),
        btnInstallApp: document.getElementById("btnInstallApp"),
        installAppLabel: document.getElementById("installAppLabel"),
        endlessChips: Array.from(document.querySelectorAll("[data-endless]")),
        // Game
        btnGamePause: document.getElementById("btnGamePause"),
        btnGameSound: document.getElementById("btnGameSound"),
        gameSoundOn: document.getElementById("gameSoundOn"),
        gameSoundOff: document.getElementById("gameSoundOff"),
        btnHint: document.getElementById("btnHint"),
        hintBadge: document.getElementById("hintBadge"),
        hintPriceLabel: document.getElementById("hintPriceLabel"),
        btnGameSettings: document.getElementById("btnGameSettings"),
        comboBadge: document.getElementById("comboBadge"),
        gameModeTag: document.getElementById("gameModeTag"),
        gameLevelName: document.getElementById("gameLevelName"),
        planetBarLabel: document.getElementById("planetBarLabel"),
        planetBarPct: document.getElementById("planetBarPct"),
        planetBarFill: document.getElementById("planetBarFill"),
        gameHud: document.getElementById("gameHud"),
        rogueBar: document.getElementById("rogueBar"),
        heartsContainer: document.getElementById("heartsContainer"),
        minesLeft: document.getElementById("minesLeft"),
        timerDisplay: document.getElementById("timerDisplay"),
        floorPill: document.getElementById("floorPill"),
        regionTag: document.getElementById("regionTag"),
        floorDisplay: document.getElementById("floorDisplay"),
        hudComboPill: document.getElementById("hudComboPill"),
        hudComboVal: document.getElementById("hudComboVal"),
        shieldPill: document.getElementById("shieldPill"),
        shieldDisplay: document.getElementById("shieldDisplay"),
        goldPill: document.getElementById("goldPill"),
        goldDisplay: document.getElementById("goldDisplay"),
        goldMultTag: document.getElementById("goldMultTag"),
        btnCheckpoint: document.getElementById("btnCheckpoint"),
        checkpointLabel: document.getElementById("checkpointLabel"),
        passiveBar: document.getElementById("passiveBar"),
        gameToast: document.getElementById("gameToast"),
        boardStage: document.getElementById("boardStage"),
        hintGuideCard: document.getElementById("hintGuideCard"),
        hintGuideText: document.getElementById("hintGuideText"),
        btnCloseHintGuide: document.getElementById("btnCloseHintGuide"),
        disarmedStamp: document.getElementById("disarmedStamp"),
        consoleHudTop: document.getElementById("consoleHudTop"),
        consoleHudBotL: document.getElementById("consoleHudBotL"),
        consoleHudBotR: document.getElementById("consoleHudBotR"),
        boardFrame: document.getElementById("boardFrame"),
        boardGrid: document.getElementById("boardGrid"),
        resultBanner: document.getElementById("resultBanner"),
        resultBannerText: document.getElementById("resultBannerText"),
        btnBannerAction: document.getElementById("btnBannerAction"),
        btnModeDig: document.getElementById("btnModeDig"),
        btnModeFlag: document.getElementById("btnModeFlag"),
        // Settings
        settingsOverlay: document.getElementById("settingsOverlay"),
        btnCloseSettings: document.getElementById("btnCloseSettings"),
        toggleSound: document.getElementById("toggleSound"),
        sliderVolume: document.getElementById("sliderVolume"),
        volumePct: document.getElementById("volumePct"),
        toggleHaptics: document.getElementById("toggleHaptics"),
        toggleAutoClue: document.getElementById("toggleAutoClue"),
        toggleTimer: document.getElementById("toggleTimer"),
        toggleBgEffects: document.getElementById("toggleBgEffects"),
        toggleColorBlind: document.getElementById("toggleColorBlind"),
        fontSizeBtns: Array.from(document.querySelectorAll("[data-font-pick]")),
        langBtns: Array.from(document.querySelectorAll("[data-lang-pick]")),
        themeSwatches: Array.from(document.querySelectorAll("[data-theme-pick]")),
        // Stats
        statsOverlay: document.getElementById("statsOverlay"),
        btnCloseStats: document.getElementById("btnCloseStats"),
        stWon: document.getElementById("stWon"),
        stRate: document.getElementById("stRate"),
        stBestStreak: document.getElementById("stBestStreak"),
        stPerfect: document.getElementById("stPerfect"),
        bestTimeEls: {
          "5x5": document.getElementById("stBest5x5"),
          "6x6": document.getElementById("stBest6x6"),
          "7x8": document.getElementById("stBest7x8"),
          "8x10": document.getElementById("stBest8x10"),
          "8x12": document.getElementById("stBest8x12"),
          "9x13": document.getElementById("stBest9x13"),
          "9x15": document.getElementById("stBest9x15")
        },
        stDailyWon: document.getElementById("stDailyWon"),
        stBestSweep: document.getElementById("stBestSweep"),
        stTotalTime: document.getElementById("stTotalTime"),
        // Upgrades
        upgradesOverlay: document.getElementById("upgradesOverlay"),
        btnCloseUpgrades: document.getElementById("btnCloseUpgrades"),
        upgradesGoldVal: document.getElementById("upgradesGoldVal"),
        upgradesRunGoldNote: document.getElementById("upgradesRunGoldNote"),
        upgradesList: document.getElementById("upgradesList"),
        // Planets Sheet
        planetsOverlay: document.getElementById("planetsOverlay"),
        btnClosePlanets: document.getElementById("btnClosePlanets"),
        planetsList: document.getElementById("planetsList"),
        // Pause
        pauseOverlay: document.getElementById("pauseOverlay"),
        confirmNewGameOverlay: document.getElementById("confirmNewGameOverlay"),
        btnCloseConfirmNewGame: document.getElementById("btnCloseConfirmNewGame"),
        btnConfirmNewGameYes: document.getElementById("btnConfirmNewGameYes"),
        btnConfirmNewGameNo: document.getElementById("btnConfirmNewGameNo"),
        btnClosePause: document.getElementById("btnClosePause"),
        pauseSubDesc: document.getElementById("pauseSubDesc"),
        btnResume: document.getElementById("btnResume"),
        btnPauseCheckpoint: document.getElementById("btnPauseCheckpoint"),
        btnPauseRestart: document.getElementById("btnPauseRestart"),
        btnPauseHelp: document.getElementById("btnPauseHelp"),
        btnPauseHome: document.getElementById("btnPauseHome"),
        // End
        endOverlay: document.getElementById("endOverlay"),
        endBadge: document.getElementById("endBadge"),
        endStarsRow: document.getElementById("endStarsRow"),
        endStarEls: Array.from(document.querySelectorAll(".end-star")),
        endRecordPill: document.getElementById("endRecordPill"),
        endTitle: document.getElementById("endTitle"),
        endDesc: document.getElementById("endDesc"),
        statTime: document.getElementById("statTime"),
        statLives: document.getElementById("statLives"),
        statMines: document.getElementById("statMines"),
        btnEndPrimary: document.getElementById("btnEndPrimary"),
        btnInspectBoard: document.getElementById("btnInspectBoard"),
        btnEndHome: document.getElementById("btnEndHome"),
        // Reward Draft Modal
        rewardOverlay: document.getElementById("rewardOverlay"),
        rewardTitle: document.getElementById("rewardTitle"),
        rewardLore: document.getElementById("rewardLore"),
        rewardDesc: document.getElementById("rewardDesc"),
        rewardCardsContainer: document.getElementById("rewardCardsContainer"),
        btnRewardReroll: document.getElementById("btnRewardReroll"),
        rewardRerollLabel: document.getElementById("rewardRerollLabel"),
        btnRewardInspect: document.getElementById("btnRewardInspect"),
        btnRewardHome: document.getElementById("btnRewardHome"),
        // Help
        helpOverlay: document.getElementById("helpOverlay"),
        btnCloseHelp: document.getElementById("btnCloseHelp"),
        btnHelpX: document.getElementById("btnHelpX"),
        planetModBar: document.getElementById("planetModBar"),
        planetModPill: document.getElementById("planetModPill"),
        loreTicker: document.getElementById("loreTicker"),
        loreTickerText: document.getElementById("loreTickerText"),
        tutorialDock: document.getElementById("tutorialDock"),
        tutorialStepTag: document.getElementById("tutorialStepTag"),
        tutorialDots: document.getElementById("tutorialDots"),
        tutorialText: document.getElementById("tutorialText"),
        btnTutorialNext: document.getElementById("btnTutorialNext"),
        btnTutorialSkip: document.getElementById("btnTutorialSkip"),
        // Home Onboarding Tour
        homeTourDock: document.getElementById("homeTourDock"),
        homeTourStepTag: document.getElementById("homeTourStepTag"),
        homeTourDots: document.getElementById("homeTourDots"),
        homeTourText: document.getElementById("homeTourText"),
        btnHomeTourNext: document.getElementById("btnHomeTourNext"),
        btnHomeTourSkip: document.getElementById("btnHomeTourSkip"),
        // Install Guide
        installOverlay: document.getElementById("installOverlay"),
        btnCloseInstall: document.getElementById("btnCloseInstall")
      };

      let cellEls = [];
      let rowClueEls = [];
      let colClueEls = [];
      let toastTimer = null;
      let hintGuideTimer = null;

      /* =========================================================
         HELPERS & NAVIGATION
         ========================================================= */
      function formatTime(sec) {
        if (sec === null || sec === undefined) return "—";
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
      }

      function formatTotalTime(totalSec) {
        const sec = Math.max(0, Math.floor(Number(totalSec) || 0));
        const h = Math.floor(sec / 3600);
        const m = Math.floor((sec % 3600) / 60);
        const s = sec % 60;
        const isTr = getLang() === "tr";
        if (h > 0) return isTr ? `${h}sa ${m}dk ${s}sn` : `${h}h ${m}m ${s}s`;
        if (m > 0) return isTr ? `${m}dk ${s}sn` : `${m}m ${s}s`;
        return isTr ? `${s}sn` : `${s}s`;
      }

      function showToast(msg, durationMs = 2200) {
        el.gameToast.textContent = msg;
        el.gameToast.classList.add("visible");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.gameToast.classList.remove("visible"), durationMs);
      }

      let loreTypeTimer = null;
      let loreHideTimer = null;

      function clearLoreTicker() {
        if (loreTypeTimer) { clearInterval(loreTypeTimer); loreTypeTimer = null; }
        if (loreHideTimer) { clearTimeout(loreHideTimer); loreHideTimer = null; }
        if (el.loreTicker) {
          el.loreTicker.hidden = true;
          el.loreTicker.classList.remove("done");
        }
        if (el.loreTickerText) el.loreTickerText.textContent = "";
      }

      function showLoreTypewriter(message) {
        clearLoreTicker();
        if (!message || !el.loreTicker || !el.loreTickerText) return;
        el.loreTicker.hidden = false;
        el.loreTicker.classList.remove("done");
        let idx = 0;
        el.loreTickerText.textContent = "";
        loreTypeTimer = setInterval(() => {
          idx++;
          el.loreTickerText.textContent = message.slice(0, idx);
          if (idx >= message.length) {
            clearInterval(loreTypeTimer);
            loreTypeTimer = null;
            el.loreTicker.classList.add("done");
            loreHideTimer = setTimeout(clearLoreTicker, 6500);
          }
        }, 28);
      }

      function getFloorLore(targetFloor, planet = getActivePlanet()) {
        // Show on depth tier entries (1, 11, 21, 31) and every 2-3 sectors
        const f = Math.max(1, Number(targetFloor) || 1);
        const mod10 = f % 10;
        const isScheduled = mod10 === 1 || mod10 === 3 || mod10 === 6 || mod10 === 8;
        if (!isScheduled) return null;

        const dict = I18N[getLang()] || I18N.en;
        const planetLore = (dict.loreBy && dict.loreBy[planet.id]) || (I18N.en.loreBy && I18N.en.loreBy[planet.id]) || null;
        const loreBank = planetLore || dict.lore || I18N.en.lore;
        const zone = getRegionForFloor(f);

        const list = loreBank[zone] || loreBank.core || loreBank.surface;
        if (!list || !list.length) return null;
        const slot = ({ 1: 0, 3: 1, 6: 2, 8: 3 })[mod10] ?? (Math.floor((f - 1) / 2) % list.length);
        const runOffset = (save && save.stats && Number.isInteger(save.stats.played)) ? save.stats.played : 0;
        const idx = (slot + runOffset) % list.length;
        return String(list[idx]).replaceAll("{f}", String(f).padStart(2, "0"));
      }

      function updateLowHpVignette() {
        if (!el.lowHpVignette) return;
        const critical = appState.activeScreen === "game" && game.status === "playing" && game.lives === 1;
        el.lowHpVignette.classList.toggle("active", critical);
      }

      function navigateTo(screenName) {
        if (screenName !== "home" && typeof homeTourState !== "undefined" && homeTourState.active) {
          closeHomeTour();
        }
        if (appState.activeScreen === "game" && screenName !== "game") {
          stopTimer();
          clearLoreTicker();
          if (typeof tutorialState !== "undefined" && tutorialState.active) {
            if (typeof markTutorialSeen === "function") markTutorialSeen();
            tutorialState.active = false;
            tutorialState.savedGame = null;
            clearTutorialSpots();
            hideOperatorBubble();
          }
          saveActiveRun();
          el.boardFrame.classList.remove("paused-blur");
        }
        appState.activeScreen = screenName;
        el.screenHome.classList.toggle("active", screenName === "home");
        el.screenGame.classList.toggle("active", screenName === "game");
        updateLowHpVignette();

        if (screenName === "home") {
          if (typeof hideVsRaceBar === "function") hideVsRaceBar();
          if (game.kind === "vs" && typeof leaveVsRoom === "function") leaveVsRoom(true);
          renderHome();
        }
        else if (screenName === "game") {
          requestAnimationFrame(() => updateBoardSizing());
        }
        if (typeof BgSwirl !== "undefined") {
          if (typeof BgSwirl !== "undefined") BgSwirl.sync();
        }
      }

      /* =========================================================
         RENDER HOME
         ========================================================= */
      function renderHome() {
        el.homeBestFloor.textContent = t("bestFloorPill", { n: save.stats.bestFloor || 0 });
        el.homeGoldVal.textContent = String(save.bankGold || 0);
        el.homeGoldPill.title = t("bankGoldLabel");
        el.homeStreakVal.textContent = t("streak", { n: save.stats.streak });

        const savedRun = loadActiveRun();
        if (savedRun) {
          const rf = (savedRun.run && savedRun.run.floor) || 1;
          const rp = PLANETS[getPlanetIndex(savedRun.run && savedRun.run.planetId)];
          const rs = Math.min(MAX_SHIELDS, Math.max(0, savedRun.run && savedRun.run.shields || 0));
          const rm = savedRun.maxLives || MAX_LIVES;
          el.homePlayTitle.textContent = t("continueRun");
          const savedRows = savedRun.puzzle.rows || savedRun.puzzle.N || savedRun.rows || savedRun.size;
          const savedCols = savedRun.puzzle.cols || savedRun.puzzle.N || savedRun.cols || savedRun.size;
          const savedRunGold = savedRun.goldEconomyVersion === GOLD_ECONOMY_VERSION
            ? Math.max(0, Math.floor(savedRun.run && savedRun.run.runGold || 0))
            : 0;
          el.homePlaySub.textContent = t("continueRunSub", { p: getPlanetCode(rp), f: rf, s: `${savedCols}×${savedRows}`, l: savedRun.lives, m: rm, sh: rs, g: savedRunGold });
          el.btnHomeNewRun.style.display = "";
        } else {
          const activeP = PLANETS[0];
          el.homePlayTitle.textContent = t("enterDungeon");
          el.homePlaySub.textContent = t("enterDungeonSub", { s: `${activeP.baseCols}×${activeP.baseRows}` });
          el.btnHomeNewRun.style.display = "none";
        }

        const upgCur = META_UPGRADES.reduce((acc, u) => acc + ((save.upgrades && save.upgrades[u.id]) || 0), 0);
        const upgMax = META_UPGRADES.reduce((acc, u) => acc + u.maxLevel, 0);
        el.homeUpgradesSub.textContent = t("upgradesCardSub", { cur: upgCur, max: upgMax });
        if (el.btnEndlessRecord) {
          el.btnEndlessRecord.style.display = isCampaignCompleted() ? "" : "none";
        }
        if (el.endlessRecBadge) {
          const rec = (save.stats && save.stats.bestEndlessRecord) || 0;
          el.endlessRecBadge.textContent = t("endlessRecBadge", { n: rec });
        }
        if (el.homeEndlessRecSub) {
          const rec = (save.stats && save.stats.bestEndlessRecord) || 0;
          el.homeEndlessRecSub.textContent = rec > 0 ? t("endlessRecBest", { n: rec }) : t("endlessRecSub");
        }

        if (el.homePlanetsSub) {
          const road = getExpeditionRoadmap();
          el.homePlanetsSub.textContent = `${getPlanetCode(road.planet)} · ${String(road.cleared).padStart(2, "0")}/${road.planet.totalSectors}`;
          const ctaFill = document.getElementById("homeCtaProgressFill");
          if (ctaFill) {
            const pct = Math.max(0, Math.min(100, Math.round((road.cleared / Math.max(1, road.planet.totalSectors)) * 100)));
            ctaFill.style.width = `${pct}%`;
          }
          const planetPalette = {
            aqua_01:   { accent: "#22d3ee", glow: "rgba(34, 211, 238, 0.32)" },
            desert_02: { accent: "#fbbf24", glow: "rgba(251, 191, 36, 0.30)" },
            bio_03:    { accent: "#34d399", glow: "rgba(52, 211, 153, 0.30)" },
            volkan_04: { accent: "#fb923c", glow: "rgba(251, 146, 60, 0.32)" },
            cyber_05:  { accent: "#c084fc", glow: "rgba(192, 132, 252, 0.34)" }
          };
          const visualPlanet = (typeof getVisualPlanet === "function" ? getVisualPlanet() : null) || road.planet;
          const pal = planetPalette[visualPlanet && visualPlanet.id] || planetPalette.aqua_01;
          if (el.screenHome) {
            el.screenHome.style.setProperty("--home-planet-accent", pal.accent);
            el.screenHome.style.setProperty("--home-planet-glow", pal.glow);
          }
          const glowEl = el.app ? el.app.querySelector(".ambient-glow") : null;
          if (glowEl && appState.activeScreen === "home") {
            glowEl.style.setProperty("--accent-glow", pal.glow);
          }
          if (typeof BgSwirl !== "undefined") BgSwirl.sync();
        }

        const todayKey = getTodayKey();
        const dailyRec = save.daily[todayKey];
        const dailyDone = Boolean(dailyRec && dailyRec.won);
        const navModesDot = document.getElementById("navModesDot");
        if (navModesDot) navModesDot.hidden = dailyDone;
        el.homeDailyDate.textContent = `${getTodayDisplay()} · 7×7`;
        if (dailyDone) {
          el.dailyStatusBadge.textContent = `✓ ${formatTime(dailyRec.time)}`;
          el.dailyStatusBadge.classList.remove("pending");
        } else {
          const cdMs = getDailyCooldownRemainingMs();
          if (cdMs > 0) {
            el.dailyStatusBadge.textContent = `⏳ ${formatTime(Math.ceil(cdMs / 1000))}`;
            el.dailyStatusBadge.classList.remove("pending");
            startDailyCooldownTicker();
          } else {
            el.dailyStatusBadge.textContent = t("badgeNew");
            el.dailyStatusBadge.classList.add("pending");
          }
        }
      }

      /* =========================================================
         SETTINGS & STATS UI
         ========================================================= */
      function applySettingsToDOM() {
        const s = save.settings;
        el.app.setAttribute("data-theme", s.theme);
        el.toggleSound.classList.toggle("on", s.sound);
        el.toggleSound.setAttribute("aria-checked", String(s.sound));
        el.btnGameSound.classList.toggle("is-active", s.sound);
        el.gameSoundOn.style.display = s.sound ? "" : "none";
        el.gameSoundOff.style.display = s.sound ? "none" : "";
        el.sliderVolume.value = String(s.volume);
        el.volumePct.textContent = `${s.volume}%`;
        el.toggleHaptics.classList.toggle("on", s.haptics);
        el.toggleHaptics.setAttribute("aria-checked", String(s.haptics));
        el.toggleAutoClue.classList.toggle("on", s.autoClue);
        el.toggleAutoClue.setAttribute("aria-checked", String(s.autoClue));
        el.toggleTimer.classList.toggle("on", s.showTimer);
        el.toggleTimer.setAttribute("aria-checked", String(s.showTimer));
        el.toggleBgEffects.classList.toggle("on", s.bgEffects !== false);
        el.toggleBgEffects.setAttribute("aria-checked", String(s.bgEffects !== false));
        if (el.toggleColorBlind) {
          el.toggleColorBlind.classList.toggle("on", Boolean(s.colorBlind));
          el.toggleColorBlind.setAttribute("aria-checked", String(Boolean(s.colorBlind)));
        }
        el.app.setAttribute("data-cb", s.colorBlind ? "true" : "false");
        const fontKey = (s.fontSize === "sm" || s.fontSize === "lg") ? s.fontSize : "md";
        document.documentElement.setAttribute("data-font", fontKey);
        el.fontSizeBtns.forEach(btn => {
          btn.classList.toggle("active", btn.dataset.fontPick === fontKey);
        });
        if (el.bgSwirlCanvas) el.bgSwirlCanvas.hidden = s.bgEffects === false;
        BgSwirl.sync();
        if (el.rogueBar) el.rogueBar.classList.toggle("no-timer", !s.showTimer);

        el.themeSwatches.forEach(btn => {
          btn.classList.toggle("active", btn.dataset.themePick === s.theme);
        });

        if (game.puzzle && appState.activeScreen === "game") {
          updateClueStates();
          if (typeof updateBoardSizing === "function") requestAnimationFrame(() => updateBoardSizing());
        }
      }

      // Active expedition state used by Home + Planets sheet
      function getExpeditionRoadmap() {
        const savedRun = loadActiveRun();
        const isRogue = Boolean(savedRun && savedRun.kind === "roguelike" && savedRun.run);
        const idx = isRogue ? getPlanetIndex(savedRun.run.planetId) : 0;
        const floor = isRogue ? (savedRun.run.floor || 1) : 1;
        const cleared = isRogue ? Math.max(0, Math.min(PLANETS[idx].totalSectors, savedRun.status === "won" ? floor : floor - 1)) : 0;
        const skipAquaUsed = isRogue && Boolean(savedRun.run.skipAquaUsed);
        return { savedRun, isRogue, idx, planet: PLANETS[idx], cleared, skipAquaUsed };
      }

      function renderPlanetsSheet() {
        if (!el.planetsList) return;
        el.planetsList.innerHTML = "";
        const road = getExpeditionRoadmap();
        const lockSvg = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;

        PLANETS.forEach((planet, idx) => {
          let state = "locked";
          if (planet.locked) state = "soon";
          else if (idx === 0 && road.skipAquaUsed) state = "skipped";
          else if (idx < road.idx) state = "done";
          else if (idx === road.idx) state = "active";
          else if (idx === road.idx + 1) state = "next";

          const card = document.createElement("div");
          const visualState = state === "skipped" ? "done" : state;
          card.className = `planet-card is-${visualState}${(state === "next" || state === "locked" || state === "soon") ? " is-locked" : ""}`;
          card.style.setProperty("--planet-accent", planet.accent);

          const diff = planet.difficulty || { tier: "easy", labelKey: "diffEasy", goldMultiplier: 1.0 };
          const multStr = Number(diff.goldMultiplier || 1).toFixed(diff.goldMultiplier % 1 === 0 ? 1 : (diff.goldMultiplier * 10 % 1 === 0 ? 1 : 2));
          const gridRange = `${planet.baseCols}×${planet.baseRows}→${planet.maxCols}×${planet.maxRows}`;
          const showProgress = state === "done" || state === "skipped" || state === "active";
          const cleared = state === "done" || state === "skipped" ? planet.totalSectors : (state === "active" ? road.cleared : 0);
          const pct = Math.round((cleared / planet.totalSectors) * 100);

          let pill = "";
          if (state === "done") pill = `<span class="planet-status st-done">✓ ${t("planetRescued")}</span>`;
          else if (state === "skipped") pill = `<span class="planet-status st-done">✓ ${t("planetSkippedRescued")}</span>`;
          else if (state === "active") pill = `<span class="planet-status st-active">${t("planetActive")}</span>`;
          else if (state === "next") pill = `<span class="planet-lock-pill">${lockSvg} ${t("planetNext")}</span>`;
          else if (state === "soon") pill = `<span class="planet-lock-pill">${lockSvg} ${t("planetComingSoon")}</span>`;
          else pill = `<span class="planet-lock-pill">${lockSvg} ${t("planetLocked")}</span>`;

          card.innerHTML = `
            <div class="planet-card-top">
              <div class="planet-icon-box" style="background:${planet.iconBg}; color:${planet.accent};">${planet.icon}</div>
              <div class="planet-meta">
                <div class="planet-code-row">
                  <span class="planet-code" style="color:${planet.accent};">${getPlanetCode(planet)}</span>
                  <span class="planet-diff-badge diff-${diff.tier}">${t(diff.labelKey)}</span>
                  <span class="planet-gold-mult">×${multStr}G</span>
                  <span class="planet-grid-range">${gridRange}</span>
                </div>
                <span class="planet-name">${t(planet.nameKey)}</span>
                <span class="planet-theme-lbl">${t(planet.themeKey)}</span>
              </div>
              ${pill}
            </div>
            ${showProgress ? `
              <div>
                <div class="planet-progress-row">
                  <span>${t("sectorOfTotal", { n: String(cleared).padStart(2, "0"), t: planet.totalSectors })}</span>
                  <span style="color:var(--accent);">${pct}%</span>
                </div>
                <div class="planet-track">
                  <div class="planet-track-fill" style="width:${pct}%;"></div>
                </div>
              </div>
            ` : ""}
            ${state === "active" ? `<button type="button" class="planet-deploy-btn">${road.isRogue ? t("planetContinue") : t("planetDeploy")}</button>` : ""}
          `;

          if (state === "active") {
            card.querySelector(".planet-deploy-btn").addEventListener("click", () => {
              Sound.unlock();
              Sound.uiTap();
              el.planetsOverlay.classList.remove("visible");
              const activeSaved = loadActiveRun();
              if (activeSaved && activeSaved.kind === "roguelike") resumeSavedRun(activeSaved);
              else startRoguelikeRun();
            });
          }

          el.planetsList.appendChild(card);
        });
      }

      function renderUpgradesSheet() {
        el.upgradesGoldVal.textContent = String(save.bankGold || 0);
        const runGold = getUnbankedRunGold();
        el.upgradesRunGoldNote.style.display = runGold === null ? "none" : "";
        if (runGold !== null) el.upgradesRunGoldNote.textContent = t("runGoldTransferNote", { g: runGold });
        el.upgradesList.innerHTML = "";

        META_UPGRADES.forEach(upg => {
          const lv = (save.upgrades && save.upgrades[upg.id]) || 0;
          const isMax = lv >= upg.maxLevel;
          const cost = isMax ? 0 : getUpgradeCost(upg, lv, save.upgrades);
          const isLocked = Boolean(upg.requiresAquaCleared && lv === 0 && !hasCompletedAqua());
          const isToggle = Boolean(upg.toggle && isMax);
          const toggleEnabled = Boolean(save.upgrades.skipAquaEnabled);
          const canAfford = !isMax && !isLocked && (save.bankGold || 0) >= cost;

          const card = document.createElement("div");
          card.className = "upgrade-card";
          card.innerHTML = `
            <div class="upgrade-icon" style="background:${upg.bg}; color:${upg.color};">${upg.icon}</div>
            <div class="upgrade-info">
              <div class="upgrade-head">
                <span class="upgrade-title">${t(upg.titleKey)}</span>
                <span class="upgrade-lvl">${t("upgLevel", { cur: lv, max: upg.maxLevel })}</span>
              </div>
              <span class="upgrade-desc">${t(isLocked ? "upgSkipAquaLocked" : upg.descKey)}</span>
            </div>
            <button type="button" class="upgrade-buy-btn${isToggle ? (toggleEnabled ? " is-toggle-on" : " is-toggle-off") : isMax ? " is-max" : !canAfford ? " cant-afford" : ""}"${isToggle ? ` aria-pressed="${toggleEnabled}"` : ""}${isLocked ? ` disabled title="${t("upgSkipAquaLocked")}"` : ""}>
              ${isLocked ? t("upgLocked") : isToggle ? t(toggleEnabled ? "upgSkipAquaEnabled" : "upgSkipAquaDisabled") : isMax ? t("upgMaxed") : `💰 ${cost}`}
            </button>
          `;

          const buyBtn = card.querySelector(".upgrade-buy-btn");
          buyBtn.addEventListener("click", () => {
            if (isLocked) return;
            if (isToggle) {
              Sound.unlock();
              save.upgrades.skipAquaEnabled = !toggleEnabled;
              persistSave();
              Sound.uiTap();
              showToast(t(save.upgrades.skipAquaEnabled ? "upgSkipAquaOnToast" : "upgSkipAquaOffToast"));
              renderUpgradesSheet();
              renderHome();
              return;
            }
            if (isMax) return;
            Sound.unlock();
            if ((save.bankGold || 0) < cost) {
              buyBtn.classList.remove("shake-btn");
              void buyBtn.offsetWidth;
              buyBtn.classList.add("shake-btn");
              vibrate(30);
              return;
            }
            save.bankGold -= cost;
            save.upgrades[upg.id] = lv + 1;
            if (upg.id === "skipAqua") save.upgrades.skipAquaEnabled = true;
            persistSave();
            Sound.cardPick();
            vibrate(18);
            renderUpgradesSheet();
            renderHome();
            if (game.puzzle) updateHUD();
          });

          el.upgradesList.appendChild(card);
        });
      }

      function unlockAchievement(id) {
        if (!id || typeof ACHIEVEMENTS === "undefined") return;
        if (!save.achievements) save.achievements = {};
        if (save.achievements[id]) return;
        const ach = ACHIEVEMENTS.find(a => a.id === id);
        if (!ach) return;
        save.achievements[id] = Date.now();
        persistSave();
        const title = getLang() === "tr" ? ach.titleTr : ach.titleEn;
        setTimeout(() => {
          spawnAchievementBurst();
          showToast(t("achUnlockedToast", { name: title }), 2600);
        }, 120);
      }

      function spawnAchievementBurst() {
        if (!el.app) return;
        if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const layer = document.createElement("div");
        layer.className = "ach-unlock-burst";
        layer.setAttribute("aria-hidden", "true");
        const colors = ["#fde047", "#22d3ee", "#c084fc", "#34d399", "#fb7185", "#ffffff"];
        const count = 14;
        for (let i = 0; i < count; i++) {
          const star = document.createElement("span");
          const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
          const dist = 48 + Math.random() * 52;
          star.style.setProperty("--dx", `${Math.round(Math.cos(ang) * dist)}px`);
          star.style.setProperty("--dy", `${Math.round(Math.sin(ang) * dist - 6)}px`);
          star.style.setProperty("--rot", `${Math.round((Math.random() * 2 - 1) * 200)}deg`);
          star.style.setProperty("--dur", `${520 + Math.round(Math.random() * 240)}ms`);
          star.style.background = colors[i % colors.length];
          layer.appendChild(star);
        }
        el.app.appendChild(layer);
        setTimeout(() => { if (layer.parentNode) layer.remove(); }, 1000);
      }

      function getAchievementProgress(id) {
        const s = (save && save.stats) || {};
        const planetRecords = (save && save.planets) || {};
        const records = Object.values(planetRecords);
        const maxCleared = records.reduce((m, p) => Math.max(m, (p && p.clearedSectors) || 0), 0);
        const rescuedCount = records.filter(p => p && p.rescued).length;
        const codexCount = Array.isArray(save && save.discoveredRelics) ? save.discoveredRelics.length : 0;
        const comboBest = Math.max(s.bestCombo || 0, s.bestEndlessCombo || 0);
        let cur = 0, max = 1;
        switch (id) {
          case "first_sector": cur = maxCleared >= 1 ? 1 : 0; max = 1; break;
          case "floor_10": cur = maxCleared; max = 10; break;
          case "floor_20": cur = maxCleared; max = 20; break;
          case "combo_10": cur = comboBest; max = 10; break;
          case "combo_20": cur = comboBest; max = 20; break;
          case "combo_30": cur = comboBest; max = 30; break;
          case "planet_clear": cur = maxCleared; max = 30; break;
          case "all_planets": cur = rescuedCount; max = (typeof PLANETS !== "undefined" && PLANETS.length) ? PLANETS.length : 5; break;
          case "daily_3": cur = s.dailyWon || 0; max = 3; break;
          case "daily_7": cur = s.dailyWon || 0; max = 7; break;
          case "endless_5": cur = s.bestEndlessRecord || 0; max = 5; break;
          case "endless_10": cur = s.bestEndlessRecord || 0; max = 10; break;
          case "sweep_4": cur = s.bestSweep || 0; max = 4; break;
          case "sweep_7": cur = s.bestSweep || 0; max = 7; break;
          case "codex_15": cur = codexCount; max = 15; break;
          case "codex_30": cur = codexCount; max = 30; break;
          default: cur = 0; max = 1; break;
        }
        cur = Math.max(0, Math.min(max, Math.floor(cur)));
        return { cur, max };
      }

      function renderAchievementsSheet() {
        if (!el.achGrid || typeof ACHIEVEMENTS === "undefined") return;
        if (!save.achievements) save.achievements = {};
        // Backfill legacy saves: unlock any achievement whose tracked progress is already full.
        let syncedUnlocked = false;
        ACHIEVEMENTS.forEach(ach => {
          if (save.achievements[ach.id]) return;
          const prog = getAchievementProgress(ach.id);
          if (prog.max > 0 && prog.cur >= prog.max) {
            save.achievements[ach.id] = Date.now();
            syncedUnlocked = true;
          }
        });
        if (syncedUnlocked) persistSave();
        const unlockedCount = ACHIEVEMENTS.filter(a => Boolean(save.achievements[a.id])).length;
        if (el.achProgressSub) {
          el.achProgressSub.textContent = t("achProgress", { cur: unlockedCount, max: ACHIEVEMENTS.length });
        }
        el.achGrid.innerHTML = "";
        ACHIEVEMENTS.forEach(ach => {
          const unlocked = Boolean(save.achievements[ach.id]);
          const card = document.createElement("div");
          card.className = "ach-card " + (unlocked ? "is-unlocked" : "is-locked");
          card.style.setProperty("--ach-color", ach.color);
          const title = getLang() === "tr" ? ach.titleTr : ach.titleEn;
          const desc = getLang() === "tr" ? ach.descTr : ach.descEn;
          let progressHtml = "";
          if (!unlocked) {
            const prog = getAchievementProgress(ach.id);
            const pct = Math.max(0, Math.min(100, Math.round((prog.cur / Math.max(1, prog.max)) * 100)));
            progressHtml = `
              <div class="ach-progress" aria-hidden="true">
                <span class="ach-progress-track"><span class="ach-progress-fill" style="width:${pct}%"></span></span>
                <span class="ach-progress-text">${prog.cur}/${prog.max}</span>
              </div>
            `;
          }
          card.innerHTML = `
            <div class="ach-card-top">
              <div class="ach-icon" style="background:${ach.bg}; color:${ach.color};">${ach.icon}</div>
              <span class="ach-title">${title}</span>
            </div>
            <span class="ach-desc">${desc}</span>
            ${progressHtml}
          `;
          el.achGrid.appendChild(card);
        });
      }

      function renderInventorySheet() {
        if (!el.invList || !el.invSummaryRow) return;
        const r = game.run || {};
        const planet = getActivePlanet();
        el.invSummaryRow.innerHTML = `
          <div class="inv-stat"><span class="inv-stat-val">${getPlanetCode(planet)}</span><span class="inv-stat-lbl">${t("invStatPlanet")}</span></div>
          <div class="inv-stat"><span class="inv-stat-val">${r.floor || 1}</span><span class="inv-stat-lbl">${t("invStatSector")}</span></div>
          <div class="inv-stat"><span class="inv-stat-val">×${r.runMaxCombo || game.combo || 0}</span><span class="inv-stat-lbl">${t("invStatCombo")}</span></div>
          <div class="inv-stat"><span class="inv-stat-val">${r.runHintsUsed || 0}</span><span class="inv-stat-lbl">${t("invStatHints")}</span></div>
          <div class="inv-stat"><span class="inv-stat-val">${r.runDamageTaken || 0}</span><span class="inv-stat-lbl">${t("invStatDamage")}</span></div>
        `;
        const items = getActiveRelicEntries();
        el.invList.innerHTML = "";
        if (!items.length) {
          el.invList.innerHTML = `<p class="inv-empty">${t("invEmpty")}</p>`;
          return;
        }
        items.forEach(item => {
          const copy = getCardCopy(item.card);
          const rarity = item.card.rarity || "common";
          const stackTxt = item.badgeText ? item.badgeText : (item.stack > 1 ? `×${item.stack}` : "");
          const row = document.createElement("div");
          row.className = `inv-item rarity-${rarity}`;
          row.innerHTML = `
            <div class="reward-card-icon" style="background:${item.card.bg}; color:${item.card.color}; width:36px; height:36px;">${item.card.icon}</div>
            <div class="reward-card-body">
              <div class="reward-card-head">
                <span class="reward-card-title">${copy.title}</span>
                <span class="reward-rarity-tag">${getRarityLabel(rarity)}${stackTxt ? ` · ${stackTxt}` : ""}</span>
              </div>
              <span class="reward-card-desc">${copy.desc}</span>
            </div>
          `;
          el.invList.appendChild(row);
        });
      }

      let dailyCooldownTimerId = null;

      function syncDailyCooldownUI() {
        const remMs = getDailyCooldownRemainingMs();
        const todayKey = getTodayKey();
        const dailyDone = Boolean(save.daily && save.daily[todayKey] && save.daily[todayKey].won);
        if (remMs > 0) {
          const remText = formatTime(Math.ceil(remMs / 1000));
          if (el.dailyStatusBadge && !dailyDone) {
            el.dailyStatusBadge.textContent = `⏳ ${remText}`;
            el.dailyStatusBadge.classList.remove("pending");
          }
          if (el.btnDailyCalPlay) {
            el.btnDailyCalPlay.disabled = true;
            el.btnDailyCalPlay.textContent = t("dailyCooldownBtn", { time: remText });
          }
          if (game.kind === "daily" && game.status === "lost") {
            if (el.endDesc) el.endDesc.textContent = t("dailyFailDesc", { time: remText });
            if (el.btnEndPrimary) {
              el.btnEndPrimary.disabled = true;
              el.btnEndPrimary.textContent = t("dailyCooldownBtn", { time: remText });
            }
            if (el.btnBannerAction) {
              el.btnBannerAction.disabled = true;
              el.btnBannerAction.textContent = t("dailyCooldownBtn", { time: remText });
            }
          }
        } else {
          if (dailyCooldownTimerId !== null) {
            clearInterval(dailyCooldownTimerId);
            dailyCooldownTimerId = null;
          }
          if (el.dailyStatusBadge && !dailyDone) {
            el.dailyStatusBadge.textContent = t("badgeNew");
            el.dailyStatusBadge.classList.add("pending");
          }
          if (el.btnDailyCalPlay) {
            el.btnDailyCalPlay.disabled = false;
            el.btnDailyCalPlay.textContent = t("dailyCalPlayBtn");
          }
          if (game.kind === "daily" && game.status === "lost") {
            if (el.btnEndPrimary) {
              el.btnEndPrimary.disabled = false;
              el.btnEndPrimary.textContent = t("dailyRetryBtn");
            }
            if (el.btnBannerAction) {
              el.btnBannerAction.disabled = false;
              el.btnBannerAction.textContent = t("dailyRetryBtn");
            }
          }
        }
      }

      function startDailyCooldownTicker() {
        if (dailyCooldownTimerId !== null || getDailyCooldownRemainingMs() <= 0) return;
        dailyCooldownTimerId = setInterval(syncDailyCooldownUI, 1000);
      }

      function renderDailyCalendarSheet() {
        if (!el.dailyCalGrid || !el.dailyCalSummary) return;
        if (el.btnDailyCalPlay) {
          const cdMs = getDailyCooldownRemainingMs();
          if (cdMs > 0) {
            el.btnDailyCalPlay.disabled = true;
            el.btnDailyCalPlay.textContent = t("dailyCooldownBtn", { time: formatTime(Math.ceil(cdMs / 1000)) });
            startDailyCooldownTicker();
          } else {
            el.btnDailyCalPlay.disabled = false;
            el.btnDailyCalPlay.textContent = t("dailyCalPlayBtn");
          }
        }
        const daily = save.daily || {};
        const wonKeys = Object.keys(daily).filter(k => daily[k] && daily[k].won);
        let bestTime = null;
        wonKeys.forEach(k => {
          const tm = Number(daily[k].time);
          if (Number.isFinite(tm) && tm >= 0 && (bestTime === null || tm < bestTime)) bestTime = tm;
        });
        el.dailyCalSummary.innerHTML = `
          <div class="inv-stat"><span class="inv-stat-val">${save.stats.streak || 0}</span><span class="inv-stat-lbl">${t("dailyCalStreak")}</span></div>
          <div class="inv-stat"><span class="inv-stat-val">${save.stats.dailyWon || wonKeys.length}</span><span class="inv-stat-lbl">${t("dailyCalWins")}</span></div>
          <div class="inv-stat"><span class="inv-stat-val">${bestTime === null ? "—" : formatTime(bestTime)}</span><span class="inv-stat-lbl">${t("dailyCalBest")}</span></div>
        `;
        el.dailyCalGrid.innerHTML = "";
        const today = new Date();
        const todayKey = getTodayKey();
        for (let i = 13; i >= 0; i--) {
          const d = new Date(today);
          d.setDate(today.getDate() - i);
          const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
          const rec = daily[key];
          const isWon = Boolean(rec && rec.won);
          const cell = document.createElement("div");
          cell.className = "daily-day-cell" + (isWon ? " is-won" : "") + (key === todayKey ? " is-today" : "");
          const stars = isWon ? "★".repeat(Math.max(1, Math.min(3, rec.stars || 1))) : "";
          cell.innerHTML = `
            <span class="daily-day-num">${d.getDate()}</span>
            <span class="daily-day-stars">${stars}</span>
            <span class="daily-day-time">${isWon ? formatTime(rec.time || 0) : "·"}</span>
          `;
          el.dailyCalGrid.appendChild(cell);
        }
      }

      let planetTransitionTimer = null;
      let planetTransitionCb = null;

      function closePlanetTransition() {
        if (planetTransitionTimer) { clearTimeout(planetTransitionTimer); planetTransitionTimer = null; }
        if (el.planetTransitionOverlay) el.planetTransitionOverlay.classList.remove("visible");
        const cb = planetTransitionCb;
        planetTransitionCb = null;
        if (typeof cb === "function") cb();
      }

      function showPlanetTransitionCard(fromPlanet, toPlanet, onContinue) {
        if (!el.planetTransitionOverlay || !el.ptTitleText || !el.ptStatsGrid) {
          if (typeof onContinue === "function") onContinue();
          return;
        }
        planetTransitionCb = onContinue;
        el.ptTitleText.textContent = t("ptTitle", { from: getPlanetCode(fromPlanet), to: getPlanetCode(toPlanet) });
        const r = game.run || {};
        el.ptStatsGrid.innerHTML = `
          <div class="inv-stat"><span class="inv-stat-val">${formatTime(game.seconds || 0)}</span><span class="inv-stat-lbl">${t("ptTime")}</span></div>
          <div class="inv-stat"><span class="inv-stat-val">×${r.runMaxCombo || game.combo || 0}</span><span class="inv-stat-lbl">${t("ptCombo")}</span></div>
          <div class="inv-stat"><span class="inv-stat-val">${r.runRelicCount || 0}</span><span class="inv-stat-lbl">${t("ptRelics")}</span></div>
          <div class="inv-stat"><span class="inv-stat-val">${r.runDamageTaken || 0}</span><span class="inv-stat-lbl">${t("ptDamage")}</span></div>
        `;
        el.planetTransitionOverlay.classList.add("visible");
        if (planetTransitionTimer) clearTimeout(planetTransitionTimer);
        planetTransitionTimer = setTimeout(closePlanetTransition, 3600);
      }

      function recordDiscoveredRelic(id) {
        if (!id) return;
        if (!Array.isArray(save.discoveredRelics)) save.discoveredRelics = [];
        if (!save.discoveredRelics.includes(id)) {
          save.discoveredRelics.push(id);
          persistSave();
          if (save.discoveredRelics.length >= 15) unlockAchievement("codex_15");
          if (save.discoveredRelics.length >= 30) unlockAchievement("codex_30");
        }
      }

      let activeCodexFilter = "all";

      function showRelicDetailModal(item) {
        if (!item || !item.card || !el.relicDetailOverlay || !el.relicDetailCard) return;
        const card = item.card;
        const rarity = card.rarity || "common";
        const copy = getCardCopy(card);
        el.relicDetailCard.className = `modal help-modal terminal-panel relic-detail-modal rarity-${rarity}`;
        if (el.relicDetailRarity) el.relicDetailRarity.textContent = getRarityLabel(rarity);
        if (el.relicDetailTitle) el.relicDetailTitle.textContent = copy.title;
        if (el.relicDetailIcon) {
          el.relicDetailIcon.style.background = card.bg || "rgba(56, 189, 248, 0.16)";
          el.relicDetailIcon.style.color = card.color || "#38bdf8";
          el.relicDetailIcon.innerHTML = card.icon || "";
        }
        const stackTxt = item.badgeText ? item.badgeText : (item.stack > 1 ? `×${item.stack}` : "");
        if (el.relicDetailStack) {
          el.relicDetailStack.hidden = !stackTxt;
          el.relicDetailStack.textContent = stackTxt;
        }
        if (el.relicDetailDesc) el.relicDetailDesc.textContent = copy.desc;
        el.relicDetailOverlay.classList.add("visible");
      }

      function closeRelicDetailModal() {
        if (el.relicDetailOverlay) el.relicDetailOverlay.classList.remove("visible");
      }

      function renderCodexSheet() {
        if (!el.codexGrid || typeof ROGUELIKE_CARDS === "undefined") return;
        const found = new Set(Array.isArray(save.discoveredRelics) ? save.discoveredRelics : []);
        if (el.codexProgressSub) {
          el.codexProgressSub.textContent = t("codexProgress", { cur: found.size, max: ROGUELIKE_CARDS.length });
        }
        if (el.codexFilters) {
          const filters = [
            { id: "all", label: t("codexFilterAll") },
            { id: "common", label: getRarityLabel("common") },
            { id: "rare", label: getRarityLabel("rare") },
            { id: "epic", label: getRarityLabel("epic") },
            { id: "legendary", label: getRarityLabel("legendary") },
            { id: "mythic", label: getRarityLabel("mythic") }
          ];
          el.codexFilters.innerHTML = "";
          filters.forEach(f => {
            const chip = document.createElement("button");
            chip.type = "button";
            chip.className = "codex-filter-chip" + (activeCodexFilter === f.id ? " active" : "");
            chip.textContent = f.label;
            chip.addEventListener("click", () => {
              Sound.uiTap();
              activeCodexFilter = f.id;
              renderCodexSheet();
            });
            el.codexFilters.appendChild(chip);
          });
        }
        el.codexGrid.innerHTML = "";
        ROGUELIKE_CARDS.forEach(card => {
          const rarity = card.rarity || "common";
          if (activeCodexFilter !== "all" && rarity !== activeCodexFilter) return;
          const isFound = found.has(card.id);
          const copy = getCardCopy(card);
          const item = document.createElement("div");
          item.className = "ach-card " + (isFound ? "is-unlocked" : "is-locked codex-locked");
          item.style.setProperty("--ach-color", card.color || "#38bdf8");
          item.innerHTML = `
            <div class="ach-card-top">
              <div class="ach-icon" style="background:${card.bg}; color:${card.color};">${card.icon}</div>
              <span class="ach-title">${isFound ? copy.title : "???"}</span>
            </div>
            <span class="ach-desc">${isFound ? `${getRarityLabel(rarity)} · ${copy.desc}` : t("codexLocked")}</span>
          `;
          el.codexGrid.appendChild(item);
        });
      }

      function getDailyModifier() {
        const h = hashString(`daily_mod_${getTodayKey()}`) % 3;
        if (h === 0) return { id: "hint", text: t("dailyModHint") };
        if (h === 1) return { id: "combo", text: t("dailyModCombo") };
        return { id: "sharp", text: t("dailyModSharp") };
      }

      function showSectorEventModal() {
        if (!el.eventOverlay) return;
        if (el.btnEventGold) el.btnEventGold.textContent = t("eventGoldBtn", { g: 5 });
        el.eventOverlay.classList.add("visible");
      }

      function renderStatsSheet() {
        flushPlayTime(false);
        const st = save.stats;
        const rate = st.played > 0 ? Math.round((st.won / st.played) * 100) : 0;
        el.stWon.textContent = String(st.won);
        el.stRate.textContent = `${rate}%`;
        el.stBestStreak.textContent = String(st.bestStreak);
        el.stPerfect.textContent = String(st.perfect);
        if (el.stTotalTime) {
          el.stTotalTime.textContent = formatTotalTime(st.totalPlaySeconds || 0);
        }
        for (const [size, node] of Object.entries(el.bestTimeEls)) {
          node.textContent = formatTime(st.bestTimes[size]);
        }
        el.stDailyWon.textContent = String(st.dailyWon);
        if (el.stBestSweep) {
          const sw = st.bestSweep || 0;
          el.stBestSweep.textContent = sw > 0 ? `×${sw}` : "—";
        }
      }

      /* =========================================================
         PLANET ENVIRONMENT 2D CANVAS (Theme-specific, capped ambient effects)
         ========================================================= */
      const BgSwirl = (() => {
        const canvas = el.bgSwirlCanvas;
        const ctx = canvas ? canvas.getContext("2d") : null;
        let vw = 390, vh = 844;
        let rafId = null;
        let activeDepth = "surface";
        let lightMode = false;
        let frameTick = 0;
        let seededEffect = "";
        let bgGradient = null;
        let bgGradientKey = "";

        // Lightweight particle pools (reused every frame, zero per-frame allocations)
        const streaks = [];   // primary layer: rain / embers / sand / matrix glyphs
        const motes = [];     // secondary layer: bubbles / spores / sparks / digital motes
        const terminalLogs = [];
        const STREAK_COUNT = 42;
        const MOTE_COUNT = 30;
        const MATRIX_GLYPHS = "01ABCDEF";
        const TERMINAL_MESSAGES = [
          "0x7F3A >> BYPASS_OK",
          "DECRYPT_SECTOR_05",
          "PING 10.0.5.1 [OK]",
          "[SYS] SCANNING...",
          "MEM 0x4AF0: 01 00 FF 7E",
          "AUTH_TOKEN // ACCEPTED",
          "HEX_DUMP 7F 3A 00 C1",
          "FIREWALL: BREACHED",
          ">> INJECTING PAYLOAD",
          "SECTOR_05 // ROOT_ACCESS",
          "01 10 01 01 00 11 01",
          "[NET] ROUTE_REMAP: OK",
          "0xB44D >> CORE_LINK",
          "DECRYPTION 98.4%"
        ];

        function rnd(a, b) { return a + Math.random() * (b - a); }

        function isMobileCanvas() {
          return window.innerWidth < 768 || (window.navigator && window.navigator.maxTouchPoints > 0);
        }

        function seedParticles(effect) {
          seededEffect = effect;
          streaks.length = 0;
          motes.length = 0;
          terminalLogs.length = 0;
          const mobile = isMobileCanvas();
          const particleScale = mobile ? 0.68 : 1;
          const streakCount = effect === "cyber_scan"
            ? (mobile ? 18 : 32)
            : Math.max(1, Math.floor(STREAK_COUNT * particleScale));
          const moteCount = effect === "cyber_scan"
            ? (mobile ? 9 : 16)
            : Math.max(1, Math.floor(MOTE_COUNT * particleScale));
          for (let i = 0; i < streakCount; i++) {
            const p = { x: rnd(0, vw), y: rnd(0, vh), len: 0, s: 1, vx: 0, vy: 0, phase: rnd(0, 6.28), glyphs: "" };
            if (effect === "spores") {
              p.s = rnd(1.4, 3.2); p.vx = rnd(-0.22, 0.22); p.vy = -rnd(0.35, 0.95);
            } else if (effect === "embers") {
              p.s = rnd(1.2, 2.8); p.vx = rnd(-0.2, 0.2); p.vy = -rnd(1.1, 2.7);
            } else if (effect === "sandstorm") {
              p.len = rnd(34, 120); p.vx = rnd(1.5, 3.4); p.vy = rnd(-0.08, 0.08);
            } else if (effect === "cyber_scan") {
              p.len = Math.floor(rnd(8, 15)); p.vx = 0; p.vy = rnd(2.2, 5.2);
              p.dir = 1;
              p.cyan = Math.random() < 0.34;
              for (let j = 0; j < p.len; j++) p.glyphs += MATRIX_GLYPHS[Math.floor(Math.random() * MATRIX_GLYPHS.length)];
            } else {
              p.len = rnd(28, 76); p.vy = rnd(1.2, 2.8);
            }
            streaks.push(p);
          }
          for (let i = 0; i < moteCount; i++) {
            const m = { x: rnd(0, vw), y: rnd(0, vh), r: 1, s: 1, vx: 0, vy: 0, phase: rnd(0, 6.28), sway: rnd(0.18, 0.5), rot: rnd(0, 3.14), vr: rnd(-0.004, 0.004), glyph: "" };
            if (effect === "spores") {
              m.s = rnd(1.6, 3.4); m.vx = rnd(-0.18, 0.18); m.vy = -rnd(0.25, 0.72);
            } else if (effect === "embers") {
              m.s = rnd(1.4, 3.2); m.vx = rnd(-0.3, 0.3); m.vy = -rnd(1.5, 3.5);
            } else if (effect === "sandstorm") {
              m.s = rnd(1, 2.4); m.vx = rnd(2.2, 4.4);
            } else if (effect === "cyber_scan") {
              m.s = rnd(0.8, 1.5); m.vx = 0; m.vy = rnd(2.4, 5.5);
              m.dir = Math.random() < 0.5 ? -1 : 1;
              m.glyph = MATRIX_GLYPHS[Math.floor(Math.random() * MATRIX_GLYPHS.length)];
            } else {
              m.r = rnd(2.2, 5.6); m.vy = rnd(0.5, 1.25);
            }
            motes.push(m);
          }
          if (effect === "cyber_scan") {
            const logCount = mobile ? 9 : 18;
            for (let i = 0; i < logCount; i++) {
              const template = TERMINAL_MESSAGES[i % TERMINAL_MESSAGES.length];
              const address = `0x${Math.floor(rnd(0x1000, 0xffff)).toString(16).toUpperCase()}`;
              const text = template.includes("0x7F3A")
                ? template
                : template.replace(/0x[0-9A-F]{4}/, address);
              terminalLogs.push({
                x: rnd(8, Math.max(9, vw - 210)),
                y: rnd(0, vh),
                dir: 1,
                speed: rnd(1.8, 4.2),
                text,
                cyan: i % 4 === 1,
                phase: rnd(0, 6.28)
              });
            }
          }
        }

        function resize() {
          if (!canvas || !ctx) return;
          vw = Math.max(240, window.innerWidth || 390);
          vh = Math.max(400, window.innerHeight || 844);
          const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
          canvas.width = Math.round(vw * dpr);
          canvas.height = Math.round(vh * dpr);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          bgGradient = null;
          bgGradientKey = "";
          seedParticles(getVisualPlanet().bgEffect);
          drawStaticFrame();
        }

        function setFloor(floor) {
          activeDepth = getRegionForFloor(floor);
          if (!canAnimate()) drawStaticFrame();
        }

        function setLightMode(isLight) {
          lightMode = Boolean(isLight);
          if (!canAnimate()) drawStaticFrame();
        }

        // AQUA-01: thin slow waterfall / rain streaks + rising air bubbles
        function drawOcean(pal) {
          ctx.globalAlpha = 0.16;
          ctx.fillStyle = lightMode ? "#38bdf8" : "#67e8f9";
          for (let ray = 0; ray < 4; ray++) {
            const x = ((ray * 0.29 + frameTick * 0.006) % 1) * vw;
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x + 24, 0);
            ctx.lineTo(x + 132, vh * 0.42);
            ctx.lineTo(x + 82, vh * 0.42);
            ctx.closePath();
            ctx.fill();
          }
          ctx.strokeStyle = lightMode ? "rgba(2, 132, 199, 0.62)" : "rgba(56, 189, 248, 0.72)";
          ctx.lineWidth = 1.5;
          ctx.globalAlpha = 0.9;
          ctx.beginPath();
          for (let i = 0; i < streaks.length; i++) {
            const d = streaks[i];
            d.y += d.vy;
            if (d.y - d.len > vh) { d.y = -d.len - Math.random() * 40; d.x = Math.random() * vw; }
            ctx.moveTo(d.x, d.y);
            ctx.lineTo(d.x, d.y + d.len);
          }
          ctx.stroke();

          ctx.strokeStyle = lightMode ? "rgba(14, 116, 144, 0.68)" : "rgba(186, 230, 253, 0.78)";
          ctx.lineWidth = 1.4;
          for (let i = 0; i < motes.length; i++) {
            const b = motes[i];
            b.y -= b.vy;
            const bx = b.x + Math.sin(frameTick * 1.1 + b.phase) * 8 * b.sway;
            if (b.y + b.r < -10) { b.y = vh + b.r + Math.random() * 30; b.x = Math.random() * vw; }
            ctx.beginPath();
            ctx.arc(bx, b.y, b.r, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.globalAlpha = 0.58;
          ctx.strokeStyle = lightMode ? "rgba(2, 132, 199, 0.7)" : "rgba(34, 211, 238, 0.72)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          for (let wave = 0; wave < 3; wave++) {
            const baseY = vh - 28 - wave * 15 + Math.sin(frameTick * 1.3 + wave) * 5;
            ctx.moveTo(0, baseY);
            for (let x = 0; x <= vw; x += 24) {
              ctx.lineTo(x, baseY + Math.sin(x * 0.025 + frameTick * 1.7 + wave) * 4);
            }
          }
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        // BIO-03: slow-rising spores and sparse drifting motes
        function drawSpores(pal) {
          const sporeColor = lightMode ? "#047857" : "#34d399";
          ctx.fillStyle = sporeColor;
          const pulse = 0.5 + (Math.sin(frameTick * 1.7) + 1) * 0.18;
          for (let band = 0; band < 6; band++) {
            ctx.globalAlpha = pulse * (0.13 - band * 0.017);
            ctx.fillRect(0, vh - 12 - band * 12, vw, 12);
          }
          for (let i = 0; i < streaks.length; i++) {
            const spore = streaks[i];
            spore.x += spore.vx + Math.sin(frameTick * 0.6 + spore.phase) * 0.12;
            spore.y += spore.vy;
            if (spore.y < -4 || spore.x < -4 || spore.x > vw + 4) {
              spore.y = vh + 4;
              spore.x = rnd(0, vw);
            }
            const edgeFade = Math.max(0, Math.min((spore.y + 12) / 72, (vh - spore.y) / 72));
            const sporePulse = 0.62 + (Math.sin(frameTick * 1.4 + spore.phase) + 1) * 0.14;
            ctx.globalAlpha = Math.min(0.9, edgeFade * sporePulse);
            ctx.beginPath();
            ctx.arc(spore.x, spore.y, spore.s * 1.45, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = sporeColor;
          for (let i = 0; i < motes.length; i++) {
            const mote = motes[i];
            mote.x += mote.vx;
            mote.y += mote.vy;
            if (mote.y < -4 || mote.x < -4 || mote.x > vw + 4) {
              mote.y = vh + 4;
              mote.x = rnd(0, vw);
            }
            const edgeFade = Math.max(0, Math.min((mote.y + 12) / 72, (vh - mote.y) / 72));
            const motePulse = 0.66 + (Math.sin(frameTick * 1.6 + mote.phase) + 1) * 0.14;
            ctx.globalAlpha = Math.min(0.9, edgeFade * motePulse);
            ctx.beginPath();
            ctx.arc(mote.x, mote.y, mote.s * 1.65, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha *= 0.55;
            ctx.strokeStyle = sporeColor;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(mote.x, mote.y, mote.s * (2.1 + (Math.sin(frameTick + mote.phase) + 1) * 0.8), 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }

        // VOLKAN-04: heat-haze lines with embers and sparks rising from below
        function drawEmbers(pal) {
          const glowPulse = 0.55 + (Math.sin(frameTick * 0.34) + 1) * 0.15;
          ctx.fillStyle = lightMode ? "#c2410c" : "#f97316";
          for (let band = 0; band < 8; band++) {
            ctx.globalAlpha = glowPulse * (0.14 - band * 0.014);
            ctx.fillRect(0, vh - 10 - band * 10, vw, 10);
          }
          ctx.globalAlpha = 1;

          ctx.strokeStyle = lightMode ? "rgba(185, 28, 28, 0.5)" : "rgba(251, 146, 60, 0.72)";
          ctx.lineWidth = 1.2;
          ctx.globalAlpha = 0.7;
          ctx.beginPath();
          for (let h = 0; h < 7; h++) {
            const y0 = vh - ((frameTick * 32 + h * (vh / 7)) % vh);
            ctx.moveTo(0, y0);
            for (let x = 0; x <= vw + 16; x += 16) {
              ctx.lineTo(x, y0 + Math.sin(x * 0.018 + frameTick * 0.9 + h) * 5);
            }
          }
          ctx.stroke();
          ctx.globalAlpha = 1;

          ctx.fillStyle = lightMode ? "#c2410c" : "#fb6542";
          for (let i = 0; i < streaks.length; i++) {
            const e = streaks[i];
            e.x += e.vx + Math.sin(frameTick * 1.2 + e.phase) * 0.25;
            e.y += e.vy;
            if (e.y < -6) { e.y = vh + 6; e.x = rnd(0, vw); }
            ctx.globalAlpha = 0.88;
            ctx.fillRect(e.x, e.y, e.s, e.s);
          }
          ctx.fillStyle = lightMode ? "#b91c1c" : "#fdba74";
          for (let i = 0; i < motes.length; i++) {
            const sp = motes[i];
            sp.x += sp.vx;
            sp.y += sp.vy;
            if (sp.y < -6) { sp.y = vh + 6; sp.x = rnd(0, vw); }
            if (Math.sin(frameTick * 3 + sp.phase) > -0.3) {
              ctx.globalAlpha = 0.94;
              ctx.fillRect(sp.x, sp.y, sp.s, sp.s);
            }
          }
          ctx.globalAlpha = 1;
        }

        // DESERT-02: calm horizontal wind streaks + drifting sand grains
        function drawSand(pal) {
          ctx.globalAlpha = 0.12 + (Math.sin(frameTick * 0.25) + 1) * 0.035;
          ctx.fillStyle = lightMode ? "#d97706" : "#fbbf24";
          ctx.fillRect(0, vh * 0.78, vw, vh * 0.22);
          ctx.strokeStyle = lightMode ? "rgba(146, 64, 14, 0.52)" : "rgba(253, 230, 138, 0.7)";
          ctx.lineWidth = 1.35;
          ctx.globalAlpha = 0.9;
          ctx.beginPath();
          for (let i = 0; i < streaks.length; i++) {
            const w = streaks[i];
            w.x += w.vx;
            w.y += w.vy + Math.sin(frameTick * 0.8 + w.phase) * 0.05;
            if (w.x - w.len > vw) { w.x = -w.len - rnd(0, 60); w.y = rnd(0, vh); }
            ctx.moveTo(w.x, w.y);
            ctx.lineTo(w.x + w.len, w.y);
          }
          ctx.stroke();
          ctx.fillStyle = lightMode ? "#92400e" : "#fde68a";
          for (let i = 0; i < motes.length; i++) {
            const g = motes[i];
            g.x += g.vx;
            g.y += Math.sin(frameTick * 1.4 + g.phase) * 0.2;
            if (g.x > vw + 4) { g.x = -4; g.y = rnd(0, vh); }
            ctx.globalAlpha = 0.8;
            ctx.fillRect(g.x, g.y, g.s, g.s);
          }
          ctx.globalAlpha = 1;
        }

        function drawCyberScan(pal) {
          const scanY = ((frameTick * 180) % (vh + 36)) - 18;
          ctx.globalAlpha = 0.52;
          ctx.fillStyle = "rgba(192, 132, 252, 0.72)";
          ctx.fillRect(0, scanY, vw, 2);
          ctx.globalAlpha = 0.24;
          ctx.fillStyle = "rgba(103, 232, 249, 0.6)";
          ctx.fillRect(0, scanY + 3, vw, 1);

          ctx.globalAlpha = 0.48;
          ctx.strokeStyle = lightMode ? "rgba(107, 33, 168, 0.42)" : "rgba(192, 132, 252, 0.42)";
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          for (let x = 16; x < vw; x += 28) {
            ctx.moveTo(x, 0);
            ctx.lineTo(x, vh);
          }
          for (let y = 16; y < vh; y += 28) {
            ctx.moveTo(0, y);
            ctx.lineTo(vw, y);
          }
          ctx.stroke();

          ctx.globalAlpha = 0.34;
          ctx.fillStyle = "rgba(226, 232, 240, 0.42)";
          for (let y = 0; y < vh; y += 5) ctx.fillRect(0, y, vw, 1);

          ctx.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
          ctx.textBaseline = "top";
          for (let i = 0; i < streaks.length; i++) {
            const column = streaks[i];
            const step = 14;
            const streamHeight = column.len * 14;
            column.y += column.vy;
            if (column.y > vh + streamHeight) {
              column.y = -streamHeight;
              column.x = rnd(0, vw);
            }
            for (let j = 0; j < column.len; j++) {
              const glyphY = column.y + j * step;
              if (glyphY < -10 || glyphY > vh) continue;
              ctx.globalAlpha = (0.25 + (1 - j / column.len) * 0.52) * (0.84 + Math.sin(frameTick * 8 + column.phase + j) * 0.12);
              ctx.fillStyle = column.cyan
                ? (j === 0 ? "#a5f3fc" : "#67e8f9")
                : (j === 0 ? "#f5d0fe" : "#c084fc");
              ctx.fillText(column.glyphs[j], column.x, glyphY);
            }
          }
          for (let i = 0; i < motes.length; i++) {
            const digit = motes[i];
            digit.y += digit.vy;
            if (digit.y > vh + 4) {
              digit.y = -4;
              digit.x = rnd(0, vw);
            }
            ctx.globalAlpha = 0.74;
            ctx.fillStyle = i % 3 === 0 ? "#67e8f9" : "#e879f9";
            ctx.fillText(digit.glyph, digit.x, digit.y);
          }

          for (let i = 0; i < terminalLogs.length; i++) {
            const log = terminalLogs[i];
            log.y += log.speed;
            if (log.y > vh + 18) log.y = -20;
            ctx.globalAlpha = 0.72 + (Math.sin(frameTick * 7 + log.phase) + 1) * 0.1;
            ctx.fillStyle = log.cyan ? "#a5f3fc" : "#d8b4fe";
            ctx.fillText(log.text, log.x, log.y);
          }
          ctx.globalAlpha = 1;
        }

        function canAnimate() {
          return !document.hidden &&
            save.settings.bgEffects !== false &&
            (appState.activeScreen === "game" || appState.activeScreen === "home") &&
            !document.querySelector(".overlay.visible, .result-banner.visible");
        }

        function drawBackdrop(pal) {
          const nextGradientKey = `${vw}:${vh}:${pal.bgTop}:${pal.bgBot}`;
          if (nextGradientKey !== bgGradientKey) {
            bgGradient = ctx.createLinearGradient(0, 0, 0, vh);
            bgGradient.addColorStop(0, pal.bgTop);
            bgGradient.addColorStop(1, pal.bgBot);
            bgGradientKey = nextGradientKey;
          }
          ctx.fillStyle = bgGradient;
          ctx.fillRect(0, 0, vw, vh);
        }

        function drawStaticFrame() {
          if (!canvas || !ctx) return;
          const planet = getVisualPlanet();
          const bank = lightMode ? planet.paletteLight : planet.paletteDark;
          const pal = (bank && bank[activeDepth]) || planet.paletteDark.surface;
          drawBackdrop(pal);
        }

        function drawFrame() {
          if (!canAnimate()) {
            rafId = null;
            return;
          }
          frameTick += 0.016;
          const planet = getVisualPlanet();
          const effect = planet.bgEffect;
          if (effect !== seededEffect) seedParticles(effect);
          const bank = lightMode ? planet.paletteLight : planet.paletteDark;
          const pal = (bank && bank[activeDepth]) || planet.paletteDark.surface;
          drawBackdrop(pal);

          if (effect === "spores") drawSpores(pal);
          else if (effect === "embers") drawEmbers(pal);
          else if (effect === "sandstorm") drawSand(pal);
          else if (effect === "cyber_scan") drawCyberScan(pal);
          else drawOcean(pal);

          rafId = requestAnimationFrame(drawFrame);
        }

        function start() {
          if (!canvas || !ctx || !canAnimate()) return;
          if (!streaks.length) resize();
          if (rafId === null) rafId = requestAnimationFrame(drawFrame);
        }

        function pause() {
          if (rafId !== null) cancelAnimationFrame(rafId);
          rafId = null;
        }

        function sync() {
          if (canAnimate()) start();
          else pause();
        }

        return { resize, setFloor, setLightMode, start, pause, sync };
      })();

      if (typeof MutationObserver !== "undefined") {
        const bgOverlayObserver = new MutationObserver(() => BgSwirl.sync());
        document.querySelectorAll(".overlay, .result-banner").forEach(node => {
          bgOverlayObserver.observe(node, { attributes: true, attributeFilter: ["class"] });
        });
      }

      /* =========================================================
         GAME JUICE: PHYSICAL PARTICLE ENGINE, FLOATING TEXT & COMBO
         ========================================================= */
      const FX = (() => {
        const canvas = el.fxCanvas;
        const ctx = canvas.getContext("2d");
        let w = 0, h = 0;
        let active = false;
        const particles = [];
        const MAX_LIVE = 54;

        function getZoneSparkColors() {
          const sparkPlanet = getVisualPlanet();
          if (sparkPlanet.sparkColors) return sparkPlanet.sparkColors;
          const depthTier = getRegionForFloor((game.run && game.run.floor) ? game.run.floor : 1);
          if (depthTier === "surface") return ["#22d3ee", "#67e8f9", "#38bdf8", "#e0f2fe"];
          if (depthTier === "mid") return ["#0ea5e9", "#38bdf8", "#7dd3fc", "#bae6fd"];
          if (depthTier === "core") return ["#38bdf8", "#60a5fa", "#818cf8", "#e0f2fe"];
          return ["#34d399", "#2dd4bf", "#6ee7b7", "#fef08a"];
        }

        function resize() {
          const rect = el.app.getBoundingClientRect();
          w = Math.max(1, Math.floor(rect.width));
          h = Math.max(1, Math.floor(rect.height));
          const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function loop() {
          if (document.hidden || appState.activeScreen !== "game" || document.querySelector(".overlay.visible, .result-banner.visible")) {
            particles.length = 0;
            ctx.clearRect(0, 0, w, h);
            active = false;
            return;
          }
          if (particles.length === 0) {
            ctx.clearRect(0, 0, w, h);
            active = false;
            return;
          }
          ctx.clearRect(0, 0, w, h);
          for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vx *= p.drag;
            p.vy = p.vy * p.drag + p.gravity;
            p.rot += p.vRot;
            p.life -= p.decay;
            if (p.life <= 0) {
              particles.splice(i, 1);
              continue;
            }
            ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
            ctx.fillStyle = p.color;
            if (p.isConfetti) {
              ctx.save();
              ctx.translate(p.x, p.y);
              ctx.rotate(p.rot);
              ctx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
              ctx.restore();
            } else {
              ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
            }
          }
          ctx.globalAlpha = 1;
          requestAnimationFrame(loop);
        }

        function pushParticle(p) {
          if (particles.length >= MAX_LIVE) particles.shift();
          particles.push(p);
          if (!active) { active = true; requestAnimationFrame(loop); }
        }

        function burst(x, y, preset = "explosion") {
          const zoneColors = getZoneSparkColors();
          const palettes = {
            explosion: ["#f43f5e", "#fb7185", "#f97316", "#fbbf24", "#ffffff"],
            shield: ["#38bdf8", "#7dd3fc", "#60a5fa", "#e0f2fe"],
            dodge: ["#c084fc", "#a855f7", "#e9d5ff"],
            dig: zoneColors,
            card: ["#fde047", "#38bdf8", "#c084fc", "#34d399"]
          };
          const colors = palettes[preset] || palettes.explosion;
          const count = preset === "explosion" ? 18 : preset === "dig" ? 6 : preset === "shield" ? 12 : preset === "card" ? 14 : 9;
          const speedMax = preset === "explosion" ? 6.8 : preset === "shield" ? 5.4 : preset === "card" ? 5.6 : 3.6;

          for (let i = 0; i < count; i++) {
            const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.55;
            const spd = (0.38 + Math.random() * 0.62) * speedMax;
            pushParticle({
              x, y,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - (preset === "explosion" ? 1.8 : preset === "dig" ? 1.1 : 1.0),
              size: preset === "dig" ? 3 + Math.random() * 1.8 : 4 + Math.random() * 3,
              w: 0, h: 0, rot: 0, vRot: 0, isConfetti: false,
              color: colors[i % colors.length],
              life: 1,
              decay: preset === "dig" ? 0.042 + Math.random() * 0.015 : 0.028 + Math.random() * 0.018,
              drag: preset === "explosion" ? 0.94 : 0.93,
              gravity: preset === "explosion" ? 0.22 : preset === "dig" ? 0.13 : 0.16
            });
          }
        }

        function lineBurst(points) {
          if (!points || !points.length) return;
          const colors = [...getZoneSparkColors(), "#fde047", "#ffffff"];
          const total = 18;
          for (let i = 0; i < total; i++) {
            const pt = points[i % points.length];
            const ang = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.4;
            const spd = 2.0 + Math.random() * 3.6;
            const isConfetti = i % 2 === 0;
            pushParticle({
              x: pt.x + (Math.random() - 0.5) * 14,
              y: pt.y + (Math.random() - 0.5) * 14,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 1.2,
              size: 3.5 + Math.random() * 2,
              w: 6 + Math.random() * 3,
              h: 3 + Math.random() * 2,
              rot: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 0.32,
              isConfetti,
              color: colors[i % colors.length],
              life: 1,
              decay: 0.024 + Math.random() * 0.014,
              drag: 0.94,
              gravity: 0.14
            });
          }
        }

        return { resize, burst, lineBurst };
      })();

      function triggerImpactFlash() {
        if (!el.impactFlash) return;
        el.impactFlash.classList.remove("active");
        void el.impactFlash.offsetWidth;
        el.impactFlash.classList.add("active");
      }

      function getCellCenterInApp(r, c) {
        if (!cellEls[r] || !cellEls[r][c]) return null;
        const appRect = el.app.getBoundingClientRect();
        const cRect = cellEls[r][c].getBoundingClientRect();
        return {
          x: cRect.left - appRect.left + cRect.width / 2,
          y: cRect.top - appRect.top + cRect.height / 2
        };
      }

      function spawnFloatTextAt(x, y, text, variant = "gold", delayMs = 0) {
        // Cap simultaneous floating DOM nodes for mobile smoothness
        while (el.floatLayer.childElementCount >= 6) {
          el.floatLayer.firstElementChild.remove();
        }
        const node = document.createElement("div");
        node.className = `float-text ${variant}`;
        node.textContent = text;
        node.style.left = `${x}px`;
        node.style.top = `${y}px`;
        if (delayMs > 0) node.style.animationDelay = `${delayMs}ms`;
        el.floatLayer.appendChild(node);
        const cleanup = () => { if (node.parentNode) node.remove(); };
        node.addEventListener("animationend", cleanup, { once: true });
        setTimeout(cleanup, 1100 + delayMs);
      }

      function spawnFloatOnCell(r, c, text, variant = "gold", yOffset = 0, delayMs = 0) {
        const pos = getCellCenterInApp(r, c);
        if (!pos) return;
        spawnFloatTextAt(pos.x, pos.y + yOffset, text, variant, delayMs);
      }

      function bounceGoldCounter() {
        if (!el.goldPill) return;
        el.goldPill.classList.remove("coin-bounce", "pop-anim");
        void el.goldPill.offsetWidth;
        el.goldPill.classList.add("coin-bounce");
      }

      function spawnCoinFly(r, c, goldAmount = 5) {
        const start = getCellCenterInApp(r, c);
        if (!start || !el.goldPill) return;
        const appRect = el.app.getBoundingClientRect();
        const gRect = el.goldPill.getBoundingClientRect();
        const ex = gRect.left - appRect.left + gRect.width / 2;
        const ey = gRect.top - appRect.top + gRect.height / 2;

        const count = goldAmount >= 25 ? 3 : goldAmount >= 12 ? 2 : 1;
        const MAX_COINS = 6;

        for (let i = 0; i < count; i++) {
          const liveCoins = el.floatLayer.querySelectorAll(".fly-coin");
          if (liveCoins.length >= MAX_COINS) liveCoins[0].remove();

          const coin = document.createElement("div");
          coin.className = "fly-coin";
          const jitterX = (i - (count - 1) / 2) * 14;
          const jitterY = (i % 2 === 0 ? -4 : 5);
          const sx = start.x + jitterX;
          const sy = start.y + jitterY;
          // Arc control midpoint bowed sideways for fluid magnet curve
          const arcDir = (sx < ex ? -1 : 1) * (24 + i * 10);
          const mx = (sx + ex) * 0.5 + arcDir;
          const my = (sy + ey) * 0.5 - 22;

          coin.style.setProperty("--sx", `${sx.toFixed(1)}px`);
          coin.style.setProperty("--sy", `${sy.toFixed(1)}px`);
          coin.style.setProperty("--mx", `${mx.toFixed(1)}px`);
          coin.style.setProperty("--my", `${my.toFixed(1)}px`);
          coin.style.setProperty("--ex", `${ex.toFixed(1)}px`);
          coin.style.setProperty("--ey", `${ey.toFixed(1)}px`);
          const delayMs = i * 55;
          if (delayMs > 0) coin.style.animationDelay = `${delayMs}ms`;

          el.floatLayer.appendChild(coin);
          let done = false;
          const cleanup = () => {
            if (done) return;
            done = true;
            if (coin.parentNode) coin.remove();
            bounceGoldCounter();
          };
          coin.addEventListener("animationend", cleanup, { once: true });
          setTimeout(cleanup, 620 + delayMs);
        }
      }

      function spawnShockwave(r, c) {
        const pos = getCellCenterInApp(r, c);
        if (!pos) return;
        const ring = document.createElement("div");
        ring.className = "mine-shockwave";
        ring.style.setProperty("--x", `${pos.x.toFixed(1)}px`);
        ring.style.setProperty("--y", `${pos.y.toFixed(1)}px`);
        el.floatLayer.appendChild(ring);
        const cleanup = () => { if (ring.parentNode) ring.remove(); };
        ring.addEventListener("animationend", cleanup, { once: true });
        setTimeout(cleanup, 420);
      }

      function playFloorClearSweep(rows, cols) {
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const cell = cellEls[r] && cellEls[r][c];
            if (!cell) continue;
            const delay = (r + c) * 25;
            setTimeout(() => {
              cell.classList.remove("floor-clear-cell");
              void cell.offsetWidth;
              cell.classList.add("floor-clear-cell");
            }, delay);
          }
        }
      }

      function triggerScreenShake() {
        el.app.classList.remove("screen-shake");
        void el.app.offsetWidth;
        el.app.classList.add("screen-shake");
        el.boardFrame.classList.remove("shake");
        void el.boardFrame.offsetWidth;
        el.boardFrame.classList.add("shake");
      }

      function triggerBoardPunch() {
        if (!el.boardFrame) return;
        el.boardFrame.classList.remove("board-punch");
        void el.boardFrame.offsetWidth;
        el.boardFrame.classList.add("board-punch");
      }

      function updateComboUI(bump = true) {
        const c = game.combo || 0;
        if (el.hudComboVal) el.hudComboVal.textContent = `×${c}`;
        if (el.boardFrame) {
          el.boardFrame.classList.toggle("combo-edge-1", c >= 2 && c < 5);
          el.boardFrame.classList.toggle("combo-edge-2", c >= 5 && c < 10);
          el.boardFrame.classList.toggle("combo-edge-3", c >= 10);
        }
        if (el.hudComboPill) {
          el.hudComboPill.classList.toggle("combo-hot", c >= 2);
          if (bump && c >= 2) {
            el.hudComboPill.classList.remove("pop-anim");
            void el.hudComboPill.offsetWidth;
            el.hudComboPill.classList.add("pop-anim");
          }
        }
        const badge = el.comboBadge;
        if (c < 2) {
          badge.classList.remove("visible", "tier-mid", "tier-hot", "bump", "streak-pulse");
          return;
        }
        badge.textContent = t("comboBadge", { n: c });
        const scale = Math.min(1.24, 0.96 + (c - 2) * 0.035);
        badge.style.setProperty("--combo-scale", scale.toFixed(3));
        badge.classList.toggle("tier-mid", c >= 5 && c < 10);
        badge.classList.toggle("tier-hot", c >= 10);
        badge.classList.add("visible");
        if (bump) {
          badge.classList.remove("bump", "streak-pulse");
          void badge.offsetWidth;
          if (c >= 5 && c % 5 === 0) badge.classList.add("streak-pulse");
          else badge.classList.add("bump");
        }
      }

      function bumpCombo(r, c) {
        game.combo = (game.combo || 0) + 1;
        if (game.run && game.combo > (game.run.runMaxCombo || 0)) {
          game.run.runMaxCombo = game.combo;
        }
        if (game.kind === "endless_record" && game.combo > ((save.stats && save.stats.bestEndlessCombo) || 0)) {
          save.stats.bestEndlessCombo = game.combo;
        }
        if (!save.stats) save.stats = {};
        if (game.combo > (save.stats.bestCombo || 0)) {
          save.stats.bestCombo = game.combo;
          persistSave();
        }
        if (game.combo >= 10) unlockAchievement("combo_10");
        if (game.combo >= 20) unlockAchievement("combo_20");
        if (game.combo >= 30) unlockAchievement("combo_30");
        if (el.boardFrame) el.boardFrame.classList.toggle("combo-hot", game.combo >= 10);
        updateComboUI(true);
        if (game.combo >= 2 && (game.combo <= 5 || game.combo % 3 === 0 || game.combo % 5 === 0)) {
          const tier = game.combo >= 10 ? "combo-t3" : game.combo >= 5 ? "combo-t2" : "combo";
          spawnFloatOnCell(r, c, t("comboFloat", { n: game.combo }), tier, -18, 70);
        }
        if (game.combo >= 5 && game.combo % 5 === 0) {
          triggerBoardPunch();
        }
        // VOLKAN-04 modifier: extra tempo reward on high combo streaks (every 6 combo)
        const volkanBonus = getVolkanComboBonus(game.combo);
        if (volkanBonus > 0) {
          const vg = addGold(volkanBonus);
          if (vg > 0) {
            spawnFloatOnCell(r, c, `+${vg} G`, "gold", -34, 70);
            spawnCoinFly(r, c, vg);
          }
        }
        // Combo Bounty: once per floor, an 8-combo grants a small base Gold bonus
        if (game.combo >= 8 && game.run.comboBountyStacks > 0 && !game.run.floorComboBountyUsed) {
          game.run.floorComboBountyUsed = true;
          const bountyGold = addGold(3);
          if (bountyGold > 0) {
            spawnFloatOnCell(r, c, `+${bountyGold} G`, "gold", -34, 90);
            spawnCoinFly(r, c, bountyGold);
          }
        }
        // Overdrive (Kombo Makinesi): every 5-combo streak highlights at most 1 safe cell
        if (game.combo > 0 && game.combo % 5 === 0 && game.run.overdriveStacks > 0 && !game.run.floorOverdriveUsed) {
          const rows = game.rows;
          const cols = game.cols;
          const safeHidden = [];
          for (let rr = 0; rr < rows; rr++) {
            for (let cc = 0; cc < cols; cc++) {
              const id = rr * cols + cc;
              if (!game.puzzle.grid[rr][cc] && game.cells[rr][cc] === "hidden" &&
                  !game.run.floorAssistCells.includes(id)) {
                safeHidden.push([rr, cc]);
              }
            }
          }
          let hinted = 0;
          if (safeHidden.length > 0) {
            const [or, oc] = safeHidden[Math.floor(Math.random() * safeHidden.length)];
            if (highlightHiddenSafeCell(or, oc)) hinted = 1;
          }
          if (hinted > 0) {
            game.run.floorOverdriveUsed = true;
            showToast(t("toastOverdrive", { n: hinted }));
          }
        }
      }

      function resetCombo() {
        game.combo = 0;
        if (el.boardFrame) el.boardFrame.classList.remove("combo-hot", "combo-edge-1", "combo-edge-2", "combo-edge-3");
        updateComboUI(false);
      }

      function triggerPulseScannerCheck() {
        if (!game.run || !game.run.pulseScanner) return;
        if ((game.run.floorSafeOpenedForPulse || 0) < 10) return;
        game.run.floorSafeOpenedForPulse -= 10;
        const safeHidden = [];
        for (let rr = 0; rr < game.rows; rr++) {
          for (let cc = 0; cc < game.cols; cc++) {
            const id = rr * game.cols + cc;
            if (!game.puzzle.grid[rr][cc] && game.cells[rr][cc] === "hidden" &&
                !game.run.floorAssistCells.includes(id)) {
              safeHidden.push([rr, cc]);
            }
          }
        }
        if (safeHidden.length > 0) {
          const [pr, pc] = safeHidden[Math.floor(Math.random() * safeHidden.length)];
          if (highlightHiddenSafeCell(pr, pc)) {
            showToast(t("toastPulseScanner"));
          }
        }
      }

      function celebrateLineCompletion(isRow, index) {
        const rows = game.rows;
        const cols = game.cols;
        if (game.kind === "roguelike" && game.status === "playing" && game.run && game.run.momentumCoil) {
          game.combo = (game.combo || 0) + 2;
          updateComboUI(true);
          showToast(t("toastMomentumCoil"));
        }
        const header = isRow ? rowClueEls[index] : colClueEls[index];
        if (header) {
          header.classList.remove("clue-complete-flash");
          void header.offsetWidth;
          header.classList.add("clue-complete-flash");
        }
        Sound.lineComplete();
        triggerBoardPunch();
        const midRow = Math.floor(rows / 2);
        const midCol = Math.floor(cols / 2);
        spawnFloatOnCell(isRow ? index : midRow, isRow ? midCol : index, t("floatClear"), "clear", -6, 40);
        const linePts = [];
        const lineLength = isRow ? cols : rows;
        for (let i = 0; i < lineLength; i++) {
          const r = isRow ? index : i;
          const c = isRow ? i : index;
          const pos = getCellCenterInApp(r, c);
          if (pos) linePts.push(pos);
          const cell = cellEls[r] && cellEls[r][c];
          if (!cell) continue;
          setTimeout(() => {
            cell.classList.remove("line-sweep");
            void cell.offsetWidth;
            cell.classList.add("line-sweep");
          }, i * 30);
        }
        FX.lineBurst(linePts);
      }

      function updateClueStates(triggerJuice = false) {
        const rows = game.rows;
        const cols = game.cols;
        const auto = save.settings.autoClue;
        if (game.completedRows.length !== rows) game.completedRows = Array(rows).fill(false);
        if (game.completedCols.length !== cols) game.completedCols = Array(cols).fill(false);

        for (let r = 0; r < rows; r++) {
          const clue = game.puzzle.rowClues[r];
          const clueSum = clue[0] === 0 ? 0 : clue.reduce((a, b) => a + b, 0);
          let markedCount = 0;
          let allSafeOpened = true;
          for (let c = 0; c < cols; c++) {
            const st = game.cells[r][c];
            if (st === "flagged" || st === "exploded") markedCount++;
            if (!game.puzzle.grid[r][c] && st !== "open") allSafeOpened = false;
          }
          const flagRuns = computeRuns(game.cells[r].map((st) => st === "flagged" || st === "exploded"));
          const isOver = markedCount > clueSum;
          const isDone = flagRuns.length === clue.length && flagRuns.every((run, i) => run === clue[i]);

          // Line completion reward triggers ONLY when all safe cells in the row are opened
          if (allSafeOpened && !game.completedRows[r]) {
            game.completedRows[r] = true;
            if (triggerJuice) celebrateLineCompletion(true, r);
          } else if (!allSafeOpened) {
            game.completedRows[r] = false;
          }

          if (!auto) {
            rowClueEls[r].classList.remove("is-done", "is-over");
          } else {
            const wasDone = rowClueEls[r].classList.contains("is-done");
            const nowDone = isDone && !isOver;
            rowClueEls[r].classList.toggle("is-done", nowDone);
            rowClueEls[r].classList.toggle("is-over", isOver);
            if (triggerJuice && nowDone && !wasDone) {
              rowClueEls[r].classList.remove("clue-scan-sweep");
              void rowClueEls[r].offsetWidth;
              rowClueEls[r].classList.add("clue-scan-sweep");
            }
          }
        }

        for (let c = 0; c < cols; c++) {
          const clue = game.puzzle.colClues[c];
          const clueSum = clue[0] === 0 ? 0 : clue.reduce((a, b) => a + b, 0);
          let markedCount = 0;
          let allSafeOpened = true;
          const flagLine = [];
          for (let r = 0; r < rows; r++) {
            const st = game.cells[r][c];
            if (st === "flagged" || st === "exploded") markedCount++;
            if (!game.puzzle.grid[r][c] && st !== "open") allSafeOpened = false;
            flagLine.push(st === "flagged" || st === "exploded");
          }
          const flagRuns = computeRuns(flagLine);
          const isOver = markedCount > clueSum;
          const isDone = flagRuns.length === clue.length && flagRuns.every((run, i) => run === clue[i]);

          // Line completion reward triggers ONLY when all safe cells in the column are opened
          if (allSafeOpened && !game.completedCols[c]) {
            game.completedCols[c] = true;
            if (triggerJuice) celebrateLineCompletion(false, c);
          } else if (!allSafeOpened) {
            game.completedCols[c] = false;
          }

          if (!auto) {
            colClueEls[c].classList.remove("is-done", "is-over");
          } else {
            const wasDone = colClueEls[c].classList.contains("is-done");
            const nowDone = isDone && !isOver;
            colClueEls[c].classList.toggle("is-done", nowDone);
            colClueEls[c].classList.toggle("is-over", isOver);
            if (triggerJuice && nowDone && !wasDone) {
              colClueEls[c].classList.remove("clue-scan-sweep");
              void colClueEls[c].offsetWidth;
              colClueEls[c].classList.add("clue-scan-sweep");
            }
          }
        }
      }

      function renderCell(r, c) {
        const div = cellEls[r][c];
        const st = game.cells[r][c];
        const adjCount = game.puzzle.adj[r][c];

        div.className = "cell";
        div.innerHTML = "";

        if (st === "open") {
          div.classList.add("open");
          if (adjCount === 0) {
            div.classList.add("safe-zero");
            div.textContent = "0";
          } else {
            div.classList.add(`n${adjCount}`);
            div.textContent = String(adjCount);
          }
        } else if (st === "flagged") {
          div.classList.add("flagged");
          div.innerHTML = ICONS.flag;
        } else if (st === "exploded") {
          div.classList.add("exploded");
          div.innerHTML = ICONS.mine;
        }
      }

      function highlightCrosshair(r, c, on) {
        if (r >= 0 && r < game.rows && rowClueEls[r]) rowClueEls[r].classList.toggle("is-highlight", on);
        if (c >= 0 && c < game.cols && colClueEls[c]) colClueEls[c].classList.toggle("is-highlight", on);
        if (r >= 0 && r < game.rows && cellEls[r]) {
          for (let cc = 0; cc < game.cols; cc++) {
            if (cellEls[r][cc]) cellEls[r][cc].classList.toggle("crosshair-guide", on);
          }
        }
        if (c >= 0 && c < game.cols) {
          for (let rr = 0; rr < game.rows; rr++) {
            if (cellEls[rr] && cellEls[rr][c]) cellEls[rr][c].classList.toggle("crosshair-guide", on);
          }
        }
      }

      const drag = {
        active: false,
        pointerId: null,
        actionMode: "dig",
        flagIntent: null,
        lastCellKey: null,
        highlightR: -1,
        highlightC: -1,
        digCount: 0,
        lastDigR: -1,
        lastDigC: -1,
        gridMetrics: null,
        appRect: null,
        maxZoomScale: 1.06,
        needsSave: false,
        lastBurstTs: 0,
        lastVibrateTs: 0
      };

      function cacheDragGridMetrics() {
        try {
          const rows = game.rows || 0;
          const cols = game.cols || 0;
          if (!rows || !cols || !cellEls || !cellEls[0] || !cellEls[0][0]) {
            drag.gridMetrics = null;
            return;
          }
          const first = cellEls[0][0].getBoundingClientRect();
          const last = cellEls[rows - 1][cols - 1].getBoundingClientRect();
          const stepX = cols > 1 ? (last.left - first.left) / (cols - 1) : first.width;
          const stepY = rows > 1 ? (last.top - first.top) / (rows - 1) : first.height;
          drag.gridMetrics = {
            left: first.left,
            top: first.top,
            right: last.right,
            bottom: last.bottom,
            stepX: stepX || first.width || 1,
            stepY: stepY || first.height || 1,
            cellW: first.width,
            cellH: first.height,
            rows,
            cols
          };
          drag.appRect = el.app ? el.app.getBoundingClientRect() : null;
          if (el.boardFrame) {
            const bw = el.boardFrame.offsetWidth || 1;
            const bh = el.boardFrame.offsetHeight || 1;
            const host = (el.boardFrame.parentElement && el.boardFrame.parentElement.clientWidth > 0)
              ? el.boardFrame.parentElement
              : (el.app || document.documentElement);
            const pad = 16;
            const availW = Math.max(bw, (host.clientWidth || window.innerWidth) - pad);
            const availH = Math.max(bh, (host.clientHeight || window.innerHeight) - pad);
            drag.maxZoomScale = Math.min(1.06, Math.max(1, Math.min(availW / bw, availH / bh)));
          } else {
            drag.maxZoomScale = 1.06;
          }
        } catch {
          drag.gridMetrics = null;
        }
      }

      function clearDragHighlight() {
        if (drag.highlightR !== -1 || drag.highlightC !== -1) {
          highlightCrosshair(drag.highlightR, drag.highlightC, false);
          drag.highlightR = -1;
          drag.highlightC = -1;
        }
      }

      function setDragHighlight(r, c) {
        if (drag.highlightR === r && drag.highlightC === c) return;
        clearDragHighlight();
        drag.highlightR = r;
        drag.highlightC = c;
        highlightCrosshair(r, c, true);
      }

      function updateDragZoom(r, c, count) {
        if (!el.boardFrame || sectorTransitioning || count < 2) return;
        if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const targetMax = drag.maxZoomScale || 1.06;
        // Gentle step: 2 -> 1.01, 3 -> 1.02, 4 -> 1.03, 5 -> 1.04, 6 -> 1.05, 7+ -> max 1.06 (clamped by maxSafeScale)
        const scale = Math.min(targetMax, 1 + (count - 1) * 0.01);
        if (scale <= 1.001) return;
        el.boardFrame.classList.remove("is-drag-zoom-settle");
        el.boardFrame.classList.add("is-drag-zoom");
        el.boardFrame.dataset.dragScale = scale.toFixed(3);
        el.boardFrame.style.transformOrigin = "center center";
        el.boardFrame.style.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(3)})`;
      }

      function resetDragZoom() {
        if (!el.boardFrame || !el.boardFrame.classList.contains("is-drag-zoom")) return;
        const fromScale = el.boardFrame.dataset.dragScale || "1.06";
        el.boardFrame.classList.remove("is-drag-zoom");
        el.boardFrame.style.setProperty("--settle-from", fromScale);
        el.boardFrame.style.transform = "";
        void el.boardFrame.offsetWidth;
        el.boardFrame.classList.add("is-drag-zoom-settle");
        setTimeout(() => {
          if (el.boardFrame && !el.boardFrame.classList.contains("is-drag-zoom")) {
            el.boardFrame.classList.remove("is-drag-zoom-settle");
            el.boardFrame.style.removeProperty("--settle-from");
            el.boardFrame.style.transformOrigin = "";
            delete el.boardFrame.dataset.dragScale;
          }
        }, 230);
      }

      function cancelDrag(awardSweep = false) {
        if (awardSweep && drag.active && drag.actionMode === "dig" && drag.digCount >= 2 && game.status === "playing" && game.kind !== "tutorial") {
          if (drag.digCount > ((save.stats && save.stats.bestSweep) || 0)) {
            save.stats.bestSweep = drag.digCount;
            persistSave();
          }
        }
        if (awardSweep && drag.active && drag.actionMode === "dig" && drag.digCount >= 4 && game.status === "playing") {
          if (game.kind !== "tutorial") {
            unlockAchievement("sweep_4");
            if (drag.digCount >= 7) unlockAchievement("sweep_7");
          }
          const base = drag.digCount >= 7 ? 2 : 1;
          const bonusG = game.kind === "roguelike" ? addGold(base) : 0;
          const label = bonusG > 0
            ? `SWEEP ×${drag.digCount} · +${bonusG}G`
            : `SWEEP ×${drag.digCount}`;
          if (drag.lastDigR >= 0 && drag.lastDigC >= 0) {
            spawnFloatOnCell(drag.lastDigR, drag.lastDigC, label, bonusG > 0 ? "gold" : "combo", -26, 80);
            if (bonusG > 0) spawnCoinFly(drag.lastDigR, drag.lastDigC, bonusG);
          }
          Sound.lineComplete();
          triggerBoardPunch();
        }
        const prevPointerId = drag.pointerId;
        if (prevPointerId !== null && el.boardGrid && el.boardGrid.releasePointerCapture) {
          try { el.boardGrid.releasePointerCapture(prevPointerId); } catch {}
        }
        const shouldSave = drag.needsSave;
        drag.active = false;
        drag.pointerId = null;
        drag.flagIntent = null;
        drag.lastCellKey = null;
        drag.digCount = 0;
        drag.lastDigR = -1;
        drag.lastDigC = -1;
        drag.gridMetrics = null;
        drag.appRect = null;
        drag.maxZoomScale = 1.06;
        drag.needsSave = false;
        if (shouldSave && game.status === "playing") saveActiveRun();
        if (el.boardFrame && el.boardFrame.style.pointerEvents === "none" && !sectorTransitioning) {
          el.boardFrame.style.pointerEvents = "";
        }
        resetDragZoom();
        clearDragHighlight();
      }

      function getCellCoordsFromPoint(clientX, clientY) {
        if (drag.active && drag.gridMetrics) {
          const m = drag.gridMetrics;
          if (clientX < m.left - 4 || clientX > m.right + 4 || clientY < m.top - 4 || clientY > m.bottom + 4) return null;
          const c = Math.floor((clientX - m.left) / m.stepX);
          const r = Math.floor((clientY - m.top) / m.stepY);
          if (r >= 0 && r < m.rows && c >= 0 && c < m.cols) return { r, c };
          return null;
        }
        const hit = document.elementFromPoint(clientX, clientY);
        if (!hit) return null;
        const cell = hit.closest ? hit.closest(".cell") : null;
        if (!cell || !el.boardGrid.contains(cell)) return null;
        const r = Number(cell.dataset.r);
        const c = Number(cell.dataset.c);
        if (Number.isNaN(r) || Number.isNaN(c)) return null;
        return { r, c };
      }

      function getRunSectorKey() {
        return `${game.run.planetId || game.kind}:${game.run.floor}`;
      }

      function attachPrismLensAction(header, isRow, index) {
        if (game.kind !== "roguelike" || !game.run.prismLens || game.run.prismUsedThisFloor) return;
        header.classList.add("prism-ready");
        header.setAttribute("role", "button");
        header.setAttribute("tabindex", "0");
        header.setAttribute("aria-label", t(isRow ? "prismRowAria" : "prismColAria", { n: index + 1 }));

        header.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          usePrismLensOnLine(isRow, index);
        });
        header.addEventListener("keydown", (event) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          event.stopPropagation();
          usePrismLensOnLine(isRow, index);
        });
      }

      function disablePrismLensActions() {
        for (const header of [...rowClueEls, ...colClueEls]) {
          if (!header) continue;
          header.classList.remove("prism-ready");
          header.setAttribute("aria-disabled", "true");
          header.tabIndex = -1;
        }
      }

      function usePrismLensOnLine(isRow, index) {
        if (game.status !== "playing" || !game.run.prismLens || game.run.prismUsedThisFloor) return;
        const lineLength = isRow ? game.cols : game.rows;
        const clues = isRow ? game.puzzle.rowClues[index] : game.puzzle.colClues[index];
        if (!Array.isArray(clues) || index < 0 || index >= (isRow ? game.rows : game.cols)) return;

        const hidden = [];
        let flaggedCount = 0;
        for (let i = 0; i < lineLength; i++) {
          const r = isRow ? index : i;
          const c = isRow ? i : index;
          if (game.cells[r][c] === "hidden") hidden.push([r, c]);
          else if (game.cells[r][c] === "flagged") flaggedCount++;
        }

        const remainingMines = clues.reduce((sum, clue) => sum + clue, 0) - flaggedCount;
        const isCertain = hidden.length > 0 &&
          hidden.length === remainingMines &&
          hidden.every(([r, c]) => game.puzzle.grid[r][c]);
        if (!isCertain) {
          showToast(t("toastPrismNoCertain"));
          return;
        }

        const assisted = new Set(game.run.floorAssistCells || []);
        const candidates = hidden.filter(([r, c]) => !assisted.has(r * game.cols + c));
        if (candidates.length === 0) {
          showToast(t("toastPrismNoRoom"));
          return;
        }

        let highlighted = 0;
        for (const [r, c] of candidates.slice(0, 2)) {
          if (!registerFloorAssistCell(r, c)) break;
          const cell = cellEls[r][c];
          cell.classList.remove("prism-highlight");
          void cell.offsetWidth;
          cell.classList.add("prism-highlight");
          cell.addEventListener("animationend", () => cell.classList.remove("prism-highlight"), { once: true });
          highlighted++;
        }
        if (highlighted === 0) {
          showToast(t("toastPrismNoRoom"));
          return;
        }

        game.run.prismUsedThisFloor = true;
        disablePrismLensActions();
        showToast(t("toastPrismScan", { n: highlighted }));
        updateHUD();
        saveActiveRun();
      }

      function highlightBestClueLine() {
        if (game.kind !== "roguelike" || !game.run.lineScout) return;
        const sectorKey = getRunSectorKey();
        if (game.run.lineScoutLastSector === sectorKey) return;

        let best = null;
        const considerLine = (isRow, index, lineLength) => {
          let hiddenCount = 0;
          for (let i = 0; i < lineLength; i++) {
            const r = isRow ? index : i;
            const c = isRow ? i : index;
            if (game.cells[r][c] === "hidden") hiddenCount++;
          }
          if (hiddenCount === 0) return;
          const score = hiddenCount;
          if (!best || score < best.score) best = { isRow, index, score };
        };

        for (let r = 0; r < game.rows; r++) considerLine(true, r, game.cols);
        for (let c = 0; c < game.cols; c++) considerLine(false, c, game.rows);
        if (!best) return;

        const header = best.isRow ? rowClueEls[best.index] : colClueEls[best.index];
        if (header) {
          header.classList.add("line-scout");
          game.run.lineScoutLastSector = sectorKey;
          saveActiveRun();
        }
      }

      function updatePlanetModifierBadge() {
        if (!el.planetModBar || !el.planetModPill) return;
        const show = (game.kind === "roguelike" || game.kind === "endless_record" || game.kind === "daily") && appState.activeScreen === "game";
        el.planetModBar.classList.toggle("visible", show);
        if (show) {
          el.planetModPill.classList.remove("is-miniboss");
          if (game.kind === "endless_record") {
            el.planetModPill.textContent = t("endlessRecTag", { f: game.run.endlessRecordFloor || 1 });
          } else if (game.kind === "daily") {
            el.planetModPill.textContent = getDailyModifier().text;
          } else {
            const pid = (game.run && game.run.planetId) || "aqua_01";
            el.planetModPill.textContent = getPlanetModifierText(pid);
          }
        }
      }

      const tutorialState = {
        active: false,
        step: 1,
        returnScreen: "home",
        savedGame: null
      };

      function clearTutorialSpots() {
        document.querySelectorAll(".tutorial-spot").forEach(n => n.classList.remove("tutorial-spot"));
      }

      const operatorState = {
        mode: null, // "tutorial" | "hint" | null
        onPrimary: null,
        onDismiss: null
      };

      function showOperatorBubble({ mode, tag, text, step = 0, total = 0, primaryLabel = null, onPrimary = null, dismissLabel = null, onDismiss = null }) {
        if (!el.tutorialDock) return;
        operatorState.mode = mode;
        operatorState.onPrimary = onPrimary;
        operatorState.onDismiss = onDismiss;
        el.tutorialDock.hidden = false;
        if (el.tutorialStepTag) el.tutorialStepTag.textContent = tag || "";
        if (el.tutorialDots) {
          el.tutorialDots.innerHTML = "";
          if (total > 0) {
            for (let i = 1; i <= total; i++) {
              const dot = document.createElement("span");
              dot.className = "tutorial-dot" + (i === step ? " active" : i < step ? " done" : "");
              el.tutorialDots.appendChild(dot);
            }
          }
        }
        if (el.tutorialText) el.tutorialText.textContent = text || "";
        if (el.btnTutorialNext) {
          el.btnTutorialNext.hidden = !primaryLabel;
          if (primaryLabel) el.btnTutorialNext.textContent = primaryLabel;
        }
        if (el.btnTutorialSkip) {
          el.btnTutorialSkip.hidden = !dismissLabel;
          if (dismissLabel) el.btnTutorialSkip.textContent = dismissLabel;
        }
      }

      function hideOperatorBubble(targetMode = null) {
        if (!el.tutorialDock) return;
        if (targetMode && operatorState.mode !== targetMode) return;
        operatorState.mode = null;
        operatorState.onPrimary = null;
        operatorState.onDismiss = null;
        el.tutorialDock.hidden = true;
      }

      function renderTutorialStep() {
        if (!el.tutorialDock) return;
        clearTutorialSpots();
        if (!tutorialState.active) {
          hideOperatorBubble("tutorial");
          return;
        }
        const step = tutorialState.step;
        const totalSteps = 9;
        const texts = [
          t("tutStep1"), t("tutStep2"), t("tutStep3"), t("tutStep4"),
          t("tutStep5"), t("tutStep6"), t("tutStep7"), t("tutStep8"), t("tutStep9")
        ];
        const showNext = (step === 3 || step === 5 || step === 7 || step === 8 || step === 9);
        showOperatorBubble({
          mode: "tutorial",
          tag: `${step}/${totalSteps}`,
          text: texts[step - 1] || "",
          step,
          total: totalSteps,
          primaryLabel: showNext ? (step === totalSteps ? t("tutDone") : t("tutNext")) : null,
          onPrimary: () => {
            if (tutorialState.step < totalSteps) {
              tutorialState.step++;
              renderTutorialStep();
            } else {
              exitTutorial(true);
            }
          },
          dismissLabel: t("tutSkip"),
          onDismiss: () => exitTutorial(false)
        });
        if (step === 1 && cellEls[0] && cellEls[0][0]) cellEls[0][0].classList.add("tutorial-spot");
        if (step === 2 && cellEls[1]) {
          for (let c = 0; c < 5; c++) {
            if (cellEls[1][c] && game.cells[1][c] === "hidden") cellEls[1][c].classList.add("tutorial-spot");
          }
        }
        if (step === 3 && cellEls[1] && cellEls[1][2]) cellEls[1][2].classList.add("tutorial-spot");
        if (step === 4 && cellEls[2] && cellEls[2][2]) cellEls[2][2].classList.add("tutorial-spot");
        if (step === 5 && rowClueEls[4]) rowClueEls[4].classList.add("tutorial-spot");
        if (step === 6) {
          if (rowClueEls[4]) rowClueEls[4].classList.add("tutorial-spot");
          if (cellEls[4] && cellEls[4][3]) cellEls[4][3].classList.add("tutorial-spot");
          if (cellEls[4] && cellEls[4][4]) cellEls[4][4].classList.add("tutorial-spot");
        }
        if (step === 7) {
          if (el.btnHint) el.btnHint.classList.add("tutorial-spot");
          if (el.shieldPill) el.shieldPill.classList.add("tutorial-spot");
        }
        if (step === 8) {
          if (el.goldPill) el.goldPill.classList.add("tutorial-spot");
          if (el.btnCheckpoint) el.btnCheckpoint.classList.add("tutorial-spot");
        }
      }

      function exitTutorial(completed = false) {
        markTutorialSeen();
        if (!tutorialState.active) {
          clearTutorialSpots();
          hideOperatorBubble();
          return;
        }
        tutorialState.active = false;
        clearTutorialSpots();
        hideOperatorBubble();
        if (tutorialState.savedGame) {
          const s = tutorialState.savedGame;
          tutorialState.savedGame = null;
          Object.assign(game, s);
          if (tutorialState.returnScreen === "game") {
            const wasPaused = game.status === "paused";
            navigateTo("game");
            buildBoardDOM();
            updateHUD();
            renderHearts();
            updateClueStates(false);
            if (el.helpOverlay) el.helpOverlay.classList.remove("visible");
            if (wasPaused) {
              // Return cleanly to the Pause menu so the player is never stuck invisibly paused
              stopTimer();
              if (el.boardFrame) el.boardFrame.classList.add("paused-blur");
              if (el.pauseOverlay) el.pauseOverlay.classList.add("visible");
            } else {
              if (el.pauseOverlay) el.pauseOverlay.classList.remove("visible");
              if (el.boardFrame) el.boardFrame.classList.remove("paused-blur");
              resumeTimer();
            }
          } else {
            navigateTo("home");
          }
        } else {
          navigateTo("home");
        }
        updatePlanetModifierBadge();
        if (completed) showToast(t("tutDoneToast"));
        if (appState.activeScreen === "home" && typeof hasSeenHomeTour === "function" && !hasSeenHomeTour()) {
          startHomeTour();
        }
      }

      function startInteractiveTutorial() {
        if (homeTourState.active) closeHomeTour();
        Sound.unlock();
        Sound.uiTap();
        if (el.helpOverlay) el.helpOverlay.classList.remove("visible");
        if (el.pauseOverlay) el.pauseOverlay.classList.remove("visible");
        tutorialState.returnScreen = appState.activeScreen === "game" ? "game" : "home";
        tutorialState.savedGame = appState.activeScreen === "game"
          ? {
              kind: game.kind,
              rows: game.rows,
              cols: game.cols,
              mode: game.mode,
              lives: game.lives,
              maxLives: game.maxLives,
              hintsLeft: game.hintsLeft,
              status: game.status,
              seconds: game.seconds,
              combo: game.combo,
              puzzle: game.puzzle,
              cells: game.cells,
              rewardedFlag: game.rewardedFlag,
              flaggedCount: game.flaggedCount,
              explodedCount: game.explodedCount,
              revealedSafe: game.revealedSafe,
              completedRows: game.completedRows,
              completedCols: game.completedCols,
              run: game.run
            }
          : null;
        tutorialState.active = true;
        if (typeof markTutorialSeen === "function") markTutorialSeen();
        tutorialState.step = 1;
        game.kind = "tutorial";
        game.mode = "dig";
        const tutPuzzle = generateTutorialPuzzle();
        initGameSession(tutPuzzle, "TUT", "5×5", false);
        game.run.shields = 1;
        game.hintsLeft = 1;
        updateHUD();
        updatePlanetModifierBadge();
        renderTutorialStep();
      }

      /* =========================================================
         HOME MENU ONBOARDING TOUR (reuses operator bubble)
         ========================================================= */
      const homeTourState = {
        active: false,
        step: 0,
        prevTabIndex: 0
      };
      const HOME_TOUR_STEPS = [
        {
          tab: "campaign",
          targets: ["#btnHomePlay", "#btnHomePlanets", "#btnHomeUpgrades"],
          textKey: "homeTourStep1"
        },
        {
          tab: "modes",
          targets: [".vs-entry-card", "#btnOpenDaily", ".endless-card", "#btnEndlessRecord"],
          textKey: "homeTourStep2"
        },
        {
          tab: "profile",
          targets: ["#btnHomeStats", "#btnHomeAchievements", "#btnOpenCodex", "#btnHomeSettings", "#btnHomeHelp"],
          textKey: "homeTourStep3"
        }
      ];

      function clearHomeTourSpots() {
        document.querySelectorAll(".home-tour-spot").forEach(n => {
          n.classList.remove("tutorial-spot", "home-tour-spot");
        });
      }

      function renderHomeTourStep() {
        if (!el.homeTourDock) return;
        clearHomeTourSpots();
        if (!homeTourState.active) {
          el.homeTourDock.hidden = true;
          return;
        }
        const total = HOME_TOUR_STEPS.length;
        const idx = Math.max(0, Math.min(total - 1, homeTourState.step));
        const conf = HOME_TOUR_STEPS[idx];
        const tabIdx = homeTabBtns.findIndex(b => b.dataset.homeTab === conf.tab);
        if (tabIdx >= 0 && tabIdx !== homeTabIndex) selectHomeTab(tabIdx);
        el.homeTourDock.hidden = false;
        if (el.homeTourStepTag) el.homeTourStepTag.textContent = `${idx + 1}/${total}`;
        if (el.homeTourDots) {
          el.homeTourDots.innerHTML = "";
          for (let i = 1; i <= total; i++) {
            const dot = document.createElement("span");
            dot.className = "tutorial-dot" + (i === idx + 1 ? " active" : i < idx + 1 ? " done" : "");
            el.homeTourDots.appendChild(dot);
          }
        }
        if (el.homeTourText) el.homeTourText.textContent = t(conf.textKey);
        if (el.btnHomeTourNext) el.btnHomeTourNext.textContent = idx === total - 1 ? t("homeTourDone") : t("homeTourNext");
        if (el.btnHomeTourSkip) el.btnHomeTourSkip.textContent = t("homeTourSkip");
        let firstTarget = null;
        (conf.targets || []).forEach(sel => {
          const target = document.querySelector(sel);
          if (!target) return;
          target.classList.add("tutorial-spot", "home-tour-spot");
          if (!firstTarget) firstTarget = target;
        });
        if (firstTarget && typeof firstTarget.scrollIntoView === "function") {
          try { firstTarget.scrollIntoView({ block: "nearest" }); } catch {}
        }
      }

      function startHomeTour() {
        if (!el.homeTourDock || appState.activeScreen !== "home") return;
        homeTourState.active = true;
        if (typeof markHomeTourSeen === "function") markHomeTourSeen();
        homeTourState.step = 0;
        homeTourState.prevTabIndex = homeTabIndex;
        renderHomeTourStep();
      }

      function closeHomeTour() {
        if (!homeTourState.active) {
          if (el.homeTourDock) el.homeTourDock.hidden = true;
          clearHomeTourSpots();
          return;
        }
        homeTourState.active = false;
        clearHomeTourSpots();
        if (el.homeTourDock) el.homeTourDock.hidden = true;
        markHomeTourSeen();
        if (typeof homeTabBtns !== "undefined" && homeTourState.prevTabIndex >= 0 && homeTourState.prevTabIndex !== homeTabIndex) {
          selectHomeTab(homeTourState.prevTabIndex);
        }
      }

      function endHomeTour() {
        closeHomeTour();
      }

      function advanceHomeTour() {
        if (!homeTourState.active) return;
        if (homeTourState.step < HOME_TOUR_STEPS.length - 1) {
          homeTourState.step++;
          renderHomeTourStep();
        } else {
          endHomeTour();
        }
      }

      function onTutorialCellAction(r, c, actionMode) {
        if (!tutorialState.active) return;
        const step = tutorialState.step;
        if (step === 1 && actionMode === "dig" && game.cells[0][0] === "open") {
          tutorialState.step = 2;
          renderTutorialStep();
        } else if (step === 2 && actionMode === "dig") {
          let openedInRow = 0;
          for (let c = 0; c < 5; c++) {
            if (game.cells[1] && game.cells[1][c] === "open") openedInRow++;
          }
          if (openedInRow >= 3) {
            tutorialState.step = 3;
            renderTutorialStep();
          }
        } else if (step === 4 && actionMode === "flag" && game.cells[2][2] === "flagged") {
          tutorialState.step = 5;
          renderTutorialStep();
        } else if (step === 6) {
          const clue = game.puzzle.rowClues[4];
          const flagRuns = computeRuns(game.cells[4].map(st => st === "flagged"));
          const done = flagRuns.length === clue.length && flagRuns.every((v, i) => v === clue[i]);
          if (done) {
            tutorialState.step = 7;
            renderTutorialStep();
          }
        }
      }

      function buildBoardDOM() {
        cancelDrag();
        clearHintGuide();
        updatePlanetModifierBadge();
        const rows = game.rows;
        const cols = game.cols;
        el.boardGrid.innerHTML = "";
        cellEls = Array.from({ length: rows }, () => Array(cols));
        rowClueEls = Array(rows);
        colClueEls = Array(cols);

        const corner = document.createElement("div");
        corner.className = "corner-cell";
        corner.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" opacity="0.5"><circle cx="12" cy="12" r="5"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>${cols}×${rows}</span>`;
        el.boardGrid.appendChild(corner);

        for (let c = 0; c < cols; c++) {
          const colHeader = document.createElement("div");
          colHeader.className = "clue-col";
          colHeader.innerHTML = game.puzzle.colClues[c].map(n => `<span class="clue-num">${n}</span>`).join("");
          attachPrismLensAction(colHeader, false, c);
          colClueEls[c] = colHeader;
          el.boardGrid.appendChild(colHeader);
        }

        for (let r = 0; r < rows; r++) {
          const rowHeader = document.createElement("div");
          rowHeader.className = "clue-row";
          rowHeader.innerHTML = game.puzzle.rowClues[r].map(n => `<span class="clue-num">${n}</span>`).join("");
          attachPrismLensAction(rowHeader, true, r);
          rowClueEls[r] = rowHeader;
          el.boardGrid.appendChild(rowHeader);

          for (let c = 0; c < cols; c++) {
            const cell = document.createElement("button");
            cell.type = "button";
            cell.className = "cell";
            cell.dataset.r = String(r);
            cell.dataset.c = String(c);
            cell.setAttribute("aria-label", `Satır ${r + 1}, Sütun ${c + 1}`);
            cellEls[r][c] = cell;
            el.boardGrid.appendChild(cell);
          }
        }

        updateBoardSizing();
        updateClueStates();
        highlightBestClueLine();
        el.boardGrid.classList.remove("terminal-refresh");
        void el.boardGrid.offsetWidth;
        el.boardGrid.classList.add("terminal-refresh");
      }

      function registerFloorAssistCell(r, c) {
        const cols = game.cols;
        const rows = game.rows;
        if (!Array.isArray(game.run.floorAssistCells)) game.run.floorAssistCells = [];
        if (!Number.isInteger(game.run.floorAssistCap)) {
          const assistRatio = game.kind === "roguelike"
            ? getFloorConfig(game.run.floor, getActivePlanet()).assistRatio
            : 0.30;
          game.run.floorAssistCap = Math.floor((rows * cols - game.puzzle.totalMines) * assistRatio);
        }
        const id = r * cols + c;
        if (game.run.floorAssistCells.includes(id)) return true;
        if (game.run.floorAssistCells.length >= game.run.floorAssistCap) return false;
        game.run.floorAssistCells.push(id);
        return true;
      }

      function highlightHiddenSafeCell(r, c) {
        if (game.cells[r][c] !== "hidden" || game.puzzle.grid[r][c]) return false;
        if (!registerFloorAssistCell(r, c)) return false;
        cellEls[r][c].classList.add("hint-pulse");
        return true;
      }

      function hasAutoFlagChip() {
        return Boolean(game.run && game.run.autoFlagChip);
      }

      function flagHiddenMine(r, c, useAssistBudget = true) {
        if (!hasAutoFlagChip() || game.cells[r][c] !== "hidden" || !game.puzzle.grid[r][c]) return false;
        if (useAssistBudget && !registerFloorAssistCell(r, c)) return false;
        game.cells[r][c] = "flagged";
        game.rewardedFlag[r][c] = true;
        game.flaggedCount++;
        renderCell(r, c);
        cellEls[r][c].classList.add("flag-stamp", "hint-pulse");
        return true;
      }

      function autoFlagCertainMines() {
        if (game.status !== "playing" || !hasAutoFlagChip()) return false;
        const rows = game.rows;
        const cols = game.cols;
        // Gather deductions from one board snapshot so automatic flags cannot chain in repeated passes.
        const candidates = new Set();
        const inspectLine = (isRow, index) => {
          const clues = isRow ? game.puzzle.rowClues[index] : game.puzzle.colClues[index];
          const mineCount = clues[0] === 0 ? 0 : clues.reduce((sum, value) => sum + value, 0);
          const hidden = [];
          let markedMines = 0;
          let marksAreCorrect = true;

          const lineLength = isRow ? cols : rows;
          for (let i = 0; i < lineLength; i++) {
            const r = isRow ? index : i;
            const c = isRow ? i : index;
            const state = game.cells[r][c];
            if (state === "hidden") hidden.push(r * cols + c);
            else if (state === "flagged" || state === "exploded") {
              markedMines++;
              if (!game.puzzle.grid[r][c]) marksAreCorrect = false;
            }
          }

          const remainingMines = mineCount - markedMines;
          if (!marksAreCorrect || remainingMines <= 0 || hidden.length !== remainingMines) return;
          for (const id of hidden) {
            const r = Math.floor(id / cols);
            const c = id % cols;
            if (!game.puzzle.grid[r][c]) return;
          }
          hidden.forEach(id => candidates.add(id));
        };

        for (let r = 0; r < rows; r++) inspectLine(true, r);
        for (let c = 0; c < cols; c++) inspectLine(false, c);

        const hidden = [];
        let markedMines = 0;
        let marksAreCorrect = true;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const state = game.cells[r][c];
            if (state === "hidden") hidden.push(r * cols + c);
            else if (state === "flagged" || state === "exploded") {
              markedMines++;
              if (!game.puzzle.grid[r][c]) marksAreCorrect = false;
            }
          }
        }
        const remainingBoardMines = game.puzzle.totalMines - markedMines;
        if (marksAreCorrect && remainingBoardMines > 0 && hidden.length === remainingBoardMines &&
            hidden.every(id => game.puzzle.grid[Math.floor(id / cols)][id % cols])) {
          hidden.forEach(id => candidates.add(id));
        }

        let changed = false;
        const remainingAutoFlags = Math.max(0, MAX_AUTO_FLAGS_PER_FLOOR - (game.run.floorAutoFlagsUsed || 0));
        if (remainingAutoFlags === 0) return false;
        for (const id of candidates) {
          if (flagHiddenMine(Math.floor(id / cols), id % cols)) {
            changed = true;
            game.run.floorAutoFlagsUsed = (game.run.floorAutoFlagsUsed || 0) + 1;
            if (game.run.floorAutoFlagsUsed >= MAX_AUTO_FLAGS_PER_FLOOR) break;
          }
        }
        return changed;
      }

      function handleCellAction(r, c, actionMode, opts = null) {
        if (game.status !== "playing") return;
        if (activeHintGuide && activeHintGuide.targets.some(target => target.r === r && target.c === c)) {
          const expectedMode = activeHintGuide.type === "safe" ? "dig" : "flag";
          if (actionMode === expectedMode) clearHintGuide();
        }
        startTimerIfNeeded();

        const st = game.cells[r][c];
        if (actionMode === "flag") {
          if (st === "open" || st === "exploded") return;
          const intent = opts && opts.flagIntent ? opts.flagIntent : null;
          // Flagging is strictly a neutral player note — zero info leak, no gold, no combo
          let placedFlag = false;
          if (st === "hidden" && intent !== "remove") {
            game.cells[r][c] = "flagged";
            game.flaggedCount++;
            placedFlag = true;
            Sound.flagOn();
            vibrate(15);
          } else if (st === "flagged" && intent !== "add") {
            game.cells[r][c] = "hidden";
            game.flaggedCount--;
            Sound.flagOff();
          } else {
            return;
          }
          renderCell(r, c);
          if (placedFlag && cellEls[r] && cellEls[r][c]) {
            cellEls[r][c].classList.add("flag-stamp");
          }
          autoFlagCertainMines();
          updateHUD();
          updateClueStates(false);
          if (drag.active) drag.needsSave = true;
          else saveActiveRun();
          if (game.kind === "vs" && typeof onVsLocalUpdate === "function") onVsLocalUpdate(false);
          if (tutorialState.active) onTutorialCellAction(r, c, "flag");
          checkWin();
          return;
        }

        if (st === "flagged" || st === "exploded") return;
        if (st === "open") return;
        openHiddenCell(r, c);
      }

      function openHiddenCell(r, c) {
        if (game.cells[r][c] !== "hidden") return;

        // Safe Zone (Güvenli Bölge): first dig on this floor always opens a clean 0-valued safe cell
        if (game.run.floorSafeZoneReady) {
          game.run.floorSafeZoneReady = false;
          if (game.puzzle.grid[r][c] || game.puzzle.adj[r][c] !== 0) {
            const rows = game.rows;
            const cols = game.cols;
            let bestZero = null;
            let bestZeroDist = Infinity;
            let bestSafe = null;
            let bestAdj = 99;
            for (let rr = 0; rr < rows; rr++) {
              for (let cc = 0; cc < cols; cc++) {
                if (game.puzzle.grid[rr][cc] || game.cells[rr][cc] !== "hidden") continue;
                const a = game.puzzle.adj[rr][cc];
                if (a === 0) {
                  const d = Math.abs(rr - r) + Math.abs(cc - c);
                  if (d < bestZeroDist) { bestZeroDist = d; bestZero = [rr, cc]; }
                } else if (a < bestAdj) {
                  bestAdj = a;
                  bestSafe = [rr, cc];
                }
              }
            }
            const target = bestZero || bestSafe;
            if (target) {
              r = target[0];
              c = target[1];
              cellEls[r][c].classList.add("hint-pulse");
            }
          }
          showToast(t("toastSafeZone"));
        }

        if (game.puzzle.grid[r][c]) {
          if (game.kind === "tutorial") {
            cancelDrag();
            vibrate(25);
            if (el.boardFrame) {
              el.boardFrame.classList.remove("shake");
              void el.boardFrame.offsetWidth;
              el.boardFrame.classList.add("shake");
            }
            showToast(t("tutMineWarn"), 2400);
            return;
          }
          triggerMineHit(r, c);
          return;
        }
        const res = revealSafeFlood(r, c, true);
        if (res.opened > 0) {
          if (drag.active && drag.actionMode === "dig") {
            drag.digCount += res.opened;
            drag.lastDigR = r;
            drag.lastDigC = c;
            if (drag.digCount >= 2) {
              spawnFloatOnCell(r, c, `×${drag.digCount}`, "combo", -14, 40);
            }
            updateDragZoom(r, c, drag.digCount);
          }
          bumpCombo(r, c);
          if (game.kind === "roguelike" && game.run.riskMeter && game.puzzle.adj[r][c] >= 3) {
            game.combo = (game.combo || 0) + 1;
            updateComboUI(true);
            showToast(t("toastRiskMeter"));
          }
          if (game.kind === "roguelike" && game.run.pulseScanner) {
            game.run.floorSafeOpenedForPulse = (game.run.floorSafeOpenedForPulse || 0) + res.opened;
            triggerPulseScannerCheck();
          }
          const isSweeping = drag.active && drag.actionMode === "dig" && drag.digCount >= 2;
          const nowTs = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
          Sound.dig(game.combo);
          if (!isSweeping || nowTs - drag.lastVibrateTs >= 65) {
            drag.lastVibrateTs = nowTs;
            vibrate(isSweeping ? 10 : 15);
          }
          if (!isSweeping || nowTs - drag.lastBurstTs >= 55) {
            drag.lastBurstTs = nowTs;
            let pos = null;
            if (drag.active && drag.gridMetrics && drag.appRect) {
              const m = drag.gridMetrics;
              pos = {
                x: (m.left + c * m.stepX + m.cellW * 0.5) - drag.appRect.left,
                y: (m.top + r * m.stepY + m.cellH * 0.5) - drag.appRect.top
              };
            } else {
              pos = getCellCenterInApp(r, c);
            }
            if (pos) FX.burst(pos.x, pos.y, "dig");
          }
          let goldGained = 0;
          if (res.newlyRewarded > 0) {
            goldGained += addSafeCellGold(res.newlyRewarded);
          }
          if (game.run.floorFirstSafeBonus > 0) {
            const bonus = game.run.floorFirstSafeBonus;
            game.run.floorFirstSafeBonus = 0;
            goldGained += addGold(bonus);
          }
          if (goldGained > 0) {
            spawnFloatOnCell(r, c, `+${goldGained} G`, "gold");
            if (!isSweeping) spawnCoinFly(r, c, goldGained);
          }
        }
        autoFlagCertainMines();
        updateHUD();
        updateClueStates(true);
        if (drag.active) drag.needsSave = true;
        else saveActiveRun();
        if (game.kind === "vs" && typeof onVsLocalUpdate === "function") onVsLocalUpdate(false);
        if (tutorialState.active) onTutorialCellAction(r, c, "dig");
        checkWin();
      }

      function revealSafeFlood(startR, startC, markRewardable = true) {
        const rows = game.rows;
        const cols = game.cols;
        const queue = [[startR, startC]];
        let opened = 0;
        let newlyRewarded = 0;

        while (queue.length > 0) {
          const [r, c] = queue.shift();
          if (game.cells[r][c] !== "hidden") continue;
          if (game.puzzle.grid[r][c]) continue;

          game.cells[r][c] = "open";
          game.revealedSafe++;
          opened++;
          if (markRewardable && !game.rewardedSafe[r][c]) {
            game.rewardedSafe[r][c] = true;
            newlyRewarded++;
          } else if (!markRewardable) {
            game.rewardedSafe[r][c] = true;
          }
          renderCell(r, c);

          if (game.puzzle.adj[r][c] === 0 && Boolean(game.run && game.run.cascadeChip)) {
            for (let dr = -1; dr <= 1; dr++) {
              for (let dc = -1; dc <= 1; dc++) {
                if (dr === 0 && dc === 0) continue;
                const nr = r + dr, nc = c + dc;
                if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && game.cells[nr][nc] === "hidden") {
                  queue.push([nr, nc]);
                }
              }
            }
          }
        }
        return { opened, newlyRewarded };
      }

      function triggerMineHit(r, c, deferAutoFlag = false) {
        // Safety: immediately abort any active drag-to-fill so a single swipe never drains multiple shields/lives
        cancelDrag();
        const pos = getCellCenterInApp(r, c);

        game.cells[r][c] = "exploded";
        game.explodedCount++;
        renderCell(r, c);

        // Scavenger (Hurdacı): +3 base Gold per stack whenever a mine costs Shield or Life.
        const grantScavenger = () => {
          if (game.run.scavengerStacks > 0) {
            const comp = 3 * Math.min(2, game.run.scavengerStacks);
            const gained = addGold(comp);
            spawnFloatOnCell(r, c, `+${gained} G`, "gold", -20, 110);
            spawnCoinFly(r, c, gained);
          }
        };

        // Mirage Buffer (Mythic): once per sector, absorbs the first mine hit with no Shield or Life loss, halving combo.
        if (game.run.mirageBuffer && !game.run.floorMirageUsed) {
          game.run.floorMirageUsed = true;
          if (game.combo > 0) game.combo = Math.floor(game.combo / 2);
          if (!deferAutoFlag) autoFlagCertainMines();
          updateHUD();
          updateClueStates(false);
          Sound.hint();
          vibrate(25);
          if (pos) FX.burst(pos.x, pos.y, "shield");
          spawnFloatOnCell(r, c, t("floatDodge"), "shield");
          showToast(t("toastMirageBuffer"));
          saveActiveRun();
          checkWin();
          return;
        }

        // Shield absorbs mine damage before losing a heart
        if (game.run.shields > 0) {
          game.run.shields = 0;
          grantScavenger();
          let shatterTriggered = false;
          if (game.run.shatterSignal && !game.run.floorShatterUsed) {
            game.run.floorShatterUsed = true;
            game.hintsLeft++;
            shatterTriggered = true;
          }
          if (!deferAutoFlag) autoFlagCertainMines();
          updateHUD();
          updateClueStates(false);

          Sound.shieldBreak();
          vibrate([40, 30, 40]);
          triggerScreenShake();
          triggerImpactFlash();
          spawnShockwave(r, c);
          if (pos) FX.burst(pos.x, pos.y, "shield");
          spawnFloatOnCell(r, c, t("floatShield"), "shield");

          el.shieldPill.classList.remove("shield-break");
          void el.shieldPill.offsetWidth;
          el.shieldPill.classList.add("shield-break");

          el.shieldFlash.classList.add("active");
          setTimeout(() => el.shieldFlash.classList.remove("active"), 260);

          showToast(shatterTriggered ? t("toastShatterSignal") : t("toastShieldBreak"));
          saveActiveRun();
          checkWin();
          return;
        }

        // Trap Disarmer can avoid an unshielded hit; an active Shield always absorbs first.
        if (game.run.dodgeChance > 0 && Math.random() < game.run.dodgeChance) {
          if (!deferAutoFlag) autoFlagCertainMines();
          updateHUD();
          updateClueStates(false);
          Sound.hint();
          vibrate(25);
          if (pos) FX.burst(pos.x, pos.y, "dodge");
          spawnFloatOnCell(r, c, t("floatDodge"), "dodge");
          el.boardFrame.classList.remove("shake");
          void el.boardFrame.offsetWidth;
          el.boardFrame.classList.add("shake");
          showToast(t("toastDodged"));
          saveActiveRun();
          checkWin();
          return;
        }

        // Steady Hand: once per floor, a mine hit at 6+ combo is absorbed (combo is still lost).
        if (game.run.steadyHand && !game.run.floorSteadyUsed && (game.combo || 0) >= 6) {
          game.run.floorSteadyUsed = true;
          resetCombo();
          updateHUD();
          updateClueStates(false);
          Sound.hint();
          vibrate(25);
          if (pos) FX.burst(pos.x, pos.y, "dodge");
          spawnFloatOnCell(r, c, t("floatDodge"), "dodge");
          el.boardFrame.classList.remove("shake");
          void el.boardFrame.offsetWidth;
          el.boardFrame.classList.add("shake");
          showToast(t("toastSteadyHand"));
          saveActiveRun();
          checkWin();
          return;
        }

        // Only an unshielded hit breaks combo and the no-damage streak.
        const prevCombo = game.combo || 0;
        if (prevCombo >= 4 && game.run.halvingBrace) {
          let kept = Math.floor(prevCombo / 2);
          if (game.run.comboAnchor && !game.run.floorComboAnchorUsed && kept < 2) {
            kept = 2;
            game.run.floorComboAnchorUsed = true;
          }
          game.combo = kept;
          updateComboUI(false);
          showToast(t("toastHalvingBrace", { n: kept }));
        } else if (prevCombo >= 4 && game.run.comboAnchor && !game.run.floorComboAnchorUsed) {
          game.run.floorComboAnchorUsed = true;
          game.combo = 2;
          updateComboUI(false);
          showToast(t("toastComboAnchor", { n: 2 }));
        } else {
          resetCombo();
        }
        game.run.tookDamageThisFloor = true;
        game.run.runDamageTaken = (game.run.runDamageTaken || 0) + 1;
        game.run.noDamageStreak = 0;
        game.lives = Math.max(0, game.lives - 1);
        grantScavenger();

        // Kevlar Vest (Çelik Yelek): auto-grant +1 Shield when HP drops to 1 (once per run)
        let kevlarTriggered = false;
        let kevlarShieldResult = null;
        if (game.lives === 1 && game.run.kevlarActive && !game.run.kevlarUsed) {
          game.run.kevlarUsed = true;
          game.run.kevlarActive = false;
          kevlarShieldResult = addShield(1);
          kevlarTriggered = true;
        }

        renderHearts(game.lives);
        if (!deferAutoFlag) autoFlagCertainMines();
        updateHUD();
        updateClueStates(false);

        Sound.explode();
        vibrate([40, 30, 40]);
        triggerScreenShake();
        triggerImpactFlash();
        spawnShockwave(r, c);
        if (pos) FX.burst(pos.x, pos.y, "explosion");
        spawnFloatOnCell(r, c, t("floatLife"), "danger");

        if (kevlarTriggered) {
          setTimeout(() => {
            Sound.cardPick();
            const result = kevlarShieldResult || { added: 0, overflowGold: 0 };
            const floatText = result.added > 0 ? t("floatKevlar") : `+${result.overflowGold} G`;
            spawnFloatOnCell(r, c, floatText, result.added > 0 ? "shield" : "gold", -24, 60);
            showToast(t("toastKevlar", { n: result.added, g: result.overflowGold }));
          }, 180);
        }

        el.damageFlash.classList.add("active");
        setTimeout(() => el.damageFlash.classList.remove("active"), 260);

        if (game.kind === "vs" && game.lives > 0 && typeof onVsLocalUpdate === "function") onVsLocalUpdate(true);
        if (game.lives <= 0) finishGame(false);
        else {
          saveActiveRun();
          checkWin();
        }
      }

      let activeHintGuide = null;
      let hintTrackedNodes = [];

      function clearHintGuide() {
        clearTimeout(hintGuideTimer);
        hintGuideTimer = null;
        if (!activeHintGuide) return;
        for (let i = 0; i < hintTrackedNodes.length; i++) {
          const node = hintTrackedNodes[i];
          if (!node) continue;
          node.classList.remove(
            "hint-target", "hint-mine-target", "hint-safe-target",
            "hint-line-guide", "hint-cause-cell", "hint-overlap-start",
            "hint-overlap-end", "clue-hint-cause"
          );
          node.removeAttribute("data-hint-mark");
          node.removeAttribute("data-hint-axis");
        }
        hintTrackedNodes = [];
        el.boardGrid.classList.remove("hint-active");
        if (el.hintGuideCard) el.hintGuideCard.classList.remove("visible");
        hideOperatorBubble("hint");
        activeHintGuide = null;
      }

      function showHintGuide(hint) {
        clearHintGuide();
        activeHintGuide = hint;
        hintTrackedNodes = [];
        const track = (node) => {
          if (node) hintTrackedNodes.push(node);
          return node;
        };
        el.boardGrid.classList.add("hint-active");
        for (const target of hint.targets) {
          const cell = track(cellEls[target.r][target.c]);
          cell.classList.add("hint-target", hint.type === "mine" ? "hint-mine-target" : "hint-safe-target");
          cell.dataset.hintMark = hint.type === "mine" || hint.type === "wrong_flag" ? "⚑" : "✓";
        }
        if ((hint.messageKey === "hintWhyOverlap" || hint.messageKey === "hintWhyOverlapSingle") &&
            hint.targets.length > 1 && hint.lineType) {
          const first = hint.targets[0];
          const last = hint.targets[hint.targets.length - 1];
          cellEls[first.r][first.c].classList.add("hint-overlap-start");
          cellEls[last.r][last.c].classList.add("hint-overlap-end");
          cellEls[first.r][first.c].dataset.hintAxis = hint.lineType;
          cellEls[last.r][last.c].dataset.hintAxis = hint.lineType;
        }
        if (hint.lineType === "row" && hint.lineIndex >= 0) {
          track(rowClueEls[hint.lineIndex]).classList.add("clue-hint-cause");
          for (let c = 0; c < game.cols; c++) track(cellEls[hint.lineIndex][c]).classList.add("hint-line-guide");
        } else if (hint.lineType === "col" && hint.lineIndex >= 0) {
          track(colClueEls[hint.lineIndex]).classList.add("clue-hint-cause");
          for (let r = 0; r < game.rows; r++) track(cellEls[r][hint.lineIndex]).classList.add("hint-line-guide");
        }
        if (hint.cause) track(cellEls[hint.cause[0]][hint.cause[1]]).classList.add("hint-cause-cell");
        if (!tutorialState.active) {
          showOperatorBubble({
            mode: "hint",
            tag: t("hintOpTag"),
            text: t(hint.messageKey, hint.params),
            primaryLabel: t("hintGotIt"),
            onPrimary: clearHintGuide
          });
        }
        hintGuideTimer = setTimeout(clearHintGuide, 9000);
      }

      function useLogicalHint() {
        if (game.status !== "playing") return;
        const hint = findLogicalHint(game.puzzle, game.cells);
        if (!hint) return;

        let boughtWithGold = false;
        const cost = getHintCost();
        const usedEchoPing = Boolean(game.run.echoPing && !game.run.floorFirstHintDone);
        const usedCoupon = Boolean(game.run.discountCouponReady && !game.run.discountCouponUsed);
        if (game.hintsLeft <= 0) {
          if ((game.run.runGold || 0) < cost) {
            el.btnHint.classList.remove("shake-btn");
            void el.btnHint.offsetWidth;
            el.btnHint.classList.add("shake-btn");
            showToast(t("toastHintNoGold", { cost }));
            vibrate(30);
            return;
          }
          game.run.runGold -= cost;
          boughtWithGold = true;
          if (usedEchoPing) {
            game.run.floorFirstHintDone = true;
          }
          if (usedCoupon) {
            game.run.discountCouponReady = false;
            game.run.discountCouponUsed = true;
          }
        } else {
          game.hintsLeft--;
        }

        game.run.floorHintUsed = true;
        game.run.runHintsUsed = (game.run.runHintsUsed || 0) + 1;
        const basePrice = Number(game.run.hintPrice) || HINT_GOLD_COST;
        const hintScale = game.run.coolRegulator ? 1.25 : HINT_COST_MULTIPLIER;
        game.run.hintPrice = Math.round(basePrice * hintScale);
        startTimerIfNeeded();
        Sound.hint();
        vibrate(18);
        showHintGuide(hint);

        // Magnifier: one extra visual hint per floor, within the shared assist limit.
        if (game.run.magnifierStacks > 0 && !game.run.floorMagnifierUsed) {
          const rows = game.rows;
          const cols = game.cols;
          const safeHidden = [];
          for (let rr = 0; rr < rows; rr++) {
            for (let cc = 0; cc < cols; cc++) {
              const id = rr * cols + cc;
              if (!game.puzzle.grid[rr][cc] && game.cells[rr][cc] === "hidden" &&
                  !game.run.floorAssistCells.includes(id)) {
                safeHidden.push([rr, cc]);
              }
            }
          }
          if (safeHidden.length > 0) {
            const [er, ec] = safeHidden[Math.floor(Math.random() * safeHidden.length)];
            game.run.floorMagnifierUsed = highlightHiddenSafeCell(er, ec);
          }
        }

        showToast(boughtWithGold
          ? t("toastHintBought", { cost, msg: t("toastHintUsed") })
          : t("toastHintUsed"));
        updateHUD();
        saveActiveRun();
      }

      function checkWin() {
        if (game.status !== "playing") return;
        const totalSafe = game.rows * game.cols - game.puzzle.totalMines;
        if (game.revealedSafe >= totalSafe) {
          if (game.kind === "tutorial") {
            exitTutorial(true);
            return;
          }
          finishGame(true);
        }
      }

      function drawThreeRandomCards(extraExcludeIds = []) {
        const exclude = new Set([...(game.run.lastDraftIds || []), ...extraExcludeIds]);
        const isEligible = (card) => {
          if (card.id === "first_aid" && (game.run.survivalHealUsed || game.lives >= game.maxLives)) return false;
          if (card.id === "monster_elixir" && game.run.survivalHealUsed) return false;
          if (card.id === "kevlar_vest" && (game.run.kevlarActive || game.run.kevlarUsed)) return false;
          if (card.id === "phoenix_feather" && (game.run.phoenixCharges > 0 || game.run.phoenixUsed)) return false;
          if (card.id === "auto_flag_chip" && game.run.autoFlagChip) return false;
          if (card.id === "line_scout" && game.run.lineScout) return false;
          if (card.id === "combo_bounty" && (game.run.comboBountyStacks || 0) > 0) return false;
          if (card.id === "steady_hand" && game.run.steadyHand) return false;
          if (card.id === "oracle_lens" && game.run.oracleLens) return false;
          if (card.id === "aegis_core" && game.run.aegisCore) return false;
          if (card.id === "prism_lens" && game.run.prismLens) return false;
          if (card.id === "gold_vein" && game.run.goldVein) return false;
          if (card.id === "margin_coupon" && (game.run.discountCouponReady || game.run.discountCouponUsed)) return false;
          if (card.id === "amber_chip" && (game.run.amberChipStacks || 0) > 0) return false;
          if (card.id === "combo_anchor" && game.run.comboAnchor) return false;
          if (card.id === "risk_meter" && game.run.riskMeter) return false;
          if (card.id === "salvage_ledger" && game.run.salvageLedger) return false;
          if (card.id === "echo_ping" && game.run.echoPing) return false;
          if (card.id === "shatter_signal" && game.run.shatterSignal) return false;
          if (card.id === "cool_regulator" && game.run.coolRegulator) return false;
          if (card.id === "momentum_coil" && game.run.momentumCoil) return false;
          if (card.id === "halving_brace" && game.run.halvingBrace) return false;
          if (card.id === "pulse_scanner" && game.run.pulseScanner) return false;
          if (card.id === "mirage_buffer" && game.run.mirageBuffer) return false;
          if (card.id === "combo_mint" && game.run.comboMint) return false;
          if (card.id === "cascade_chip" && game.run.cascadeChip) return false;
          if (card.id === "greedy" && ((game.run.greedyStacks || 0) >= 2 || game.run.goldMultiplier >= 1.5)) return false;
          if (card.id === "bastion" && (game.run.bastionStacks || 0) >= 2) return false;
          if (card.id === "eagle_eye" && (game.run.eagleEyeStacks || 0) > 0) return false;
          if (card.id === "magnifier" && (game.run.magnifierStacks || 0) > 0) return false;
          if (card.id === "overdrive" && (game.run.overdriveStacks || 0) > 0) return false;
          if (card.id === "xray_lens" && (game.run.xrayStacks || 0) > 0) return false;
          if (card.id === "trap_disarmer" && (game.run.trapStacks || 0) >= 2) return false;
          if (card.id === "scavenger" && (game.run.scavengerStacks || 0) >= 2) return false;
          if (card.id === "golden_age" && (game.run.goldenAgeStacks || 0) >= 2) return false;
          if (card.id === "safe_zone" && game.run.safeZoneUsed) return false;
          if (card.id === "shieldsmith" && ((game.run.shieldsmithStacks || 0) > 0 || game.run.shieldsmithUsed)) return false;
          if (card.id === "thrift" && (game.run.thriftStacks || 0) >= 2) return false;
          return true;
        };

        let pool = ROGUELIKE_CARDS.filter(card => isEligible(card) && !exclude.has(card.id));
        if (pool.length < 3) pool = ROGUELIKE_CARDS.filter(card => isEligible(card));
        if (pool.length < 3) pool = ROGUELIKE_CARDS.slice();

        const isMiniBossDraft = Boolean(game.run && (game.run.floor === 10 || game.run.floor === 20));
        const rarityWeights = isMiniBossDraft
          ? [
              { rarity: "common", weight: 30 },
              { rarity: "rare", weight: 40 },
              { rarity: "epic", weight: 19 },
              { rarity: "legendary", weight: 10 },
              { rarity: "mythic", weight: 1 }
            ]
          : [
              { rarity: "common", weight: 64.5 },
              { rarity: "rare", weight: 23 },
              { rarity: "epic", weight: 8 },
              { rarity: "legendary", weight: 4 },
              { rarity: "mythic", weight: 0.5 }
            ];
        const picked = [];
        const pickedIds = new Set();
        let legendaryPicked = false;

        while (picked.length < 3) {
          const buckets = rarityWeights.map(({ rarity, weight }) => ({
            rarity,
            weight: rarity === "legendary" && legendaryPicked ? 0 : weight,
            cards: pool.filter(card =>
              !pickedIds.has(card.id) && (card.rarity || "common") === rarity
            )
          })).filter(bucket => bucket.weight > 0 && bucket.cards.length > 0);

          const totalWeight = buckets.reduce((sum, bucket) => sum + bucket.weight, 0);
          if (totalWeight === 0) break;

          let roll = Math.random() * totalWeight;
          let chosenBucket = buckets[buckets.length - 1];
          for (const bucket of buckets) {
            roll -= bucket.weight;
            if (roll < 0) {
              chosenBucket = bucket;
              break;
            }
          }

          const bucketTotalWeight = chosenBucket.cards.reduce((sum, c) => sum + (c.dropWeight ?? 1), 0);
          let cardRoll = Math.random() * bucketTotalWeight;
          let card = chosenBucket.cards[chosenBucket.cards.length - 1];
          for (const candidate of chosenBucket.cards) {
            cardRoll -= (candidate.dropWeight ?? 1);
            if (cardRoll < 0) {
              card = candidate;
              break;
            }
          }
          picked.push(card);
          pickedIds.add(card.id);
          if (chosenBucket.rarity === "legendary") legendaryPicked = true;
        }

        game.run.lastDraftIds = picked.map(c => c.id);
        return picked;
      }

      function showRewardDraftModal(savedCardIds = null, isReroll = false) {
        const advancingTo = game.run.pendingPlanetAdvance ? getNextPlanet(game.run.planetId) : null;
        const nextFloor = advancingTo ? 1 : game.run.floor + 1;
        el.rewardTitle.textContent = t("rewardTitle", { f: game.run.floor });
        el.rewardDesc.textContent = t("rewardDesc", { g: game.run.runGold || 0, next: nextFloor });

        if (el.rewardLore) {
          const loreMsg = getFloorLore(nextFloor, advancingTo || getActivePlanet());
          if (loreMsg) {
            el.rewardLore.textContent = `“${loreMsg}”`;
            el.rewardLore.classList.add("visible");
          } else {
            el.rewardLore.textContent = "";
            el.rewardLore.classList.remove("visible");
          }
        }

        if (!savedCardIds && !isReroll) {
          game.run.floorRerollsLeft = game.run.rerollStacks || 0;
        }

        let choices = null;
        if (Array.isArray(savedCardIds) && savedCardIds.length === 3) {
          const byId = new Map(ROGUELIKE_CARDS.map(c => [c.id, c]));
          const restored = savedCardIds.map(id => byId.get(id)).filter(Boolean);
          if (restored.length === 3) choices = restored;
        }
        if (!choices) {
          const prevIds = isReroll && Array.isArray(game.pendingDraftCardIds) ? game.pendingDraftCardIds : [];
          choices = drawThreeRandomCards(prevIds);
        }
        game.pendingDraftCardIds = choices.map(c => c.id);
        saveActiveRun();

        // Loaded Die (Şanslı Zar): show free Reroll button when rerolls remain
        const rerollsLeft = game.run.floorRerollsLeft || 0;
        if (el.btnRewardReroll) {
          el.btnRewardReroll.classList.toggle("visible", rerollsLeft > 0);
          if (rerollsLeft > 0 && el.rewardRerollLabel) {
            el.rewardRerollLabel.textContent = t("rerollFree", { n: rerollsLeft });
          }
        }

        el.rewardCardsContainer.innerHTML = "";
        let pickingLocked = false;
        const cardButtons = [];

        choices.forEach(card => {
          const rarity = card.rarity || "common";
          const rarityLabel = getRarityLabel(rarity);
          const copy = getCardCopy(card);
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `reward-card rarity-${rarity}`;
          const shineHtml = rarity !== "common" ? `<span class="rarity-shine-sweep" aria-hidden="true"></span>` : "";
          btn.innerHTML = `
            ${shineHtml}
            <div class="reward-card-icon" style="background:${card.bg}; color:${card.color};">${card.icon}</div>
            <div class="reward-card-body">
              <span class="reward-rarity-tag">${rarityLabel}</span>
              <div class="reward-card-head">
                <span class="reward-card-title">${copy.title}</span>
                <span class="reward-card-meta">${copy.meta(game.run)}</span>
              </div>
              <span class="reward-card-desc">${copy.desc}</span>
            </div>
          `;
          btn.addEventListener("click", () => {
            if (pickingLocked) return;
            pickingLocked = true;
            Sound.cardPick();
            vibrate(20);

            btn.classList.add("is-picked");
            cardButtons.forEach(other => {
              if (other !== btn) other.classList.add("is-dismissed");
            });

            const appRect = el.app.getBoundingClientRect();
            const bRect = btn.getBoundingClientRect();
            const cx = bRect.left - appRect.left + bRect.width / 2;
            const cy = bRect.top - appRect.top + bRect.height / 2;
            FX.burst(cx, cy, "card");
            if (card.id === "lucky_dice") spawnFloatTextAt(cx, cy - 12, t("floatGold50"), "gold");

            card.apply(game.run);
            recordDiscoveredRelic(card.id);
            game.run.runRelicCount = (game.run.runRelicCount || 0) + 1;
            if (card.rarity === "legendary") unlockAchievement("find_legendary");
            if (card.rarity === "mythic") unlockAchievement("find_mythic");
            game.pendingDraftCardIds = null;

            setTimeout(() => {
              el.rewardOverlay.classList.remove("visible");
              advanceToNextFloor();
            }, 420);
          });
          cardButtons.push(btn);
          el.rewardCardsContainer.appendChild(btn);
        });

        el.rewardOverlay.classList.add("visible");
      }

      // Shared Planet-Rescued / Expedition-Complete modal texts (finish, resume, language switch)
      function applyPlanetVictoryTexts() {
        const planet = getActivePlanet();
        const next = getNextPlanet(planet.id);
        el.endStarsRow.style.display = "none";
        el.endRecordPill.style.display = "none";
        el.endBadge.className = "modal-badge win";
        el.endBadge.innerHTML = ICONS.trophy;
        function setEndOverlayModeLayout(isDaily) {
          const goldBox = el.statMines ? el.statMines.closest(".stat-box") : null;
          const statsGrid = el.statMines ? el.statMines.closest(".stats-grid") : null;
          if (goldBox) goldBox.style.display = isDaily ? "none" : "";
          if (statsGrid) statsGrid.style.gridTemplateColumns = isDaily ? "repeat(2, 1fr)" : "";
          if (el.btnCopyRunSummary) el.btnCopyRunSummary.style.display = isDaily ? "none" : "";
        }

        let title, desc, btn;
        setEndOverlayModeLayout(false);
        if (next) {
          title = t("planetSavedTitle");
          desc = t("planetSavedDescNext", { code: getPlanetCode(planet), next: getPlanetCode(next) });
          btn = t("planetNextBtn");
        } else {
          title = t("expeditionCompleteTitle");
          desc = t("expeditionCompleteDesc", { g: game.run.goldSettledAmount || 0 });
          btn = t("newExpedition");
        }
        el.endTitle.textContent = title;
        el.endDesc.textContent = desc;
        el.statTime.textContent = formatTime(game.seconds);
        el.statLives.textContent = `${planet.totalSectors}/${planet.totalSectors}`;
        el.statMines.textContent = `${next ? game.run.runGold || 0 : save.bankGold || 0}G`;
        el.btnEndPrimary.textContent = btn;
        el.btnBannerAction.textContent = btn;
        el.resultBannerText.textContent = `${getPlanetCode(planet)} · ${title}`;
      }

      function showDisarmedStamp() {
        if (!el.disarmedStamp) return;
        el.disarmedStamp.textContent = t("disarmedStamp");
        el.disarmedStamp.classList.remove("active");
        void el.disarmedStamp.offsetWidth;
        el.disarmedStamp.classList.add("active");
      }

      function finishGame(won) {
        cancelDrag(Boolean(won));
        game.status = won ? "won" : "lost";
        stopTimer();
        updateLowHpVignette();
        if (game.kind === "vs" && typeof onVsLocalFinish === "function") {
          onVsLocalFinish(won);
          return;
        }

        const rows = game.rows;
        const cols = game.cols;
        const maxDimension = Math.max(rows, cols);
        let floorGoldEarned = Math.max(0, game.run.runGold - (game.run.floorGoldStart || 0));
        let isNewRecord = false;
        const starsEarned = won ? Math.max(1, game.lives) : 0;

        // Update persistent stats
        save.stats.played++;
        if (won) {
          save.stats.won++;
          save.stats.streak++;
          if (save.stats.streak > save.stats.bestStreak) save.stats.bestStreak = save.stats.streak;
          if (game.lives === MAX_LIVES) save.stats.perfect++;

          const sizeKey = `${cols}x${rows}`;
          const prevSizeBest = save.stats.bestTimes[sizeKey];
          if (prevSizeBest === null || prevSizeBest === undefined || game.seconds < prevSizeBest) {
            save.stats.bestTimes[sizeKey] = game.seconds;
            if (game.kind === "endless") isNewRecord = true;
          }

          if (game.run.floor > (save.stats.bestFloor || 0)) {
            save.stats.bestFloor = game.run.floor;
          }

          const activePlanet = getActivePlanet();
          const prevPlanetRec = getPlanetRecord(activePlanet.id);
          const nextBest = Math.max(prevPlanetRec.bestSector || 0, game.run.floor);
          const nextCleared = Math.min(activePlanet.totalSectors, Math.max(prevPlanetRec.clearedSectors || 0, game.run.floor));
          const justRescued = game.run.floor === activePlanet.totalSectors;
          // Note: Rescuing a planet records completion for this planetId only; locked planets stay locked until enabled in PLANETS config
          updatePlanetRecord(activePlanet.id, {
            bestSector: nextBest,
            clearedSectors: nextCleared,
            rescued: Boolean(prevPlanetRec.rescued || justRescued)
          });

          if (game.kind === "daily") {
            clearDailyCooldown();
            const prev = save.daily[game.dailyKey];
            if (!prev || !prev.won) save.stats.dailyWon++;
            if (prev && game.seconds < prev.time) isNewRecord = true;
            save.daily[game.dailyKey] = {
              won: true,
              time: prev ? Math.min(prev.time, game.seconds) : game.seconds,
              stars: Math.max(prev ? prev.stars : 0, starsEarned)
            };
          }
        } else {
          save.stats.streak = 0;
        }
        persistSave();

        // Endless Record Mode: scaling prestige climb, zero gold payout
        if (won && game.kind === "endless_record") {
          const curFloor = Math.max(1, (game.run && game.run.endlessRecordFloor) || 1);
          if (curFloor > ((save.stats && save.stats.bestEndlessRecord) || 0)) {
            save.stats.bestEndlessRecord = curFloor;
            persistSave();
          }
          if (curFloor >= 5) unlockAchievement("endless_5");
          if (curFloor >= 10) unlockAchievement("endless_10");
          showToast(t("endlessRecTag", { f: curFloor }) + " ✓", 1100);
          setTimeout(() => {
            if (game.kind === "endless_record" && game.status === "won" && appState.activeScreen === "game") {
              launchEndlessRecordGame(curFloor + 1);
            }
          }, 1100);
          return;
        }

        // Free Play: no rewards/gold/progress screens; short toast then auto-start a fresh board of the same size
        if (won && game.kind === "endless") {
          clearModeSave("endless");
          const sizeArg = `${cols}x${rows}`;
          const clearedMsg = `${getLang() === "en" ? "Cleared!" : "Temizlendi!"} • ${formatTime(game.seconds)}`;
          showToast(clearedMsg, 1000);
          setTimeout(() => {
            if (game.kind === "endless" && game.status === "won" && appState.activeScreen === "game") {
              launchEndlessGame(sizeArg, true);
            }
          }, 1000);
          return;
        }

        if (won) {
          if (game.kind === "daily" && (save.stats.dailyWon || 0) >= 3) unlockAchievement("daily_3");
          if (game.kind === "daily" && (save.stats.dailyWon || 0) >= 7) unlockAchievement("daily_7");
          if (game.kind === "roguelike") {
            unlockAchievement("first_sector");
            if (!game.run.tookDamageThisFloor) unlockAchievement("flawless_sector");
            if (!game.run.floorHintUsed) unlockAchievement("no_hint_sector");
            if (game.run.floor >= 10) unlockAchievement("floor_10");
            if (game.run.floor >= 20) unlockAchievement("floor_20");
            if (game.run.floor >= 30 || game.run.pendingPlanetAdvance || game.run.expeditionComplete) unlockAchievement("planet_clear");
            if (game.run.expeditionComplete) {
              markCampaignCompleted();
              unlockAchievement("all_planets");
            }
          }
          if (game.kind !== "roguelike") clearModeSave(game.kind);
          if (game.kind === "roguelike" && game.run.goldVein && !game.run.tookDamageThisFloor) {
            const bonus = addGold(3);
            floorGoldEarned += bonus;
          }
          if (game.kind === "roguelike" && game.run.amberChipStacks > 0) {
            const bonus = addGold(2);
            floorGoldEarned += bonus;
            if (bonus > 0) showToast(t("toastAmberChip", { g: bonus }));
          }
          if (game.kind === "roguelike" && game.run.salvageLedger && !game.run.floorHintUsed) {
            const bonus = addGold(2);
            floorGoldEarned += bonus;
            if (bonus > 0) showToast(t("toastSalvageLedger", { g: bonus }));
          }
          if (game.kind === "roguelike") {
            const parSec = rows * cols + 10;
            if ((game.seconds || 0) > 0 && game.seconds <= parSec) {
              unlockAchievement("fast_clear");
              const parBonus = addGold(2);
              floorGoldEarned += parBonus;
              if (parBonus > 0) showToast(t("parTimeBonus", { s: parSec, g: parBonus }), 2000);
            }
          }

          // Shieldsmith (Kalkan Dökümcüsü): 2 consecutive no-damage floors grant +1 Shield per stack
          if (!game.run.tookDamageThisFloor) {
            game.run.noDamageStreak = (game.run.noDamageStreak || 0) + 1;
            if (game.run.shieldsmithStacks > 0 && !game.run.shieldsmithUsed && game.run.noDamageStreak >= 2) {
              const shieldResult = addShield(1);
              game.run.shieldsmithUsed = true;
              game.run.noDamageStreak = 0;
              showToast(t("toastShieldsmith", { n: shieldResult.added, g: shieldResult.overflowGold }));
            }
          }

          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              if (game.puzzle.grid[r][c] && game.cells[r][c] === "hidden") {
                cellEls[r][c].className = "cell missed-mine";
                cellEls[r][c].innerHTML = ICONS.mine;
              }
            }
          }
          updateHUD();
          updatePlanetProgressBar();
          updateClueStates();
          Sound.win();
          playFloorClearSweep(rows, cols);
          showDisarmedStamp();
          if (floorGoldEarned > 0) {
            const center = getCellCenterInApp(Math.floor(rows / 2), Math.floor(cols / 2));
            if (center) spawnFloatTextAt(center.x, center.y - 16, `+${floorGoldEarned} G`, "gold", 240);
          }

          if (game.kind === "daily") {
            const goldBox = el.statMines ? el.statMines.closest(".stat-box") : null;
            const statsGrid = el.statMines ? el.statMines.closest(".stats-grid") : null;
            if (goldBox) goldBox.style.display = "none";
            if (statsGrid) statsGrid.style.gridTemplateColumns = "repeat(2, 1fr)";
            if (el.btnCopyRunSummary) el.btnCopyRunSummary.style.display = "none";
            if (el.btnEndPrimary) el.btnEndPrimary.disabled = false;
            if (el.btnBannerAction) el.btnBannerAction.disabled = false;
            const stars = game.lives >= game.maxLives ? 3 : game.lives >= 2 ? 2 : 1;
            el.endStarsRow.style.display = "flex";
            el.endStarsRow.querySelectorAll(".end-star").forEach((s, idx) => {
              s.classList.toggle("earned", idx < stars);
            });
            el.endRecordPill.style.display = isNewRecord ? "" : "none";
            el.endBadge.className = "modal-badge win";
            el.endBadge.innerHTML = `<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
            el.endTitle.textContent = t("dailyWinTitle");
            el.endDesc.textContent = t("dailyWinDesc", { date: getTodayDisplay() });
            el.statTime.textContent = formatTime(game.seconds);
            el.statLives.textContent = `${cols}×${rows}`;
            el.btnEndPrimary.textContent = t("mainMenu");
            el.btnBannerAction.textContent = t("mainMenu");
            el.resultBannerText.textContent = t("dailyWinBanner");
            const sweepTotalMs = Math.max(660, (maxDimension * 2 - 2) * 25 + 280);
            setTimeout(() => el.endOverlay.classList.add("visible"), sweepTotalMs);
            return;
          }

          const activePlanet = getActivePlanet();
          if (game.kind === "roguelike" && game.run.floor === activePlanet.totalSectors) {
            // Sector 30 Finale: Planet Rescued Victory Screen!
            game.run.pendingPlanetVictory = true;
            if (!getNextPlanet(activePlanet.id)) {
              // Final planet cleared: the whole expedition is complete
              game.run.expeditionComplete = true;
              settleRunGold();
              clearActiveRun();
            } else {
              saveActiveRun();
            }
            applyPlanetVictoryTexts();

            const sweepTotalMs = Math.max(700, (maxDimension * 2 - 2) * 25 + 320);
            setTimeout(() => el.endOverlay.classList.add("visible"), sweepTotalMs);
            return;
          }

          const isMilestoneDraftFloor = (game.run.floor === 10 || game.run.floor === 20);
          if (isMilestoneDraftFloor) {
            const bonusGold = addGold(5);
            floorGoldEarned += bonusGold;
          }
          const isRewardFloor = (game.run.floor % 3 === 0) || isMilestoneDraftFloor || Boolean(game.run.pendingPlanetAdvance);
          const sweepTotalMs = Math.max(660, (maxDimension * 2 - 2) * 25 + 280);
          const isEventFloor = (game.run.floor === 5 || game.run.floor === 11 || game.run.floor === 17 || game.run.floor === 23) && !game.run.pendingPlanetAdvance;
          if (isRewardFloor) {
            el.resultBannerText.textContent = t("bannerCleared", { f: game.run.floor, g: game.run.runGold || 0 });
            el.btnBannerAction.textContent = t("pickCard");
            setTimeout(() => showRewardDraftModal(), sweepTotalMs);
          } else if (isEventFloor) {
            setTimeout(() => showSectorEventModal(), sweepTotalMs);
          } else {
            showToast(t("bannerCleared", { f: game.run.floor, g: game.run.runGold || 0 }), sweepTotalMs + 400);
            setTimeout(() => {
              if (game.kind === "roguelike" && game.status === "won" && appState.activeScreen === "game") {
                advanceToNextFloor();
              }
            }, sweepTotalMs + 120);
          }
          return;
        }

        // Lost (0 lives): check if 1-time Checkpoint is active!
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const isMine = game.puzzle.grid[r][c];
            const st = game.cells[r][c];
            if (isMine && st === "hidden") {
              cellEls[r][c].className = "cell missed-mine";
              cellEls[r][c].innerHTML = ICONS.mine;
            } else if (!isMine && st === "flagged") {
              cellEls[r][c].className = "cell wrong-flag";
              cellEls[r][c].innerHTML = ICONS.wrongFlag;
            }
          }
        }
        setTimeout(() => Sound.lose(), 220);

        el.endStarsRow.style.display = "none";
        el.endRecordPill.style.display = "none";
        {
          const isDailyLoss = game.kind === "daily";
          const hideGoldBox = isDailyLoss || game.kind === "endless";
          const goldBox = el.statMines ? el.statMines.closest(".stat-box") : null;
          const statsGrid = el.statMines ? el.statMines.closest(".stats-grid") : null;
          if (goldBox) goldBox.style.display = hideGoldBox ? "none" : "";
          if (statsGrid) statsGrid.style.gridTemplateColumns = hideGoldBox ? "repeat(2, 1fr)" : "";
          if (el.btnCopyRunSummary) el.btnCopyRunSummary.style.display = isDailyLoss ? "none" : "";
        }
        if (el.btnEndPrimary) el.btnEndPrimary.disabled = false;
        if (el.btnBannerAction) el.btnBannerAction.disabled = false;
        el.statTime.textContent = formatTime(game.seconds);
        el.statLives.textContent = t("floorLabel", { n: game.run.floor });
        el.statMines.textContent = `${game.run.runGold || 0}G`;

        if (game.kind === "daily") {
          clearModeSave("daily");
          setDailyCooldown();
          const remSec = Math.ceil(getDailyCooldownRemainingMs() / 1000);
          const remText = formatTime(remSec);
          el.statLives.textContent = `${cols}×${rows}`;
          el.endBadge.className = "modal-badge lose";
          el.endBadge.innerHTML = ICONS.boom;
          el.endTitle.textContent = t("dailyFailTitle");
          el.endDesc.textContent = t("dailyFailDesc", { time: remText });
          el.btnEndPrimary.textContent = t("dailyCooldownBtn", { time: remText });
          el.btnEndPrimary.disabled = true;
          el.btnBannerAction.textContent = t("dailyCooldownBtn", { time: remText });
          el.btnBannerAction.disabled = true;
          el.resultBannerText.textContent = t("dailyFailBanner");
          startDailyCooldownTicker();
        } else if (game.kind === "endless") {
          clearModeSave("endless");
          el.statLives.textContent = `${cols}×${rows}`;
          el.endBadge.className = "modal-badge lose";
          el.endBadge.innerHTML = ICONS.boom;
          el.endTitle.textContent = t("freePlayFailTitle");
          el.endDesc.textContent = t("freePlayFailDesc");
          el.btnEndPrimary.textContent = t("freePlayRetryBtn");
          el.btnBannerAction.textContent = t("freePlayRetryBtn");
          el.resultBannerText.textContent = t("freePlayFailTitle");
        } else if (game.run.phoenixCharges > 0) {
          // Phoenix Feather (Anka Kuşu Tüyü): revive at current floor WITHOUT consuming Checkpoint
          game.run.pendingPhoenixRevive = true;
          saveActiveRun();

          el.endBadge.className = "modal-badge win";
          el.endBadge.innerHTML = `<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" fill="currentColor" fill-opacity="0.22"/><line x1="16" y1="8" x2="2" y2="22"/><line x1="17.5" y1="15" x2="9" y2="15"/></svg>`;
          el.endTitle.textContent = t("phoenixTitle");
          el.endDesc.textContent = t("phoenixDesc", { f: game.run.floor });
          el.btnEndPrimary.textContent = t("phoenixBtn", { f: game.run.floor });
          el.btnBannerAction.textContent = t("phoenixBtn", { f: game.run.floor });
          el.resultBannerText.textContent = t("phoenixBanner", { f: game.run.floor });
        } else if (game.run.checkpointFloor !== null && !game.run.checkpointUsed) {
          game.run.pendingCheckpointRespawn = true;
          saveActiveRun();

          el.endBadge.className = "modal-badge win";
          el.endBadge.innerHTML = `<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>`;
          el.endTitle.textContent = t("cpRespawnTitle");
          el.endDesc.textContent = t("cpRespawnDesc", { died: game.run.floor, cp: game.run.checkpointFloor });
          el.btnEndPrimary.textContent = t("cpRespawnBtn", { cp: game.run.checkpointFloor });
          el.btnBannerAction.textContent = t("cpRespawnBtn", { cp: game.run.checkpointFloor });
          el.resultBannerText.textContent = t("cpRespawnBanner", { cp: game.run.checkpointFloor });
        } else {
          // True Game Over -> transfer the remaining run balance before clearing the active run.
          const transferredGold = settleRunGold();
          updatePlanetRecord(getActivePlanet().id, {
            checkpointFloor: null,
            checkpointUsed: false
          });
          if (game.kind === "roguelike") clearActiveRun();
          else clearModeSave(game.kind);
          el.statMines.textContent = `${save.bankGold || 0}G`;
          el.endBadge.className = "modal-badge lose";
          el.endBadge.innerHTML = ICONS.boom;
          el.endTitle.textContent = t("gameOverTitle", { f: game.run.floor });
          el.endDesc.textContent = t("gameOverDesc", { g: transferredGold });
          el.btnEndPrimary.textContent = t("newRunFloor1");
          el.btnBannerAction.textContent = t("newRun");
          el.resultBannerText.textContent = t("bannerGameOver", { f: game.run.floor });
        }

        setTimeout(() => {
          el.endOverlay.classList.add("visible");
        }, 450);
      }

      function reviveWithPhoenix() {
        game.run.phoenixCharges = Math.max(0, (game.run.phoenixCharges || 1) - 1);
        game.run.phoenixUsed = true;
        game.run.pendingPhoenixRevive = false;
        game.lives = 1;
        game.combo = 0;

        const cfg = getFloorConfig(game.run.floor);
        const puzzle = generateSolvablePuzzle(cfg.rows, cfg.cols, Math.random, cfg, (game.run.safeZoneFloors || 0) > 0);
        initGameSession(puzzle, "", "", true);
      }

      function respawnAtCheckpoint() {
        const pid = (game.run && game.run.planetId) || "aqua_01";
        const spawnFloor = game.run.checkpointFloor;
        if (spawnFloor === null) {
          startRoguelikeRun();
          return;
        }
        game.run.floor = spawnFloor;
        game.run.checkpointFloor = null;
        game.run.checkpointUsed = true;
        game.run.pendingCheckpointRespawn = false;
        game.lives = game.maxLives;
        game.combo = 0;
        updatePlanetRecord(pid, {
          checkpointFloor: null,
          checkpointUsed: true
        });

        const cfg = getFloorConfig(spawnFloor);
        const puzzle = generateSolvablePuzzle(cfg.rows, cfg.cols, Math.random, cfg, (game.run.safeZoneFloors || 0) > 0);
        initGameSession(puzzle, "", "", true);
      }

      function resetRoguelikeRun() {
        const upg = save.upgrades || {};
        game.maxLives = MAX_LIVES + (upg.maxHp || 0);
        game.lives = game.maxLives;
        game.hintsLeft = upg.startHint || 0;
        game.combo = 0;
        game.run = {
          ...createDefaultRunState(),
          shields: Math.min(MAX_SHIELDS, Math.max(0, Math.floor(upg.startShield || 0)))
        };
      }

      function applyFloorStartUpgrades() {
        const rows = game.rows;
        const cols = game.cols;
        const notes = [];

        // Golden Age (Altın Çağ): +10% current gold at floor start (max +50 per stack)
        if (game.run.goldenAgeStacks > 0) {
          const perStack = Math.min(25, Math.floor((game.run.runGold || 0) * 0.05));
          const interest = perStack * Math.min(2, game.run.goldenAgeStacks);
          if (interest > 0) {
            const gained = addGold(interest);
            notes.push(t("toastGoldenAge", { g: gained }));
            const center = getCellCenterInApp(Math.floor(rows / 2), Math.floor(cols / 2));
            if (center) spawnFloatTextAt(center.x, center.y, `+${gained} G`, "gold");
          }
        }

        // Kevlar Vest check if player enters floor already at 1 HP
        if (game.lives === 1 && game.run.kevlarActive && !game.run.kevlarUsed) {
          game.run.kevlarUsed = true;
          game.run.kevlarActive = false;
          const result = addShield(1);
          notes.push(t("toastKevlar", { n: result.added, g: result.overflowGold }));
        }

        // Fast Dig (Hızlı Kazma) for this floor
        if (game.run.pendingFastDig) {
          game.run.floorSafeGold = 2;
          game.run.pendingFastDig = false;
          notes.push(t("toastFastDig"));
        } else {
          game.run.floorSafeGold = 1;
        }

        // Map Scrap (Harita Parçası): highlight safe corners within the shared assist cap
        if (game.run.pendingMapScrap > 0) {
          const scraps = game.run.pendingMapScrap;
          game.run.pendingMapScrap = 0;
          const safeCorners = [[0, 0], [0, cols - 1], [rows - 1, 0], [rows - 1, cols - 1]]
            .filter(([cr, cc]) => !game.puzzle.grid[cr][cc] && game.cells[cr][cc] === "hidden");
          let highlightedCorners = 0;
          for (let k = 0; k < scraps && safeCorners.length > 0; k++) {
            const idx = Math.floor(Math.random() * safeCorners.length);
            const [cr, cc] = safeCorners.splice(idx, 1)[0];
            if (highlightHiddenSafeCell(cr, cc)) highlightedCorners++;
          }
          if (highlightedCorners > 0) notes.push(t("toastMapScrap", { n: highlightedCorners }));
        }

        // Eagle Eye (Keskin Göz): highlight at most 1 safe cell in a large clue line
        if (game.run.eagleEyeStacks > 0) {
          const lines = [];
          for (let r = 0; r < rows; r++) {
            const clues = game.puzzle.rowClues[r];
            const maxC = Math.max(...clues);
            const sumC = clues.reduce((a, b) => a + b, 0);
            lines.push({ isRow: true, idx: r, maxC, sumC });
          }
          for (let c = 0; c < cols; c++) {
            const clues = game.puzzle.colClues[c];
            const maxC = Math.max(...clues);
            const sumC = clues.reduce((a, b) => a + b, 0);
            lines.push({ isRow: false, idx: c, maxC, sumC });
          }
          lines.sort((a, b) => (b.maxC - a.maxC) || (b.sumC - a.sumC));

          let eagleHighlighted = false;
          for (const ln of lines) {
            const cands = [];
            const lineLength = ln.isRow ? cols : rows;
            for (let i = 0; i < lineLength; i++) {
              const rr = ln.isRow ? ln.idx : i;
              const cc = ln.isRow ? i : ln.idx;
              const id = rr * cols + cc;
              if (!game.puzzle.grid[rr][cc] && game.cells[rr][cc] === "hidden" &&
                  !game.run.floorAssistCells.includes(id)) {
                cands.push([rr, cc]);
              }
            }
            if (cands.length > 0) {
              const [er, ec] = cands[Math.floor(Math.random() * cands.length)];
              eagleHighlighted = highlightHiddenSafeCell(er, ec);
              if (eagleHighlighted) break;
            }
          }
          if (eagleHighlighted) notes.push(t("toastEagleEye", { n: 1 }));
        }

        // Scanner (Tarayıcı): highlight at most two safe corners within the shared assist cap.
        if (game.run.pendingScanner) {
          game.run.pendingScanner = false;
          const corners = [[0, 0], [0, cols - 1], [rows - 1, 0], [rows - 1, cols - 1]];
          let safeCorners = 0;
          for (const [cr, cc] of corners) {
            if (safeCorners >= 2) break;
            if (highlightHiddenSafeCell(cr, cc)) safeCorners++;
          }
          notes.push(safeCorners > 0 ? t("toastScannerOpen", { n: safeCorners }) : t("toastScannerMines"));
        }

        // X-Ray Lens: briefly reveal one mine position without changing its cell state.
        if (game.run.floorXrayLeft > 0) {
          game.run.floorXrayLeft = 0;
          const mines = [];
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              if (game.puzzle.grid[r][c] && game.cells[r][c] === "hidden") mines.push([r, c]);
            }
          }
          if (mines.length > 0) {
            const [mr, mc] = mines[Math.floor(Math.random() * mines.length)];
            if (highlightHiddenMineCell(mr, mc)) notes.push(t("toastXray"));
          }
        }

        // Oracle Lens (Mythic): highlight 1 safe cell and 1 mine each floor; visual only, within the assist limit.
        if (game.run.oracleLens) {
          const safeH = [];
          const mineH = [];
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              if (game.cells[r][c] !== "hidden") continue;
              (game.puzzle.grid[r][c] ? mineH : safeH).push([r, c]);
            }
          }
          let oracleHits = 0;
          if (safeH.length > 0) {
            const [sr, sc] = safeH[Math.floor(Math.random() * safeH.length)];
            if (highlightHiddenSafeCell(sr, sc)) oracleHits++;
          }
          if (mineH.length > 0) {
            const [mr, mc] = mineH[Math.floor(Math.random() * mineH.length)];
            if (highlightHiddenMineCell(mr, mc)) oracleHits++;
          }
          if (oracleHits > 0) notes.push(t("toastOracle"));
        }

        // Aegis Core (Mythic): every 5th roguelike floor refills an empty Shield (still capped by MAX_SHIELDS).
        if (game.run.aegisCore && game.kind === "roguelike" && game.run.floor % 5 === 0 && (game.run.shields || 0) < MAX_SHIELDS) {
          addShield(1);
          notes.push(t("toastAegis"));
        }

        // Observer: briefly reveal at most two mines in a random row; never flags them.
        if (game.run.pendingObserver > 0) {
          const obsCount = game.run.pendingObserver;
          game.run.pendingObserver = 0;
          const rowsWithMines = [];
          for (let r = 0; r < rows; r++) {
            let hasHiddenMine = false;
            for (let c = 0; c < cols; c++) {
              if (game.puzzle.grid[r][c] && game.cells[r][c] === "hidden") {
                hasHiddenMine = true;
                break;
              }
            }
            if (hasHiddenMine) rowsWithMines.push(r);
          }
          for (let i = rowsWithMines.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = rowsWithMines[i]; rowsWithMines[i] = rowsWithMines[j]; rowsWithMines[j] = tmp;
          }
          const highlightedRows = [];
          for (let k = 0; k < Math.min(obsCount, rowsWithMines.length); k++) {
            const rr = rowsWithMines[k];
            let highlightedInRow = 0;
            for (let c = 0; c < cols; c++) {
              if (highlightedInRow >= 2) break;
              if (highlightHiddenMineCell(rr, c)) highlightedInRow++;
            }
            if (highlightedInRow > 0) highlightedRows.push(rr + 1);
            if (game.run.floorAssistCells.length >= game.run.floorAssistCap) break;
          }
          if (highlightedRows.length > 0) {
            notes.push(t("toastObserver", { rows: highlightedRows.join(", ") }));
          }
        }

        // Radar: highlight random safe cells within the shared assist cap
        if (game.run.pendingRadar > 0) {
          const count = game.run.pendingRadar;
          game.run.pendingRadar = 0;
          let hintedByRadar = 0;
          for (let k = 0; k < count; k++) {
            const safeHidden = [];
            for (let r = 0; r < rows; r++) {
              for (let c = 0; c < cols; c++) {
                const id = r * cols + c;
                if (!game.puzzle.grid[r][c] && game.cells[r][c] === "hidden" &&
                    !game.run.floorAssistCells.includes(id)) {
                  safeHidden.push([r, c]);
                }
              }
            }
            if (!safeHidden.length) break;
            const [rr, rc] = safeHidden[Math.floor(Math.random() * safeHidden.length)];
            if (!highlightHiddenSafeCell(rr, rc)) break;
            hintedByRadar++;
          }
          if (hintedByRadar > 0) notes.push(t("toastRadar", { n: hintedByRadar }));
        }

        // Detector / Bomb Defusal: visually mark limited mines without flagging.
        if (game.run.pendingDetector > 0) {
          const count = game.run.pendingDetector;
          game.run.pendingDetector = 0;
          const hiddenMines = [];
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              if (game.puzzle.grid[r][c] && game.cells[r][c] === "hidden") {
                hiddenMines.push([r, c]);
              }
            }
          }
          for (let i = hiddenMines.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = hiddenMines[i];
            hiddenMines[i] = hiddenMines[j];
            hiddenMines[j] = tmp;
          }
          let highlightedByDet = 0;
          for (let k = 0; k < Math.min(count, hiddenMines.length); k++) {
            const [mr, mc] = hiddenMines[k];
            if (highlightHiddenMineCell(mr, mc)) highlightedByDet++;
            else break;
          }
          if (highlightedByDet > 0) notes.push(t("toastMinesHighlighted", { n: highlightedByDet }));
        }

        autoFlagCertainMines();
        updateHUD();
        updateClueStates();
        if (notes.length > 0) {
          showToast(notes.join(" · "));
        }
        const entryLore = game.kind === "roguelike" ? getFloorLore(game.run.floor) : null;
        if (entryLore) {
          showLoreTypewriter(entryLore);
        } else {
          clearLoreTicker();
        }
        checkWin();
      }

      /* =========================================================
         PAUSE / OVERLAY HANDLERS
         ========================================================= */
      function syncPauseActionLabel() {
        if (!el.btnPauseRestart) return;
        el.btnPauseRestart.textContent = game.kind === "endless" ? t("freePlayRetryBtn") : t("btnPauseRestart");
      }

      function openPause() {
        if (game.status !== "playing") {
          navigateTo("home");
          return;
        }
        syncPauseActionLabel();
        game.status = "paused";
        cancelDrag();
        stopTimer();
        updateLowHpVignette();
        el.boardFrame.classList.add("paused-blur");
        el.pauseSubDesc.textContent = t("pauseSub", {
          title: el.gameLevelName.textContent,
          time: formatTime(game.seconds)
        });
        el.pauseOverlay.classList.add("visible");
      }

      function closePause() {
        if (game.status !== "paused") return;
        game.status = "playing";
        el.pauseOverlay.classList.remove("visible");
        el.boardFrame.classList.remove("paused-blur");
        updateLowHpVignette();
        resumeTimer();
      }

      function openSettings() {
        if (appState.activeScreen === "game" && game.status === "playing") {
          stopTimer();
        }
        el.settingsOverlay.classList.add("visible");
      }

      function closeSettings() {
        el.settingsOverlay.classList.remove("visible");
        if (appState.activeScreen === "game" && game.status === "playing") {
          resumeTimer();
        }
      }

      /* =========================================================
         EVENT BINDINGS
         ========================================================= */
      // Home Navigation
      function attachHorizontalTabSwipe(container, onSwipe, canSwipe) {
        if (!container) return;
        let sx = 0, sy = 0, st = 0, tracking = false;
        container.addEventListener("touchstart", (e) => {
          if (e.touches.length !== 1 || (canSwipe && !canSwipe())) { tracking = false; return; }
          const t = e.target;
          if (t && t.closest && t.closest("input, textarea, select, .range-slider")) { tracking = false; return; }
          sx = e.touches[0].clientX;
          sy = e.touches[0].clientY;
          st = Date.now();
          tracking = true;
        }, { passive: true });
        container.addEventListener("touchend", (e) => {
          if (!tracking || !e.changedTouches || !e.changedTouches.length) return;
          tracking = false;
          if (canSwipe && !canSwipe()) return;
          const dx = e.changedTouches[0].clientX - sx;
          const dy = e.changedTouches[0].clientY - sy;
          const dt = Date.now() - st;
          if (dt <= 600 && Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.35) {
            onSwipe(dx < 0 ? 1 : -1);
          }
        }, { passive: true });
      }

      // Settings modal tabs (General / Audio / Gameplay)
      const settingsTabBtns = Array.from(document.querySelectorAll("[data-settings-tab]"));
      const settingsTabPanels = Array.from(document.querySelectorAll("[data-settings-panel]"));
      let settingsTabIndex = Math.max(0, settingsTabBtns.findIndex(b => b.classList.contains("active")));
      function selectSettingsTab(idx, dir = 0) {
        if (idx < 0 || idx >= settingsTabBtns.length || idx === settingsTabIndex) return;
        const moveDir = dir || (idx > settingsTabIndex ? 1 : -1);
        settingsTabIndex = idx;
        const target = settingsTabBtns[idx].dataset.settingsTab;
        settingsTabBtns.forEach((b, i) => {
          const active = i === idx;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", active ? "true" : "false");
        });
        settingsTabPanels.forEach((p) => {
          const active = p.dataset.settingsPanel === target;
          p.classList.remove("slide-from-left", "slide-from-right");
          p.classList.toggle("active", active);
          if (active) {
            void p.offsetWidth;
            p.classList.add(moveDir > 0 ? "slide-from-right" : "slide-from-left");
          }
        });
        Sound.unlock();
        Sound.uiTap();
      }
      settingsTabBtns.forEach((btn, idx) => {
        btn.addEventListener("click", () => selectSettingsTab(idx));
      });
      attachHorizontalTabSwipe(
        el.settingsOverlay && el.settingsOverlay.querySelector(".settings-modal"),
        (dir) => selectSettingsTab(settingsTabIndex + dir, dir),
        () => el.settingsOverlay && el.settingsOverlay.classList.contains("visible")
      );

      // Home screen bottom tabs (Campaign / Modes / Profile)
      const homeTabBtns = Array.from(document.querySelectorAll("[data-home-tab]"));
      const homeTabPanels = Array.from(document.querySelectorAll("[data-home-panel]"));
      let homeTabIndex = Math.max(0, homeTabBtns.findIndex(b => b.classList.contains("active")));
      function selectHomeTab(idx, dir = 0) {
        if (idx < 0 || idx >= homeTabBtns.length || idx === homeTabIndex) return;
        const moveDir = dir || (idx > homeTabIndex ? 1 : -1);
        homeTabIndex = idx;
        const target = homeTabBtns[idx].dataset.homeTab;
        homeTabBtns.forEach((b, i) => {
          const active = i === idx;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", active ? "true" : "false");
        });
        homeTabPanels.forEach((p) => {
          const active = p.dataset.homePanel === target;
          p.classList.remove("slide-from-left", "slide-from-right");
          p.classList.toggle("active", active);
          if (active) {
            void p.offsetWidth;
            p.classList.add(moveDir > 0 ? "slide-from-right" : "slide-from-left");
          }
        });
        Sound.unlock();
        Sound.uiTap();
      }
      homeTabBtns.forEach((btn, idx) => {
        btn.addEventListener("click", () => selectHomeTab(idx));
      });
      attachHorizontalTabSwipe(
        el.screenHome,
        (dir) => selectHomeTab(homeTabIndex + dir, dir),
        () => appState.activeScreen === "home" && !document.querySelector(".overlay.visible")
      );

      el.btnHomePlay.addEventListener("click", () => {
        Sound.unlock();
        Sound.uiTap();
        const savedRun = loadActiveRun();
        if (savedRun) {
          resumeSavedRun(savedRun);
        } else {
          startRoguelikeRun();
        }
      });

      let pendingConfirmNewGame = null;
      let confirmNewGameFromPause = false;

      function applyConfirmNewGameTexts() {
        if (!el.confirmNewGameOverlay) return;
        const isFreePlay = game.kind === "endless";
        const sub = el.confirmNewGameOverlay.querySelector(".help-sub");
        const title = el.confirmNewGameOverlay.querySelector(".help-title");
        const body = el.confirmNewGameOverlay.querySelector(".confirm-new-game-desc");
        if (sub) sub.textContent = t(isFreePlay ? "freePlayConfirmSub" : "confirmNewGameSub");
        if (title) title.textContent = t(isFreePlay ? "freePlayConfirmTitle" : "confirmNewGameTitle");
        if (body) body.textContent = t(isFreePlay ? "freePlayConfirmBody" : "confirmNewGameBody");
        if (el.btnConfirmNewGameYes) el.btnConfirmNewGameYes.textContent = t(isFreePlay ? "freePlayConfirmYes" : "confirmNewGameYes");
      }

      function openConfirmNewGame(onConfirm, fromPause = false) {
        pendingConfirmNewGame = onConfirm;
        confirmNewGameFromPause = fromPause;
        if (fromPause && el.pauseOverlay) {
          el.pauseOverlay.classList.remove("visible");
        }
        if (el.confirmNewGameOverlay) {
          applyConfirmNewGameTexts();
          el.confirmNewGameOverlay.classList.add("visible");
        } else if (typeof onConfirm === "function") {
          onConfirm();
        }
      }

      function closeConfirmNewGame(restorePause = true) {
        if (el.confirmNewGameOverlay) {
          el.confirmNewGameOverlay.classList.remove("visible");
          if (game.kind !== "endless") applyConfirmNewGameTexts();
        }
        const wasFromPause = confirmNewGameFromPause;
        pendingConfirmNewGame = null;
        confirmNewGameFromPause = false;
        if (restorePause && wasFromPause && appState.activeScreen === "game" && game.status === "paused" && el.pauseOverlay) {
          el.pauseOverlay.classList.add("visible");
        }
      }

      if (el.btnCloseConfirmNewGame) {
        el.btnCloseConfirmNewGame.addEventListener("click", () => { Sound.uiTap(); closeConfirmNewGame(true); });
      }
      if (el.btnConfirmNewGameNo) {
        el.btnConfirmNewGameNo.addEventListener("click", () => { Sound.uiTap(); closeConfirmNewGame(true); });
      }
      if (el.confirmNewGameOverlay) {
        el.confirmNewGameOverlay.addEventListener("click", (e) => {
          if (e.target === el.confirmNewGameOverlay) { Sound.uiTap(); closeConfirmNewGame(true); }
        });
      }
      if (el.btnConfirmNewGameYes) {
        el.btnConfirmNewGameYes.addEventListener("click", () => {
          Sound.uiTap();
          const fn = pendingConfirmNewGame;
          closeConfirmNewGame(false);
          if (typeof fn === "function") fn();
        });
      }

      el.btnHomeNewRun.addEventListener("click", () => {
        Sound.unlock();
        Sound.uiTap();
        openConfirmNewGame(() => startRoguelikeRun(), false);
      });

      el.btnOpenDaily.addEventListener("click", () => {
        Sound.unlock();
        Sound.uiTap();
        requestModeLaunch("daily");
      });

      el.endlessChips.forEach(chip => {
        chip.addEventListener("click", () => {
          Sound.unlock();
          Sound.uiTap();
          requestModeLaunch("endless", chip.dataset.endless);
        });
      });

      el.btnModeContinue.addEventListener("click", () => {
        Sound.unlock();
        Sound.uiTap();
        const request = pendingModeLaunch;
        closeModeResumePrompt();
        if (!request) return;
        const saved = request.kind === "daily" ? loadDailySave() : loadFreePlaySave();
        if (saved) resumeSavedRun(saved);
        else launchRequestedMode(request.kind, request.size);
      });

      el.btnModeNewGame.addEventListener("click", () => {
        Sound.unlock();
        Sound.uiTap();
        const request = pendingModeLaunch;
        closeModeResumePrompt();
        if (request) launchRequestedMode(request.kind, request.size);
      });

      el.btnCloseModeResume.addEventListener("click", () => {
        Sound.uiTap();
        closeModeResumePrompt();
      });

      el.modeResumeOverlay.addEventListener("click", (e) => {
        if (e.target === el.modeResumeOverlay) closeModeResumePrompt();
      });

      el.btnHomePlanets.addEventListener("click", () => {
        Sound.unlock();
        Sound.uiTap();
        renderPlanetsSheet();
        el.planetsOverlay.classList.add("visible");
      });

      el.btnClosePlanets.addEventListener("click", () => {
        Sound.uiTap();
        el.planetsOverlay.classList.remove("visible");
      });

      el.planetsOverlay.addEventListener("click", (e) => {
        if (e.target === el.planetsOverlay) el.planetsOverlay.classList.remove("visible");
      });

      el.btnHomeUpgrades.addEventListener("click", () => {
        Sound.unlock();
        Sound.uiTap();
        renderUpgradesSheet();
        el.upgradesOverlay.classList.add("visible");
      });

      el.btnCloseUpgrades.addEventListener("click", () => {
        Sound.uiTap();
        el.upgradesOverlay.classList.remove("visible");
      });

      el.upgradesOverlay.addEventListener("click", (e) => {
        if (e.target === el.upgradesOverlay) el.upgradesOverlay.classList.remove("visible");
      });

      el.btnHomeStats.addEventListener("click", () => {
        Sound.unlock();
        Sound.uiTap();
        renderStatsSheet();
        el.statsOverlay.classList.add("visible");
      });

      if (el.btnHomeAchievements) {
        el.btnHomeAchievements.addEventListener("click", () => {
          Sound.unlock();
          Sound.uiTap();
          renderAchievementsSheet();
          el.achievementsOverlay.classList.add("visible");
        });
      }
      if (el.btnCloseAch) el.btnCloseAch.addEventListener("click", () => { Sound.uiTap(); el.achievementsOverlay.classList.remove("visible"); });
      if (el.achievementsOverlay) el.achievementsOverlay.addEventListener("click", (e) => { if (e.target === el.achievementsOverlay) el.achievementsOverlay.classList.remove("visible"); });

      if (el.btnPauseInventory) {
        el.btnPauseInventory.addEventListener("click", () => {
          Sound.uiTap();
          renderInventorySheet();
          if (el.pauseOverlay) el.pauseOverlay.classList.remove("visible");
          el.inventoryOverlay.classList.add("visible");
        });
      }
      const closeInventoryModal = () => {
        Sound.uiTap();
        el.inventoryOverlay.classList.remove("visible");
        if (appState.activeScreen === "game" && game.status === "paused" && el.pauseOverlay) {
          el.pauseOverlay.classList.add("visible");
          if (el.boardFrame) el.boardFrame.classList.add("paused-blur");
        }
      };
      if (el.btnCloseInv) el.btnCloseInv.addEventListener("click", closeInventoryModal);
      if (el.inventoryOverlay) el.inventoryOverlay.addEventListener("click", (e) => { if (e.target === el.inventoryOverlay) closeInventoryModal(); });

      if (el.btnDailyCalendar) {
        el.btnDailyCalendar.addEventListener("click", (e) => {
          e.stopPropagation();
          Sound.unlock();
          Sound.uiTap();
          renderDailyCalendarSheet();
          el.dailyCalendarOverlay.classList.add("visible");
        });
      }
      if (el.btnCloseDailyCal) el.btnCloseDailyCal.addEventListener("click", () => { Sound.uiTap(); el.dailyCalendarOverlay.classList.remove("visible"); });
      if (el.dailyCalendarOverlay) el.dailyCalendarOverlay.addEventListener("click", (e) => { if (e.target === el.dailyCalendarOverlay) el.dailyCalendarOverlay.classList.remove("visible"); });
      if (el.btnDailyCalPlay) {
        el.btnDailyCalPlay.addEventListener("click", () => {
          Sound.uiTap();
          el.dailyCalendarOverlay.classList.remove("visible");
          requestModeLaunch("daily");
        });
      }

      if (el.btnEndlessRecord) {
        el.btnEndlessRecord.addEventListener("click", () => {
          Sound.unlock();
          Sound.uiTap();
          launchEndlessRecordGame(1);
        });
      }

      if (el.btnPtContinue) el.btnPtContinue.addEventListener("click", () => { Sound.uiTap(); closePlanetTransition(); });
      if (el.btnClosePt) el.btnClosePt.addEventListener("click", () => { Sound.uiTap(); closePlanetTransition(); });

      if (el.btnOpenCodex) {
        el.btnOpenCodex.addEventListener("click", () => {
          Sound.unlock();
          Sound.uiTap();
          renderCodexSheet();
          if (el.codexOverlay) el.codexOverlay.classList.add("visible");
        });
      }
      const closeCodex = () => {
        Sound.uiTap();
        if (el.codexOverlay) el.codexOverlay.classList.remove("visible");
      };
      if (el.btnCloseCodex) el.btnCloseCodex.addEventListener("click", closeCodex);
      if (el.codexOverlay) el.codexOverlay.addEventListener("click", (e) => { if (e.target === el.codexOverlay) closeCodex(); });

      if (el.btnEventSafe) {
        el.btnEventSafe.addEventListener("click", () => {
          Sound.cardPick();
          unlockAchievement("event_choice");
          if (el.eventOverlay) el.eventOverlay.classList.remove("visible");
          if (game.run && game.run.shields < MAX_SHIELDS) {
            addShield(1);
            showToast(t("eventDoneSafeShield"));
          } else {
            game.hintsLeft++;
            showToast(t("eventDoneSafeHint"));
          }
          updateHUD();
          advanceToNextFloor();
        });
      }
      if (el.btnEventGold) {
        el.btnEventGold.addEventListener("click", () => {
          Sound.cardPick();
          unlockAchievement("event_choice");
          if (el.eventOverlay) el.eventOverlay.classList.remove("visible");
          const gained = addGold(5);
          showToast(t("eventDoneGold", { g: gained }));
          updateHUD();
          advanceToNextFloor();
        });
      }

      if (el.btnCopyRunSummary) {
        el.btnCopyRunSummary.addEventListener("click", () => {
          Sound.uiTap();
          const planet = getActivePlanet();
          const r = game.run || {};
          const sw = (save.stats && save.stats.bestSweep) || 0;
          const summary = `MineGram · ${getPlanetCode(planet)} Sek ${r.floor || 1} · Max Combo ×${r.runMaxCombo || game.combo || 0} · Sweep ×${sw} · ${formatTime(game.seconds || 0)}`;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(summary).then(() => showToast(t("copyRunSummaryDone"))).catch(() => showToast(summary));
          } else {
            showToast(summary);
          }
        });
      }

      // Desktop keyboard shortcuts (F: toggle dig/flag, H: hint, P/Escape: pause/close)
      document.addEventListener("keydown", (e) => {
        if (e.target && /^(INPUT|TEXTAREA|SELECT)$/i.test(e.target.tagName)) return;
        const key = (e.key || "").toLowerCase();
        if (key === "escape" || key === "p") {
          if (el.confirmNewGameOverlay && el.confirmNewGameOverlay.classList.contains("visible")) {
            closeConfirmNewGame(true);
            Sound.uiTap();
            return true;
          }
          const vsResOv = document.getElementById("vsResultOverlay");
          if (vsResOv && vsResOv.classList.contains("visible")) {
            if (typeof leaveVsRoom === "function") leaveVsRoom(true);
            navigateTo("home");
            Sound.uiTap();
            return true;
          }
          const vsOv = document.getElementById("vsOverlay");
          if (vsOv && vsOv.classList.contains("visible")) {
            if (typeof leaveVsRoom === "function") leaveVsRoom(true);
            Sound.uiTap();
            return true;
          }
          if (el.relicDetailOverlay && el.relicDetailOverlay.classList.contains("visible")) { closeRelicDetailModal(); return; }
          if (el.codexOverlay && el.codexOverlay.classList.contains("visible")) { closeCodex(); return; }
          if (el.inventoryOverlay && el.inventoryOverlay.classList.contains("visible")) { closeInventoryModal(); return; }
          if (el.achievementsOverlay && el.achievementsOverlay.classList.contains("visible")) { el.achievementsOverlay.classList.remove("visible"); return; }
          if (el.dailyCalendarOverlay && el.dailyCalendarOverlay.classList.contains("visible")) { el.dailyCalendarOverlay.classList.remove("visible"); return; }
          if (appState.activeScreen === "game") {
            if (game.status === "playing") openPause();
            else if (game.status === "paused") closePause();
          }
          return;
        }
        if (appState.activeScreen !== "game" || game.status !== "playing") return;
        if (key === "f") {
          Sound.uiTap();
          setMode(game.mode === "flag" ? "dig" : "flag");
        } else if (key === "h") {
          Sound.unlock();
          useLogicalHint();
        }
      });

      if (el.btnCloseRelicDetail) el.btnCloseRelicDetail.addEventListener("click", () => { Sound.uiTap(); closeRelicDetailModal(); });
      if (el.relicDetailOverlay) el.relicDetailOverlay.addEventListener("click", (e) => { if (e.target === el.relicDetailOverlay) closeRelicDetailModal(); });

      if (el.btnDailyCalShare) {
        el.btnDailyCalShare.addEventListener("click", () => {
          Sound.uiTap();
          const key = getTodayKey();
          const rec = save.daily && save.daily[key];
          if (!rec || !rec.won) {
            showToast(t("shareDailyNone"));
            return;
          }
          const stars = "★".repeat(Math.max(1, Math.min(3, rec.stars || 1)));
          const msg = `MineGram #${key} · ${formatTime(rec.time || 0)} · ${stars}`;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(msg).then(() => showToast(t("shareDailyCopied"))).catch(() => showToast(msg));
          } else {
            showToast(msg);
          }
        });
      }

      el.btnHomeHelp.addEventListener("click", () => {
        startInteractiveTutorial();
      });

      if (el.btnTutorialSkip) {
        el.btnTutorialSkip.addEventListener("click", () => {
          Sound.uiTap();
          if (typeof operatorState.onDismiss === "function") operatorState.onDismiss();
          else exitTutorial(false);
        });
      }
      if (el.btnTutorialNext) {
        el.btnTutorialNext.addEventListener("click", () => {
          Sound.uiTap();
          if (typeof operatorState.onPrimary === "function") operatorState.onPrimary();
        });
      }
      if (el.btnHomeTourNext) {
        el.btnHomeTourNext.addEventListener("click", () => {
          Sound.uiTap();
          advanceHomeTour();
        });
      }
      if (el.btnHomeTourSkip) {
        el.btnHomeTourSkip.addEventListener("click", () => {
          Sound.uiTap();
          endHomeTour();
        });
      }
      document.addEventListener("pointerdown", (e) => {
        if (!activeHintGuide || operatorState.mode !== "hint") return;
        if (el.tutorialDock && el.tutorialDock.contains(e.target)) return;
        if (el.btnHint && el.btnHint.contains(e.target)) return;
        if (el.boardGrid && el.boardGrid.contains(e.target)) return;
        clearHintGuide();
      });
      el.boardGrid.addEventListener("pointermove", (e) => {
        if (drag.active || e.pointerType === "touch") return;
        const hit = getCellCoordsFromPoint(e.clientX, e.clientY);
        if (hit) setDragHighlight(hit.r, hit.c);
        else clearDragHighlight();
      });
      el.boardGrid.addEventListener("pointerleave", () => {
        if (!drag.active) clearDragHighlight();
      });

      el.btnHomeSettings.addEventListener("click", () => {
        Sound.unlock();
        Sound.uiTap();
        openSettings();
      });

      // Game Screen
      el.btnGamePause.addEventListener("click", () => {
        Sound.unlock();
        Sound.uiTap();
        openPause();
      });

      el.btnGameSound.addEventListener("click", () => {
        save.settings.sound = !save.settings.sound;
        persistSave();
        applySettingsToDOM();
        if (save.settings.sound) {
          Sound.unlock();
          Sound.uiTap();
        }
      });

      el.btnCheckpoint.addEventListener("click", () => {
        buyCheckpoint(el.btnCheckpoint);
      });

      el.btnPauseCheckpoint.addEventListener("click", () => {
        buyCheckpoint(el.btnPauseCheckpoint);
      });

      el.btnHint.addEventListener("click", () => {
        Sound.unlock();
        useLogicalHint();
      });
      el.btnCloseHintGuide.addEventListener("click", () => {
        Sound.uiTap();
        clearHintGuide();
      });

      el.btnGameSettings.addEventListener("click", () => {
        Sound.unlock();
        Sound.uiTap();
        openSettings();
      });

      el.btnModeDig.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        Sound.unlock();
        setMode("dig");
      });

      el.btnModeFlag.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        Sound.unlock();
        setMode("flag");
      });

      // Unified Pointer Events for Board Tap & Paint / Drag-to-Fill
      el.boardGrid.addEventListener("contextmenu", (e) => e.preventDefault());

      el.boardGrid.addEventListener("pointerdown", (e) => {
        if (game.status !== "playing") {
          cancelDrag();
          return;
        }
        // Clear any stale drag state left over from a missed pointerup/pointercancel
        if (drag.active && drag.pointerId !== e.pointerId) {
          cancelDrag();
        }
        if (e.button === 2) e.preventDefault();
        else if (e.button !== 0 && e.pointerType === "mouse") return;

        const cell = e.target && e.target.closest ? e.target.closest(".cell") : null;
        if (!cell || !el.boardGrid.contains(cell)) return;

        Sound.unlock();
        const r = Number(cell.dataset.r);
        const c = Number(cell.dataset.c);
        if (Number.isNaN(r) || Number.isNaN(c)) return;

        const actionMode = e.button === 2 ? "flag" : game.mode;
        const st = game.cells[r][c];

        // Start drag-to-fill only when beginning on an actionable cell
        if (actionMode === "flag") {
          if (st !== "hidden" && st !== "flagged") return;
          e.preventDefault();
          drag.active = true;
          drag.pointerId = e.pointerId;
          drag.actionMode = "flag";
          drag.flagIntent = st === "hidden" ? "add" : "remove";
          drag.lastCellKey = `${r},${c}`;
          cacheDragGridMetrics();
          setDragHighlight(r, c);
          handleCellAction(r, c, "flag", { flagIntent: drag.flagIntent });
        } else {
          if (st !== "hidden") return;
          e.preventDefault();
          drag.active = true;
          drag.pointerId = e.pointerId;
          drag.actionMode = "dig";
          drag.flagIntent = null;
          drag.digCount = 0;
          drag.lastDigR = -1;
          drag.lastDigC = -1;
          drag.lastCellKey = `${r},${c}`;
          cacheDragGridMetrics();
          setDragHighlight(r, c);
          handleCellAction(r, c, "dig", { isDrag: false });
        }
      });

      window.addEventListener("pointermove", (e) => {
        if (!drag.active || e.pointerId !== drag.pointerId) return;
        if (e.cancelable) e.preventDefault();
        if (game.status !== "playing") {
          cancelDrag();
          return;
        }
        const hit = getCellCoordsFromPoint(e.clientX, e.clientY);
        if (!hit) return;
        const key = `${hit.r},${hit.c}`;
        if (key === drag.lastCellKey) return;

        drag.lastCellKey = key;
        setDragHighlight(hit.r, hit.c);

        if (drag.actionMode === "flag") {
          handleCellAction(hit.r, hit.c, "flag", { flagIntent: drag.flagIntent, isDrag: true });
        } else if (drag.actionMode === "dig") {
          handleCellAction(hit.r, hit.c, "dig", { isDrag: true });
        }
      });

      const handlePointerEnd = (e) => {
        if (drag.active && (e.pointerId === undefined || e.pointerId === drag.pointerId)) {
          cancelDrag(true);
        }
      };
      window.addEventListener("pointerup", handlePointerEnd);
      window.addEventListener("pointercancel", handlePointerEnd);
      window.addEventListener("touchend", cancelDrag, { passive: true });
      window.addEventListener("touchcancel", cancelDrag, { passive: true });
      el.boardGrid.addEventListener("mouseleave", () => {
        if (drag.active) cancelDrag();
      });
      window.addEventListener("blur", cancelDrag);
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) cancelDrag();
      });

      // Pause Modal
      el.btnClosePause.addEventListener("click", () => { Sound.uiTap(); closePause(); });
      el.btnResume.addEventListener("click", () => { Sound.uiTap(); closePause(); });
      el.btnPauseRestart.addEventListener("click", () => {
        Sound.uiTap();
        openConfirmNewGame(() => restartCurrentGame(), true);
      });
      el.btnPauseHome.addEventListener("click", () => {
        Sound.uiTap();
        el.pauseOverlay.classList.remove("visible");
        navigateTo("home");
      });

      // End Modal & Inspect Banner
      el.btnEndPrimary.addEventListener("click", () => { Sound.uiTap(); handleEndPrimaryAction(); });
      el.btnBannerAction.addEventListener("click", () => { Sound.uiTap(); handleEndPrimaryAction(); });
      el.btnInspectBoard.addEventListener("click", () => {
        Sound.uiTap();
        el.endOverlay.classList.remove("visible");
        el.resultBanner.classList.add("visible");
      });
      el.btnEndHome.addEventListener("click", () => {
        Sound.uiTap();
        el.endOverlay.classList.remove("visible");
        navigateTo("home");
      });

      // Reward Draft Modal Buttons
      el.btnRewardReroll.addEventListener("click", () => {
        if ((game.run.floorRerollsLeft || 0) <= 0) return;
        Sound.unlock();
        Sound.hint();
        vibrate(15);
        game.run.floorRerollsLeft--;
        showRewardDraftModal(null, true);
      });
      el.btnRewardInspect.addEventListener("click", () => {
        Sound.uiTap();
        el.rewardOverlay.classList.remove("visible");
        el.resultBanner.classList.add("visible");
      });
      el.btnRewardHome.addEventListener("click", () => {
        Sound.uiTap();
        el.rewardOverlay.classList.remove("visible");
        navigateTo("home");
      });

      // Settings Sheet
      el.btnCloseSettings.addEventListener("click", () => { Sound.uiTap(); closeSettings(); });
      el.settingsOverlay.addEventListener("click", (e) => {
        if (e.target === el.settingsOverlay) closeSettings();
      });

      function bindToggle(button, key) {
        button.addEventListener("click", () => {
          save.settings[key] = !save.settings[key];
          persistSave();
          applySettingsToDOM();
          Sound.unlock();
          Sound.uiTap();
        });
      }

      bindToggle(el.toggleSound, "sound");
      bindToggle(el.toggleHaptics, "haptics");
      bindToggle(el.toggleAutoClue, "autoClue");
      bindToggle(el.toggleTimer, "showTimer");
      bindToggle(el.toggleBgEffects, "bgEffects");
      if (el.toggleColorBlind) bindToggle(el.toggleColorBlind, "colorBlind");

      el.fontSizeBtns.forEach(btn => {
        btn.addEventListener("click", () => {
          const next = btn.dataset.fontPick === "sm" || btn.dataset.fontPick === "lg" ? btn.dataset.fontPick : "md";
          if (save.settings.fontSize === next) return;
          save.settings.fontSize = next;
          persistSave();
          applySettingsToDOM();
          Sound.unlock();
          Sound.uiTap();
        });
      });

      el.sliderVolume.addEventListener("input", () => {
        save.settings.volume = Number(el.sliderVolume.value);
        el.volumePct.textContent = `${save.settings.volume}%`;
        persistSave();
      });
      el.sliderVolume.addEventListener("change", () => Sound.uiTap());

      el.langBtns.forEach(btn => {
        btn.addEventListener("click", () => {
          const nextLang = btn.dataset.langPick === "tr" ? "tr" : "en";
          if (save.settings.lang === nextLang) return;
          save.settings.lang = nextLang;
          persistSave();
          applyLanguage();
          if (typeof renderTutorialStep === "function" && tutorialState.active) renderTutorialStep();
          Sound.unlock();
          Sound.uiTap();
        });
      });

      el.themeSwatches.forEach(btn => {
        btn.addEventListener("click", () => {
          save.settings.theme = btn.dataset.themePick;
          persistSave();
          applySettingsToDOM();
          Sound.uiTap();
        });
      });

      // Stats & Help Overlays
      el.btnCloseStats.addEventListener("click", () => { Sound.uiTap(); el.statsOverlay.classList.remove("visible"); });
      el.statsOverlay.addEventListener("click", (e) => {
        if (e.target === el.statsOverlay) el.statsOverlay.classList.remove("visible");
      });

      if (el.btnPauseHelp) {
        el.btnPauseHelp.addEventListener("click", () => {
          startInteractiveTutorial();
        });
      }
      const closeHelpModal = () => {
        Sound.uiTap();
        el.helpOverlay.classList.remove("visible");
        markTutorialSeen();
        if (appState.activeScreen === "game" && game.status === "paused" && el.pauseOverlay && !el.pauseOverlay.classList.contains("visible")) {
          el.pauseOverlay.classList.add("visible");
          if (el.boardFrame) el.boardFrame.classList.add("paused-blur");
        }
      };
      el.btnCloseHelp.addEventListener("click", closeHelpModal);
      el.btnHelpX.addEventListener("click", closeHelpModal);
      el.helpOverlay.addEventListener("click", (e) => {
        if (e.target === el.helpOverlay) {
          el.helpOverlay.classList.remove("visible");
          markTutorialSeen();
        }
      });

      // PWA Install App Button (Smart isInstalled detection + native prompt + iOS Safari modal)
      const INSTALLED_FLAG_KEY = "mg_installed";
      let deferredPrompt = null;

      function isRunningStandalone() {
        return Boolean(
          (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
          window.navigator.standalone === true
        );
      }

      function isInstalled() {
        try {
          return localStorage.getItem(INSTALLED_FLAG_KEY) === "1";
        } catch {
          return false;
        }
      }

      function markInstalled(val) {
        try {
          if (val) localStorage.setItem(INSTALLED_FLAG_KEY, "1");
          else localStorage.removeItem(INSTALLED_FLAG_KEY);
        } catch {}
      }

      function updateInstallButton() {
        if (!el.btnInstallApp) return;
        if (isRunningStandalone()) {
          el.btnInstallApp.style.display = "none";
          el.btnInstallApp.classList.remove("visible");
          return;
        }
        el.btnInstallApp.style.display = "";
        el.btnInstallApp.classList.add("visible");
        if (el.installAppLabel) {
          el.installAppLabel.textContent = isInstalled() ? t("openAppBtn") : t("installAppBtn");
        }
      }

      window.addEventListener("beforeinstallprompt", (e) => {
        e.preventDefault();
        deferredPrompt = e;
        // Browser reports app is installable (e.g. uninstalled), reset stale installed flag
        if (isInstalled()) markInstalled(false);
        updateInstallButton();
      });

      window.addEventListener("appinstalled", () => {
        deferredPrompt = null;
        markInstalled(true);
        el.installOverlay.classList.remove("visible");
        updateInstallButton();
      });

      if (el.btnInstallApp) {
        el.btnInstallApp.addEventListener("click", async () => {
          Sound.unlock();
          Sound.uiTap();
          if (isInstalled() && !deferredPrompt) {
            showToast(t("toastAlreadyInstalled"), 3400);
            return;
          }
          if (deferredPrompt) {
            try {
              deferredPrompt.prompt();
              const choice = await deferredPrompt.userChoice;
              deferredPrompt = null;
              if (choice && choice.outcome === "accepted") {
                markInstalled(true);
                updateInstallButton();
              }
            } catch {
              deferredPrompt = null;
            }
            return;
          }
          el.installOverlay.classList.add("visible");
        });
      }

      el.btnCloseInstall.addEventListener("click", () => {
        Sound.uiTap();
        el.installOverlay.classList.remove("visible");
      });
      el.installOverlay.addEventListener("click", (e) => {
        if (e.target === el.installOverlay) el.installOverlay.classList.remove("visible");
      });
      updateInstallButton();

      // Desktop Keyboard Shortcuts
      window.addEventListener("keydown", (e) => {
        if (appState.activeScreen !== "game") return;
        if (e.key === "Escape") {
          if (game.status === "playing") openPause();
          else if (game.status === "paused") closePause();
        } else if (game.status === "playing") {
          if (e.key === "1" || e.key.toLowerCase() === "d") setMode("dig");
          else if (e.key === "2" || e.key.toLowerCase() === "f") setMode("flag");
          else if (e.key === " ") {
            e.preventDefault();
            setMode(game.mode === "dig" ? "flag" : "dig");
          } else if (e.key.toLowerCase() === "h") {
            useLogicalHint();
          }
        }
      });

      // Android Hardware / Gesture Back Button Handler (called from MainActivity.java)
      window.handleAndroidBack = function() {
        try {
          if (typeof homeTourState !== "undefined" && homeTourState.active) {
            closeHomeTour();
            Sound.uiTap();
            return true;
          }
          if (el.confirmNewGameOverlay && el.confirmNewGameOverlay.classList.contains("visible")) {
            closeConfirmNewGame(true);
            Sound.uiTap();
            return true;
          }
          const vsResOv = document.getElementById("vsResultOverlay");
          if (vsResOv && vsResOv.classList.contains("visible")) {
            if (typeof leaveVsRoom === "function") leaveVsRoom(true);
            navigateTo("home");
            Sound.uiTap();
            return true;
          }
          const vsOv = document.getElementById("vsOverlay");
          if (vsOv && vsOv.classList.contains("visible")) {
            if (typeof leaveVsRoom === "function") leaveVsRoom(true);
            Sound.uiTap();
            return true;
          }
          if (el.relicDetailOverlay && el.relicDetailOverlay.classList.contains("visible")) {
            el.relicDetailOverlay.classList.remove("visible");
            Sound.uiTap();
            return true;
          }
          if (el.inventoryOverlay && el.inventoryOverlay.classList.contains("visible")) {
            if (el.btnCloseInv) el.btnCloseInv.click();
            else el.inventoryOverlay.classList.remove("visible");
            return true;
          }
          const closableOverlays = [
            el.codexOverlay,
            el.achievementsOverlay,
            el.dailyCalendarOverlay,
            el.modeResumeOverlay,
            el.planetTransitionOverlay,
            el.settingsOverlay,
            el.statsOverlay,
            el.upgradesOverlay,
            el.planetsOverlay,
            el.helpOverlay,
            el.installOverlay
          ];
          for (const ov of closableOverlays) {
            if (ov && ov.classList.contains("visible")) {
              ov.classList.remove("visible");
              Sound.uiTap();
              return true;
            }
          }
          if (el.pauseOverlay && el.pauseOverlay.classList.contains("visible")) {
            closePause();
            return true;
          }
          if (
            (el.rewardOverlay && el.rewardOverlay.classList.contains("visible")) ||
            (el.eventOverlay && el.eventOverlay.classList.contains("visible")) ||
            (el.endOverlay && el.endOverlay.classList.contains("visible"))
          ) {
            return true;
          }
          if (appState.activeScreen === "game") {
            if (typeof tutorialState !== "undefined" && tutorialState.active) {
              exitTutorial(false);
              return true;
            }
            if (game.status === "playing") {
              openPause();
              return true;
            }
            navigateTo("home");
            return true;
          }
        } catch {}
        return false;
      };

      // Responsive Board & FX Canvas Sizing
      if (typeof ResizeObserver !== "undefined") {
        new ResizeObserver(() => {
          FX.resize();
          if (appState.activeScreen === "game") updateBoardSizing();
        }).observe(el.app);
        new ResizeObserver(() => {
          if (appState.activeScreen === "game") updateBoardSizing();
        }).observe(el.boardStage);
      }
      window.addEventListener("resize", () => {
        BgSwirl.resize();
        FX.resize();
        if (appState.activeScreen === "game") updateBoardSizing();
      });
      if (window.visualViewport) {
        window.visualViewport.addEventListener("resize", () => {
          BgSwirl.resize();
          FX.resize();
          if (appState.activeScreen === "game") updateBoardSizing();
        });
      }

      let playTimeLastMs = document.visibilityState === "visible" ? Date.now() : 0;
      let playTimeCarryMs = 0;

      function flushPlayTime(shouldPersist = false) {
        const now = Date.now();
        if (playTimeLastMs > 0) {
          const delta = now - playTimeLastMs;
          if (delta > 0) {
            playTimeCarryMs += Math.min(delta, 15000);
          }
          playTimeLastMs = document.visibilityState === "visible" ? now : 0;
        } else if (document.visibilityState === "visible") {
          playTimeLastMs = now;
        }
        const wholeSec = Math.floor(playTimeCarryMs / 1000);
        if (wholeSec > 0) {
          playTimeCarryMs -= wholeSec * 1000;
          if (!save.stats) save.stats = {};
          save.stats.totalPlaySeconds = (save.stats.totalPlaySeconds || 0) + wholeSec;
          if (shouldPersist) persistSave();
        }
      }

      setInterval(() => {
        if (document.visibilityState !== "visible") return;
        flushPlayTime(true);
        if (el.statsOverlay && el.statsOverlay.classList.contains("visible") && el.stTotalTime) {
          el.stTotalTime.textContent = formatTotalTime(save.stats.totalPlaySeconds || 0);
        }
      }, 5000);

      // Persist active run cleanly if user switches tabs or closes browser
      window.addEventListener("pagehide", () => {
        flushPlayTime(true);
        if (appState.activeScreen === "game" && game.status !== "lost") saveActiveRun();
      });
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") {
          flushPlayTime(true);
          playTimeLastMs = 0;
          if (appState.activeScreen === "game" && game.status !== "lost") saveActiveRun();
        } else {
          playTimeLastMs = Date.now();
        }
        BgSwirl.sync();
      });

      // Light / Dark Mode Switcher (persisted in localStorage 'mg_theme')
      const COLOR_MODE_KEY = "mg_theme";
      const themeColorMeta = document.querySelector('meta[name="theme-color"]');

      function getSavedColorMode() {
        try {
          return localStorage.getItem(COLOR_MODE_KEY) === "light" ? "light" : "dark";
        } catch {
          return "dark";
        }
      }

      function applyColorMode(mode, instantCanvas = false) {
        const isLight = mode === "light";
        document.documentElement.setAttribute("data-theme", isLight ? "light" : "dark");
        try {
          localStorage.setItem(COLOR_MODE_KEY, isLight ? "light" : "dark");
        } catch {}
        if (themeColorMeta) {
          themeColorMeta.setAttribute("content", isLight ? "#EAE6DF" : "#070b14");
        }
        if (el.btnThemeToggle) {
          el.btnThemeToggle.textContent = isLight ? "☀️" : "🌙";
        }
        BgSwirl.setLightMode(isLight, instantCanvas);
        if (game.puzzle) updateZoneAccent(game.run.floor);
      }

      if (el.btnThemeToggle) {
        el.btnThemeToggle.addEventListener("click", () => {
          Sound.unlock();
          Sound.uiTap();
          const curMode = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
          applyColorMode(curMode === "light" ? "dark" : "light", false);
        });
      }

      // Boot App: always start on Main Menu (never auto-launch into gameplay)
      applyColorMode(getSavedColorMode(), true);
      if (window.location && window.location.hostname && window.location.hostname.startsWith("10.")) {
        const pauseHost = document.querySelector("#pauseOverlay .pause-content") || document.querySelector("#pauseOverlay .stack-btns");
        if (pauseHost) {
          pauseHost.querySelectorAll("#pauseDevSection, .dev-planet-preview").forEach(n => n.remove());
          const devBox = document.createElement("div");
          devBox.id = "pauseDevSection";
          devBox.style.cssText = "width:100%; margin-top:10px; padding:10px; border-radius:12px; border:1px dashed rgba(34,211,238,0.48); background:rgba(8,20,34,0.78); display:flex; flex-direction:column; gap:8px; box-sizing:border-box;";

          const devTitle = document.createElement("div");
          devTitle.style.cssText = "font-size:10px; font-weight:900; letter-spacing:0.12em; color:#22d3ee;";
          devTitle.textContent = "DEV";

          const planetRow = document.createElement("div");
          planetRow.style.cssText = "display:flex; flex-wrap:wrap; gap:5px; justify-content:center;";
          PLANETS.forEach(planet => {
            const pBtn = document.createElement("button");
            pBtn.type = "button";
            pBtn.className = "dev-planet-preview-btn";
            pBtn.textContent = getPlanetCode(planet);
            pBtn.addEventListener("click", () => {
              Sound.uiTap();
              if (typeof setDevPlanetPreview === "function") setDevPlanetPreview(planet.id);
              planetRow.querySelectorAll(".dev-planet-preview-btn").forEach(b => b.classList.remove("active"));
              if (typeof getVisualPlanet === "function" && getVisualPlanet().id === planet.id) {
                pBtn.classList.add("active");
              }
            });
            planetRow.appendChild(pBtn);
          });

          const testElevBtn = document.createElement("button");
          testElevBtn.type = "button";
          testElevBtn.id = "btnPauseTestElevator";
          testElevBtn.className = "secondary-btn";
          testElevBtn.style.cssText = "width:100%; border-color: rgba(34, 211, 238, 0.5); color: #67e8f9; font-size: 12px; padding: 8px 10px;";
          testElevBtn.textContent = getLang() === "tr" ? "Asansör Efekti Test Et" : "Test Elevator FX";
          testElevBtn.addEventListener("click", () => {
            Sound.uiTap();
            if (typeof testElevatorTransition === "function") testElevatorTransition();
          });

          const goldRow = document.createElement("div");
          goldRow.style.cssText = "display:flex; gap:6px; width:100%;";

          const addRunGoldBtn = document.createElement("button");
          addRunGoldBtn.type = "button";
          addRunGoldBtn.id = "btnPauseDevRunGold";
          addRunGoldBtn.className = "secondary-btn";
          addRunGoldBtn.style.cssText = "flex:1; border-color: rgba(251, 191, 36, 0.5); color: #fde047; font-size: 12px; padding: 8px 6px;";
          addRunGoldBtn.textContent = getLang() === "tr" ? "+500 Koşu G" : "+500 Run G";
          addRunGoldBtn.addEventListener("click", () => {
            Sound.uiTap();
            if (game && game.run) {
              game.run.runGold = (game.run.runGold || 0) + 500;
              updateHUD();
              saveActiveRun();
              showToast("DEV: +500 Run G");
            }
          });

          const addBankGoldBtn = document.createElement("button");
          addBankGoldBtn.type = "button";
          addBankGoldBtn.id = "btnPauseDevBankGold";
          addBankGoldBtn.className = "secondary-btn";
          addBankGoldBtn.style.cssText = "flex:1; border-color: rgba(251, 191, 36, 0.5); color: #fde047; font-size: 12px; padding: 8px 6px;";
          addBankGoldBtn.textContent = getLang() === "tr" ? "+500 Kasa G" : "+500 Bank G";
          addBankGoldBtn.addEventListener("click", () => {
            Sound.uiTap();
            save.bankGold = (save.bankGold || 0) + 500;
            persistSave();
            updateHUD();
            renderHome();
            showToast("DEV: +500 Bank G");
          });

          goldRow.append(addRunGoldBtn, addBankGoldBtn);

          devBox.append(devTitle, planetRow, goldRow, testElevBtn);
          pauseHost.appendChild(devBox);
        }

        // Home screen quick DEV test bar (strictly 10.* local dev hosts only)
        const homeScreen = document.getElementById("screenHome");
        if (homeScreen && !document.getElementById("homeDevBar")) {
          const homeDev = document.createElement("div");
          homeDev.id = "homeDevBar";
          homeDev.style.cssText = "width:100%; margin-top:6px; padding:8px 10px; border-radius:12px; border:1px dashed rgba(34,211,238,0.45); background:rgba(8,20,34,0.8); display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:6px; box-sizing:border-box; flex-shrink:0;";

          const lbl = document.createElement("span");
          lbl.style.cssText = "font-size:10px; font-weight:900; letter-spacing:0.1em; color:#22d3ee;";
          lbl.textContent = "DEV:";
          homeDev.appendChild(lbl);

          const makeDevBtn = (text, onClick) => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "dev-planet-preview-btn";
            b.textContent = text;
            b.addEventListener("click", () => { Sound.uiTap(); onClick(); });
            return b;
          };

          homeDev.append(
            makeDevBtn(getLang() === "tr" ? "Hızlı Run (+500G)" : "Quick Run (+500G)", () => {
              startRoguelikeRun();
              game.run.runGold += 500;
              game.hintsLeft = Math.max(game.hintsLeft, 3);
              addShield(1);
              updateHUD();
              showToast("DEV: +500G · 3 Hint · 1/1 Shield");
            }),
            makeDevBtn(getLang() === "tr" ? "Kart Seçimi Test" : "Test Draft", () => {
              if (appState.activeScreen !== "game" || game.kind !== "roguelike") startRoguelikeRun();
              game.run.floor = 10;
              updateHUD();
              showRewardDraftModal();
            }),
            makeDevBtn(getLang() === "tr" ? "Sonsuz Rekor Aç" : "Unlock Endless", () => {
              markCampaignCompleted();
              renderHome();
              showToast("DEV: Endless Record unlocked!");
            }),
            makeDevBtn(getLang() === "tr" ? "Günlük CD Sıfırla" : "Reset Daily CD", () => {
              clearDailyCooldown();
              syncDailyCooldownUI();
              renderHome();
              showToast("DEV: Daily cooldown reset!");
            }),
            makeDevBtn(getLang() === "tr" ? "Ana Menü Tanıtımı" : "Home Tour", () => {
              startHomeTour();
              showToast("DEV: Home tour started");
            })
          );
          const homePlanetRow = document.createElement("div");
          homePlanetRow.style.cssText = "width:100%; display:flex; flex-wrap:wrap; gap:4px; justify-content:center; margin-top:2px;";
          PLANETS.forEach(planet => {
            const pBtn = makeDevBtn(getPlanetCode(planet), () => {
              if (typeof setDevPlanetPreview === "function") setDevPlanetPreview(planet.id);
              homePlanetRow.querySelectorAll(".dev-planet-preview-btn").forEach(b => b.classList.remove("active"));
              if (typeof getVisualPlanet === "function" && getVisualPlanet().id === planet.id) {
                pBtn.classList.add("active");
              }
              renderHome();
              showToast("DEV: " + getPlanetCode(planet));
            });
            homePlanetRow.appendChild(pBtn);
          });
          homeDev.appendChild(homePlanetRow);
          homeScreen.appendChild(homeDev);
        }
      }
      BgSwirl.resize();
      BgSwirl.start();
      FX.resize();
      applySettingsToDOM();
      applyLanguage();
      navigateTo("home");
      if (!hasSeenTutorial()) {
        startInteractiveTutorial();
      } else if (!hasSeenHomeTour()) {
        startHomeTour();
      }

      // PWA Service Worker registration (relative path for GitHub Pages compatibility)
      if ("serviceWorker" in navigator) {
        window.addEventListener("load", () => {
          navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(() => {});
        });
      }
