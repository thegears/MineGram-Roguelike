"use strict";

      /* =========================================================
         INTERNATIONALIZATION (i18n — EN default, TR)
         ========================================================= */
      const I18N = {
        en: {
          pageTitle: "MineGram — Nonogram × Minesweeper",
          tagline: "Minesweeper × Nonogram",
          bestFloorPill: "Best Sec {n}",
          streak: "{n} Streak",
          enterDungeon: "DEPLOY: AQUA-01",
          enterDungeonSub: "Sector 01/30 · {s} Defusal Terminal",
          continueRun: "RESUME MISSION",
          continueRunSub: "{p} · Sec {f}/30 · ♥ {l}/{m} · 🛡 {sh} · {g}G",
          newGameBtn: "New Mission (Sector 01)",
          modeResumeTitle: "SAVED SESSION DETECTED",
          freePlayResumeSub: "FREE PLAY · IN PROGRESS",
          dailyResumeSub: "DAILY PUZZLE · IN PROGRESS",
          freePlayResumeDesc: "An unfinished Free Play board is saved. Resume it, or start a new {size} board.",
          dailyResumeDesc: "Today's Daily Puzzle is unfinished. Resume it, or start today's puzzle over.",
          modeContinue: "Continue",
          modeNewGame: "New Game",
          navPlanets: "Planets",
          planetsPanelSub: "SECTOR MAP · TARGET PLANETS",
          planetsTitle: "Expedition Route",
          planetComingSoon: "COMING SOON",
          planetDeploy: "DEPLOY / PLAY",
          planetResume: "RESUME MISSION",
          planetRescued: "RESCUED",
          planetSkippedRescued: "SKIPPED · RESCUED",
          planetNextBtn: "NEXT PLANET",
          planetSavedDescNext: "FINAL MINE DISARMED — {code} is safe! Next target: {next}. Your Run Gold, hints and cards carry over.",
          expeditionCompleteTitle: "ALL PLANETS RESCUED",
          expeditionCompleteDesc: "Every final mine is disarmed — AQUA-01, DESERT-02, BIO-03, VOLKAN-04 and CYBER-05 are safe. {g}G transferred to your vault.",
          newExpedition: "New Expedition (AQUA-01)",
          planetActive: "ACTIVE",
          planetNext: "NEXT",
          planetLocked: "LOCKED",
          planetContinue: "CONTINUE",
          planetToastEntered: "Entering {code} · {name}",
          diffEasy: "CHILL",
          diffMedium: "MEDIUM",
          diffHard: "HARD",
          diffExtreme: "EXTREME",
          planetAquaName: "Ocean Planet",
          planetAquaTheme: "Oceanic Trench · 30 Sectors",
          planetDesertName: "Desert Planet",
          planetDesertTheme: "Dune Terminal · 30 Sectors",
          planetBioName: "Toxic Biosphere",
          planetBioTheme: "Emerald Spores · 30 Sectors",
          planetVolkanName: "Volcano Planet",
          planetVolkanTheme: "Magma Caldera · 30 Sectors",
          planetCyberName: "Cyber Planet",
          planetCyberTheme: "Neon Grid · 30 Sectors",
          upgradesCardSub: "Lv {cur}/{max} · Bonuses",
          dailyPuzzle: "Daily Puzzle",
          badgeNew: "NEW",
          endlessMode: "Free Play",
          endlessSub: "Infinite solvable",
          navUpgrades: "Upgrades",
          navStats: "Stats",
          navHelp: "How to Play",
          navSettings: "Settings",
          installAppBtn: "Install App",
          openAppBtn: "Open App",
          toastAlreadyInstalled: "App is already installed — launch it from the MineGram icon on your home screen.",
          installModalTitle: "Install MineGram",
          installIosDesc: "Tap the Share icon (↑) in Safari and select 'Add to Home Screen'.",
          upgradesPanelSub: "TERMINAL · PERMANENT UPGRADES",
          upgradesTitle: "Permanent Upgrades",
          runGoldLabel: "Run Gold",
          bankGoldLabel: "Vault Gold",
          runGoldTransferNote: "Run Gold is separate from your vault and transfers when this run ends: {g}G.",
          upgMaxHpTitle: "Max Life",
          upgMaxHpDesc: "+1 Max HP at the start of every run.",
          upgShieldTitle: "Starting Shield",
          upgShieldDesc: "Start every run with a single Shield. Maximum capacity: 1.",
          upgHintTitle: "Starting Hint",
          upgHintDesc: "+1 Starting Hint at the start of every run (carries across floors).",
          upgGoldTitle: "Gold Multiplier",
          upgGoldDesc: "+10% Run Gold per level, capped at +30%.",
          upgSkipAquaTitle: "AQUA-01 Skip / Quick Start",
          upgSkipAquaDesc: "Start new expeditions on DESERT-02. Get 3 hints and +250 base Run Gold once.",
          upgSkipAquaLocked: "Complete AQUA-01 once to unlock this upgrade.",
          upgSkipAquaEnabled: "ON",
          upgSkipAquaDisabled: "OFF",
          upgLocked: "LOCKED",
          upgSkipAquaOnToast: "AQUA-01 Skip enabled for new runs.",
          upgSkipAquaOffToast: "AQUA-01 Skip disabled. New runs start on AQUA-01.",
          upgMaxed: "MAX",
          upgLevel: "Lv {cur}/{max}",
          toastUpgBought: "{name} upgraded!",
          toastNotEnoughGold: "Not enough Gold! ({cost}G needed)",
          cpShort: "CP {cost}G",
          cpSavedShort: "CP F{f}",
          cpUsedShort: "CP Used",
          cpBtnBuy: "Buy Checkpoint · Floor {f} ({cost}G)",
          cpBtnSaved: "Checkpoint Active · Floor {f}",
          cpBtnReplace: "Replace Checkpoint · Floor {f} ({cost}G)",
          cpBtnUsed: "Checkpoint Used This Run",
          toastCpSaved: "Checkpoint saved at Floor {f}! (-{cost}G)",
          toastCpReplaced: "Checkpoint moved to Floor {f}. (-{cost}G)",
          toastCpAlready: "Checkpoint already set at Floor {f}",
          toastCpUsed: "Checkpoint already used in this run",
          cpRespawnTitle: "Checkpoint Saved You!",
          cpRespawnDesc: "You fell on Floor {died}, but your Checkpoint returns you to Floor {cp} (1-time use).",
          cpRespawnBtn: "Respawn at Floor {cp}",
          cpRespawnBanner: "Checkpoint · Respawn Floor {cp}",
          toastHintBought: "Hint bought (-{cost}G from Run Gold) · {msg}",
          toastHintNoGold: "Not enough Run Gold for Hint! ({cost}G needed)",
          toastHintUsed: "Hint ready. Follow the highlighted clue and tiles.",
          hintWhyZero: "{lineName} {line} clue is 0, so every covered tile in that line is safe.",
          hintWhyLineMine: "{lineName} {line} clue {clue} has only {remaining} covered tiles left; they must be mines.",
          hintWhyOverlap: "The possible mine-block placements in {lineName} {line} overlap; highlighted tiles are forced mines.",
          hintWhyOverlapSingle: "The {clue}-mine block in {lineName} {line} can shift from either end; their overlap is forced mine.",
          hintWhyLineSafe: "The remaining patterns for {lineName} {line} leave this square safe.",
          hintWhyNeighborMine: "This open {value} has exactly {remaining} mines left among {unknown} covered neighbors; they are mines.",
          hintWhyNeighborSafe: "The open {value} already has all its mines flagged; its other covered neighbors are safe.",
          hintWhyWrongFlag: "This flag is on a safe tile. Remove it manually, then compare the nearby clues again.",
          hintWhyFallback: "Try the highlighted tile and compare it with the nearest row or column clue.",
          hintBoardRow: "row",
          hintBoardColumn: "column",
          hintGuideClose: "Close hint",
          hintBuyTitle: "Buy Hint with Run Gold ({cost}G)",
          hintUseTitle: "Use Hint ({n} left)",
          floorLabel: "Sec {n}",
          sectorOfTotal: "SECTOR {n}/{t}",
          sectorTitleCard: "SECTOR {n} · {p}",
          regionSurface: "SURFACE",
          regionMid: "MID-DEPTH",
          regionCore: "CORE",
          regionEndless: "ABYSS ∞",
          disarmedStamp: "DISARMED",
          planetSavedTitle: "PLANET SAVED!",
          planetSavedDesc: "FINAL MINE DISARMED — {code} ({t}/{t}) is safe! {g}G transferred to your vault.",
          planetSavedContinue: "Continue Endless (Sector 31+)",
          tagDungeon: "{p} · DEFUSAL TERMINAL",
          tagDaily: "DAILY PUZZLE",
          tagEndless: "FREE PLAY",
          modeDig: "DIG",
          modeDigSub: "Pickaxe",
          modeFlag: "FLAG",
          modeFlagSub: "Mark Mine",
          comboBadge: "×{n} COMBO",
          comboFloat: "×{n}!",
          floatClear: "CLEAR!",
          floatShield: "-1 Shield",
          floatLife: "-1 Life",
          floatDodge: "Dodged!",
          floatGold50: "+Run Gold!",
          toastNoHints: "No hints left on this floor",
          toastWrongFlag: "Hint: Removed wrong flag!",
          toastHintMine: "Hint: A mine is certain. Mark it yourself.",
          toastHintSafe: "Hint: This covered tile is safe. Open it yourself.",
          reasonRow: "Row clue",
          reasonCol: "Column clue",
          reasonNeighbor: "Neighbor count",
          reasonSafe: "Safe cell",
          toastDodged: "Trap Disarmer! Avoided damage!",
          toastShieldBreak: "Shield shattered! Life protected.",
          toastFastDig: "Fast Dig: +2 base Gold/cell",
          toastScannerOpen: "Scanner: {n} safe corners highlighted",
          toastScannerMines: "Scanner: No safe corners highlighted",
          toastObserver: "Observer: Mines highlighted in row {rows}",
          toastRadar: "Radar: {n} safe cells highlighted",
          toastMinesHighlighted: "Mine locations highlighted: {n}",
          rerollFree: "Reroll ({n} Free)",
          toastKevlar: "Kevlar Vest! +{n} Shield, +{g}G overflow.",
          toastScavenger: "Scavenger: +{g}G",
          toastEagleEye: "Eagle Eye: {n} safe cell highlighted",
          toastMapScrap: "Map Scrap: {n} safe corner(s) highlighted",
          toastSafeZone: "Safe Zone! Clean 0-area revealed!",
          toastShieldsmith: "Shieldsmith! +{n} Shield, +{g}G overflow.",
          toastOverdrive: "Overdrive! {n} safe cell highlighted",
          toastGoldenAge: "Golden Age: +{g}G",
          toastXray: "X-Ray Lens: one mine location highlighted.",
          toastOracle: "Oracle Lens: a safe cell and a mine highlighted.",
          toastAegis: "Aegis Core: Shield restored.",
          toastSteadyHand: "Steady Hand: mine hit absorbed.",
          toastComboAnchor: "Combo Anchor: kept {n} combo!",
          toastHalvingBrace: "Halving Brace: kept {n} combo!",
          toastShatterSignal: "Shatter Signal: +1 free Hint!",
          toastMirageBuffer: "Mirage Buffer: mine hit absorbed! (Combo halved)",
          toastPulseScanner: "Pulse Scanner: safe cell highlighted.",
          toastCouponUsed: "Discount Coupon: -20% applied!",
          toastEchoPing: "Echo Ping: -15G first Hint discount!",
          toastSalvageLedger: "Salvage Ledger: +{g}G (no hints used)!",
          toastAmberChip: "Amber Chip: +{g}G sector bonus!",
          toastRiskMeter: "Risk Meter: +1 bonus combo!",
          toastMomentumCoil: "Momentum Coil: +2 bonus combo!",
          planetModAqua: "AQUA · Balanced Rhythm",
          planetModDesert: "DESERT · Tactical Dense Clues",
          planetModBio: "BIO · Bioluminescent Sector",
          planetModVolkan: "VOLCANO · High-Stakes Combo",
          planetModCyber: "CYBER · Symmetric Grid & Digital SFX",
          miniBossTag: "⚠ MINI-BOSS · SECTOR {f}",
          miniBossClear: "Mini-Boss cleared! +{g}G & upgraded draft!",
          navAchievements: "Badges",
          achTitle: "Achievements",
          achPanelSub: "TERMINAL · PRESTIGE BADGES",
          achProgress: "{cur}/{max} Unlocked",
          achUnlockedToast: "Badge Unlocked: {name}",
          navInventory: "Relics",
          invTitle: "Active Relics",
          invPanelSub: "TERMINAL · CURRENT RUN LOADOUT",
          invEmpty: "No relics collected yet. Clear every 3rd sector to draft one!",
          invStatPlanet: "Planet",
          invStatSector: "Sector",
          invStatCombo: "Max Combo",
          invStatHints: "Hints Used",
          invStatDamage: "Hits Taken",
          dailyCalTitle: "Daily Log",
          dailyCalSub: "TERMINAL · 14-DAY HISTORY",
          dailyCalStreak: "Streak",
          dailyCalWins: "Total Wins",
          dailyCalBest: "Best Time",
          dailyCalPlayBtn: "Play Today",
          dailyFailTitle: "Daily Challenge Failed!",
          dailyWinTitle: "Daily Challenge Cleared!",
          dailyWinDesc: "You solved today's {date} puzzle.",
          dailyWinBanner: "Daily Cleared!",
          freePlayFailTitle: "Board Failed!",
          freePlayFailDesc: "You hit a mine. Start a fresh board of the same size.",
          freePlayRetryBtn: "New Board",
          dailyFailDesc: "You hit a mine on today's puzzle. Retry unlocks in {time}.",
          dailyFailBanner: "Daily Failed",
          dailyCooldownBtn: "Retry in {time}",
          dailyRetryBtn: "Retry Daily",
          dailyCooldownToast: "Daily Challenge on cooldown ({time} left).",
          dailyCalViewBtn: "Log",
          dailyCalDone: "Done",
          ptSub: "TRANSIT · SECTOR 30 CLEARED",
          ptTitle: "{from} → {to}",
          ptContinue: "Continue",
          ptTime: "Time",
          ptCombo: "Max Combo",
          ptRelics: "Relics",
          ptDamage: "Hits",
          endlessRecTitle: "Endless Record",
          endlessRecSub: "Scaling challenge · Prestige only",
          endlessRecBest: "Best Floor {n}",
          endlessRecBadge: "REC {n}",
          endlessRecTag: "ENDLESS RECORD · FLOOR {f}",
          parTimeBonus: "FAST! Under {s}s (+{g}G)",
          codexBtn: "Codex",
          codexTitle: "Relic Codex",
          codexProgress: "{cur}/{max} Discovered",
          codexLocked: "Undiscovered",
          codexFilterAll: "All",
          copyRunSummaryBtn: "Copy Run Summary",
          copyRunSummaryDone: "Run summary copied!",
          eventSub: "TERMINAL · SECTOR EVENT",
          eventTitle: "Supply Choice",
          eventSafeBtn: "Safe Kit (+1 Hint / Shield)",
          eventGoldBtn: "Salvage (+{g} base G)",
          eventDoneSafeHint: "Supply Kit: +1 Free Hint!",
          eventDoneSafeShield: "Supply Kit: Shield Restored (1/1)!",
          eventDoneGold: "Salvage collected: +{g}G!",
          shareDailyBtn: "Copy Result",
          shareDailyCopied: "Daily result copied!",
          shareDailyNone: "Win today's Daily first to copy!",
          dailyModNone: "Classic Rules",
          dailyModHint: "Daily Mod: -20% Hint Cost",
          dailyModCombo: "Daily Mod: +1G on 5+ Combo",
          dailyModSharp: "Daily Mod: Sharp Focus",
          tutSkip: "Skip / Exit",
          tutNext: "Next",
          homeTourNext: "Next",
          homeTourDone: "Got it",
          homeTourSkip: "Skip",
          homeTourStep1: "Hit Play and you're straight into the action! Want to tweak things first? Planets and permanent Upgrades are right here too.",
          homeTourStep2: "Here's where the fun changes up — 1v1 VS, Daily Puzzle, Free Play and Endless Record. Pick whatever fits your mood!",
          homeTourStep3: "Curious about your progress? Stats, badges and codex live right here. And if you want to tweak settings, this is the spot.",
          tutDone: "Finish",
          tutStep1: "Goal: open all safe cells without hitting mines! Tap the glowing safe cell to start.",
          tutStep2: "Don't be afraid! Press and slide (Sweep) across the glowing safe row. Flagged cells are never dug, and sweeping 4+ cells gives a bonus!",
          tutStep3: "Minesweeper rule: a number inside a cell tells how many mines touch its 8 neighbors. '1' means exactly 1 mine is nearby.",
          tutStep4: "Mark suspected mines with a Flag (switch to Flag mode below). You can also slide to flag multiple! Flag the glowing cell.",
          tutStep5: "Nonogram rule: numbers on the top and left show groups of mines in that row/column. '2' means 2 mines side by side.",
          tutStep6: "Now flag the 2 side-by-side mines on the glowing bottom row (try dragging across both in Flag mode!). Matching the clue dims it with a ✓.",
          tutStep7: "Lives & Shield: hitting a mine costs 1 Life, unless your Shield (max 1/1) absorbs it. Stuck? Hint highlights a logical move.",
          tutStep8: "Roguelike loop: clear each sector to pick 1 of 3 relic cards! Spend Run Gold on Hints or a Checkpoint to keep progress safe.",
          tutStep9: "5 planets (AQUA → CYBER) await! When a Run ends, leftover Run Gold banks for permanent upgrades. Ready to deploy!",
          tutDoneToast: "Training complete! Ready to deploy.",
          tutMineWarn: "Careful! That's a mine — switch to Flag mode to mark it!",
          confirmNewGameSub: "CONFIRM · RESET PROGRESS",
          confirmNewGameTitle: "Start New Game?",
          confirmNewGameBody: "Your current run progress will be lost. Are you sure you want to start from Floor 1?",
          confirmNewGameYes: "Yes, Start New Game",
          confirmNewGameNo: "Cancel",
          freePlayConfirmSub: "FREE PLAY · NEW BOARD",
          freePlayConfirmTitle: "Start a New Board?",
          freePlayConfirmBody: "Your current board will be reset. Start a new Free Play board with the same size?",
          freePlayConfirmYes: "Yes, New Board",
          vsEntryTitle: "1v1 VS Mode",
          vsEntrySub: "Race a friend · Live bar",
          vsTitle: "1v1 Online VS",
          vsSub: "ROOM CODE · SAME BOARD RACE",
          vsNickLabel: "Nickname (optional)",
          vsNickPlaceholder: "Player",
          vsSizeLabel: "Board Size",
          vsLivesLabel: "Lives",
          homeTabCampaign: "Campaign",
          homeTabModes: "Modes",
          homeTabVs: "1v1 VS",
          homeTabArena: "Arena",
          homeTabOnline: "Online",
          homeTabProfile: "Profile",
          settingsTabGeneral: "General",
          settingsTabAudio: "Audio",
          settingsTabGameplay: "Gameplay",
          vsTabHint1: "Same Board Seed",
          vsTabHint2: "5×5 – 9×15",
          vsTabHint3: "1–5 Lives",
          vsCreateBtn: "Create Room",
          vsJoinLabel: "Join with Code",
          vsCodePlaceholder: "A1234",
          vsJoinBtn: "Join",
          vsWaitTitle: "Room Ready",
          vsCopyBtn: "Copy Code",
          vsCancelWait: "Cancel",
          vsCodeCopied: "Room code copied!",
          vsConnecting: "Connecting...",
          vsWaitingOpp: "Waiting for opponent to join...",
          vsJoining: "Joining room...",
          vsInvalidCode: "Enter a valid code (e.g. A1234 or F1234)",
          vsRoomNotFound: "Room not found or timed out.",
          vsConnError: "Could not connect to server.",
          vsDisconnected: "Connection lost.",
          vsOppLeft: "Opponent left the room.",
          vsYou: "You",
          vsOpp: "Opponent",
          vsLeading: "LEADING",
          vsBehind: "BEHIND",
          vsTied: "TIED",
          vsWinTitle: "YOU WON!",
          vsLoseTitle: "YOU LOST",
          vsReasonSelfWon: "You cleared the board first!",
          vsReasonOppWon: "Your opponent finished first.",
          vsReasonSelfOut: "You ran out of lives.",
          vsReasonOppOut: "Your opponent ran out of lives!",
          vsReasonOppLeft: "Your opponent left the match.",
          vsRematch: "Rematch",
          vsRematchAccept: "Accept Rematch ✓",
          vsRematchWait: "Waiting for opponent...",
          vsLeave: "Main Menu",
          hintGotIt: "Got it",
          hintOpTag: "HINT · TACTICAL AI",
          toastPrismScan: "Prism Lens: {n} confirmed mine(s) highlighted",
          toastPrismNoCertain: "Prism Lens: this clue does not confirm hidden mines",
          toastPrismNoRoom: "Prism Lens: no assist capacity remains on this floor",
          prismRowAria: "Scan row {n} with Prism Lens",
          prismColAria: "Scan column {n} with Prism Lens",
          floatXray: "X-Ray!",
          floatKevlar: "+1 Shield!",
          phoenixTitle: "Phoenix Feather!",
          phoenixDesc: "Revive on Floor {f} with 1 Life and 1 Shield without using your Checkpoint!",
          phoenixBtn: "Revive on Floor {f}",
          phoenixBanner: "Phoenix · Revive Floor {f}",
          rewardTitle: "Floor {f} Cleared!",
          rewardDesc: "Run balance: {g}G · Pick 1 card for Floor {next}.",
          rarityCommon: "Common",
          rarityRare: "Rare",
          rarityEpic: "Epic",
          rarityLegendary: "Legendary",
          rarityMythic: "Mythic",
          inspectBoard: "Inspect Board",
          mainMenu: "Main Menu",
          pickCard: "Pick Card",
          newRun: "New Run",
          newRunFloor1: "New Run (Floor 1)",
          bannerCleared: "Floor {f} cleared · Run Gold {g}G",
          bannerGameOver: "Floor {f} · Game Over",
          gameOverTitle: "Fell on Floor {f}!",
          gameOverDesc: "Run ended. {g}G transferred to your vault.",
          statTime: "Time",
          statFloor: "Floor",
          statGold: "Gold",
          pauseTitle: "Game Paused",
          pausePanelSub: "SYSTEM PANEL · GAME PAUSED",
          pauseSub: "{title} · Time {time}",
          btnResume: "Resume",
          btnPauseRestart: "New Game (Floor 1)",
          settingsTitle: "Settings",
          settingsPanelSub: "SYSTEM PANEL · PREFERENCES",
          settingsGroupLanguage: "Language",
          settingsGroupAudio: "Sound & Haptics",
          settingsGroupGameplay: "Gameplay",
          settingsGroupAppearance: "Appearance",
          settingLang: "Language / Dil",
          settingLangDesc: "Interface language",
          settingSound: "Sound Effects",
          settingSoundDesc: "Tap, flag, combo & explosion SFX",
          settingVol: "Volume",
          settingVolDesc: "Sound effects level",
          settingHaptics: "Haptic Feedback",
          settingHapticsDesc: "Vibration on dig, flag & mine hit",
          settingAutoClue: "Auto Clue Dimming",
          settingAutoClueDesc: "Dim completed Nonogram numbers",
          settingTimer: "Timer Display",
          settingTimerDesc: "Show stopwatch in top HUD",
          settingBgEffects: "Background Effects",
          settingBgEffectsDesc: "Planet ambience animation",
          settingFontSize: "Font Size",
          settingFontSizeDesc: "Text size across the interface",
          fontSizeSmall: "Small",
          fontSizeNormal: "Normal",
          fontSizeLarge: "Large",
          settingColorBlind: "Colorblind-Friendly Markers",
          settingColorBlindDesc: "Add patterns and letters to flags and mines",
          settingTheme: "Theme Accent",
          settingThemeDesc: "Dark neon palette",
          devPlanetPreview: "DEV: Planet Preview",
          themeMidnight: "Midnight",
          themeEmerald: "Emerald",
          themeAmethyst: "Amethyst",
          statsPanelSub: "SYSTEM PANEL · PERFORMANCE LOGS",
          statsGeneralHeading: "GENERAL PERFORMANCE",
          statsBestHeading: "BEST TIMES",
          statsTitle: "Statistics",
          stWonLbl: "Puzzles Cleared",
          stRateLbl: "Win Rate",
          stBestStreakLbl: "Best Streak",
          stPerfectLbl: "Flawless (3/3)",
          stBest5x5Lbl: "Best 5×5 Time",
          stBest6x6Lbl: "Best 6×6 Time",
          stBest7x8Lbl: "Best 7×8 Time",
          stBest8x10Lbl: "Best 8×10 Time",
          stBest8x12Lbl: "Best 8×12 Time",
          stBest9x13Lbl: "Best 9×13 Time",
          stBest9x15Lbl: "Best 9×15 Time",
          stDailyLbl: "Daily Challenges",
          stBestSweepLbl: "Best Sweep",
          stTotalTimeLbl: "Total Time Played",
          helpTitle: "How to Play",
          helpSub: "DEFUSAL TERMINAL · FIELD MANUAL",
          helpStartBtn: "GOT IT / START",
          helpCtlFlagDesc: "Marks or clears a flag. On mobile, switch to <strong>FLAG</strong> mode.",
          helpCtlFlagKey: "FLAG MODE",
          helpCtlTapDesc: "Follows the active mode: <strong>DIG</strong> opens, <strong>FLAG</strong> marks.",
          helpCtlTapKey: "TAP / LEFT-CLICK",
          helpBriefTitle: "MISSION BRIEFING // HOW TO PLAY",
          helpGoalTitle: "Mission Objective",
          helpGoalBody: "Clear <kbd>SECTOR 30/30</kbd> on a planet and disarm its final core mine to <strong>rescue it</strong>. Then travel to the next planet — rescue all four.",
          helpControlsTitle: "Gameplay & Controls",
          helpControlsBody: "Pick <kbd class='k-accent'>DIG</kbd> or <kbd>FLAG / DEFUSE</kbd> mode (drag to paint). Row/column <strong>Nonogram</strong> clues give mine-block lengths; opened tiles show <strong>neighbor mine counts</strong>. Solved lines dim &amp; seal.",
          helpHintTitle: "Hint Economy",
          helpHintBody: "Hints never auto-refill. Spare hints carry over; with 0 left, buy one with Run Gold at the displayed price. Each use raises the next price by 50%. Hints only mark the board and explain the deduction; you make the move.",
          helpCardsTitle: "Cards, Rarity & Upgrades",
          helpCardsBody: "Each cleared sector offers 1 of 3 cards. Safe digs earn Run Gold for checkpoints and hints; leftover Run Gold transfers to your vault when the run ends.",
          helpPlanetsTitle: "Planets & Difficulty",
          helpPlanetsBody: "Each run is a 5-planet expedition: <kbd class='k-accent'>AQUA-01</kbd> → <kbd>DESERT-02</kbd> → <kbd>BIO-03</kbd> → <kbd>VOLKAN-04</kbd> → <kbd>CYBER-05</kbd>. Every planet has 30 sectors with its own grid, mine density and gold multiplier. Run Gold, hints and cards carry across planets; unspent Run Gold transfers to your vault when the run ends.",
          helpCheckpointTitle: "Checkpoint & Progress",
          helpCheckpointBody: "Buy one <kbd class='k-gold'>Checkpoint</kbd> per run with Run Gold. If you fall, you respawn on that sector instead of <kbd>SECTOR 01</kbd>. Moving to a new planet retires an unused one.",
          btnGotIt: "Got It",
          months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
          lore: {
            surface: [
              "Signal is weak. Dive deeper.",
              "Someone left buoys here before.",
              "Ocean currents hum beneath the grid."
            ],
            mid: [
              "Pressure rises. Mid-depth mines armed.",
              "Metallic ticks echo through the hull.",
              "Old sonar clues linger in the dark."
            ],
            core: [
              "Core mines detected. Stay sharp.",
              "Almost at AQUA-01's core.",
              "Every tile guards the planet's heart."
            ],
            endless: [
              "Only you and the abyss remain.",
              "Silence hums beyond the core.",
              "No chart reaches this deep."
            ]
          },
          loreBy: {
            aqua_01: {
              surface: [
                "Sonar ping returns clean — surface mines are thin here.",
                "Saltwater fog clings to the hatch. Stay methodical.",
                "Old buoy logs drift past Sector {f}.",
                "Sunlight still reaches the upper hull plating.",
                "Gentle swells sway the submerged cable lines.",
                "Bubble trails rise past the flooded corridor.",
                "Salt crusts gleam along the brass hatch bolts.",
                "Distant whale-like sonar hums fade into the blue.",
                "Upper ballast tanks click softly in the cold.",
                "A lost service drone blinks once, then drifts away."
              ],
              mid: [
                "Hull groans under mid-depth pressure. Read every clue.",
                "Distant metallic clicks echo from beneath the trench.",
                "Currents shift the dust over older mine grids.",
                "Biolight flickers past the reinforced viewport.",
                "Pressure seals hold at Sector {f} — stay sharp.",
                "Cold water seeps past a gasket near the relay.",
                "Shadows stretch long across the sunken walkway.",
                "Trench static interrupts the compass chime.",
                "Every rivet sings softly under the weight of the sea.",
                "Half-submerged beacons mark forgotten survey lines."
              ],
              core: [
                "AQUA-01's core seal hums beneath this grid.",
                "No rescue beacon reaches this deep. Trust the numbers.",
                "Final ocean layer — every flag counts.",
                "Black water presses tight against every bulkhead.",
                "The abyssal generator wakes beneath your boots.",
                "Thermal vents glow faint cyan past the iron grate.",
                "The depth gauge stopped climbing two sectors ago.",
                "Silence here feels heavier than steel.",
                "One clean board separates you from the deep vault.",
                "Final aqua seal locked — disarm the last charges."
              ]
            },
            desert_02: {
              surface: [
                "Sand grains sweep across the terminal.",
                "Dunes bury the old markers; scan slowly.",
                "Dry static crackles through the radio relay.",
                "Sun-bleached plates reflect harsh glare on Sector {f}.",
                "Wind carves fresh ridges over the minefield.",
                "Mirages shimmer beyond the rusted radar dish.",
                "A lone weather vane squeaks in the hot breeze.",
                "Copper dust settles in the corners of the keypad.",
                "Cracked solar panels still catch weak afternoon light.",
                "Lizard tracks vanish right at the blast perimeter."
              ],
              mid: [
                "The desert wind tears at the grid.",
                "Heat ripples hide the far dunes.",
                "Half-buried conduits still hum beneath the sand.",
                "Dust storms rattle the steel antenna above.",
                "Ancient survey stakes lean toward the buried core.",
                "Dry air snaps with faint static along the cables.",
                "Shifting sand uncovers old stencil numbers.",
                "The sun drops low; amber shadows lengthen fast.",
                "A buried turbine coughs warm grit into the shaft.",
                "Compass needles hesitate over Sector {f}."
              ],
              core: [
                "The last dune hides its mines.",
                "No signal escapes the sandstorm.",
                "Beneath the glassed sand lies the bunker core.",
                "Cooling fans choke on fine copper grit.",
                "One clean sector unlocks the oasis relay.",
                "Fused quartz walls glint under emergency lamps.",
                "The vault door groans against centuries of sand.",
                "Battery reserves hum steady in the heat.",
                "Zero margin left in the deep desert pit.",
                "Clear the final buried array to open the lift."
              ]
            },
            bio_03: {
              surface: [
                "Toxic spores drift above the grid.",
                "Emerald growth coils around the terminal.",
                "Roots split the concrete floor between sectors.",
                "Damp moss softens the metallic chime of Sector {f}.",
                "Green mist settles along the lower airlock.",
                "Phosphor leaves brush lightly across the glass.",
                "Tiny droplets fall steadily from the canopy.",
                "Vines trace the old power lines like veins.",
                "The air smells sharp with rain and chlorophyll.",
                "A glowing beetle skitters past the border frame."
              ],
              mid: [
                "The biosphere pulses with poison.",
                "Green tendrils cross the signal lines.",
                "Bio-luminescence flares when a line locks in.",
                "Glass domes groan beneath heavy canopy vines.",
                "Spores cluster densely near the hidden vents.",
                "Warm humidity fogs the outer display rim.",
                "Pollen clouds swirl in slow emerald currents.",
                "Roots crack open a dormant junction box.",
                "Distant pods pop softly in the dark greenhouse.",
                "Every number glows clearer through the bio-haze."
              ],
              core: [
                "The venomous core is awake.",
                "Every spore carries a warning.",
                "The canopy closes overhead — clear the last nodes.",
                "Deep roots wrap the reactor casing tight.",
                "Only pure logic cuts through the overgrowth.",
                "Emerald veins pulse in rhythm with your heart.",
                "Air filters whine near full saturation.",
                "Ancient seed vaults lie just past this grid.",
                "Keep your flags clean — toxins spread fast.",
                "Final bio-lock awaits neutralization."
              ]
            },
            volkan_04: {
              surface: [
                "Ash drifts over warm metal.",
                "The ground hums with heat.",
                "Orange glow seeps through the blast doors.",
                "Basalt dust coats the keypad at Sector {f}.",
                "Thermal alarms chime once, then fall silent.",
                "Sparks dance briefly off the cooling rails.",
                "Dry ash flakes float upward like pale snow.",
                "Steel walkways feel faintly warm underfoot.",
                "Red warning lamps blink down the rock tunnel.",
                "A soft tremor shakes dust from the ceiling."
              ],
              mid: [
                "Magma glows beyond the walls.",
                "Every vent could erupt.",
                "Thermals spike — keep your combo steady.",
                "Sulfur haze curls around the floor rivets.",
                "Floor grates vibrate above the magma river.",
                "Cooling pipes hiss under sudden steam bursts.",
                "Ember specks drift across the viewport.",
                "Heat gauges hover just below the red line.",
                "Molten reflections flicker on the dark iron.",
                "Faster hands keep the chamber cool."
              ],
              core: [
                "The caldera heart is near.",
                "Molten mines wait below.",
                "One clean sector between you and the surface lift.",
                "White-hot veins pulse behind the armor plates.",
                "Steady hands beat the rising heat.",
                "The cavern roars softly beneath Sector {f}.",
                "Obsidian seams glow bright amber at the edges.",
                "Emergency shutters stand ready for the final lock.",
                "No hesitation inside the magma chamber.",
                "Disarm the caldera core and climb out."
              ]
            },
            cyber_05: {
              surface: [
                "A violet scan sweeps the cyber grid.",
                "Neon glyphs blink across the terminal.",
                "Encryption layers thicken with every row.",
                "Firewall handshake verified at Sector {f}.",
                "Static rain slides quietly down the glass.",
                "Low synth hum vibrates inside the desk frame.",
                "Ghost cursors flicker on the far edge of memory.",
                "Cyan grid lines align for the next packet.",
                "Legacy logs scroll past at blinding speed.",
                "Terminal clock ticks in crisp hex intervals."
              ],
              mid: [
                "The network pulses beneath the tiles.",
                "Ghost signals multiply in the dark.",
                "Packet loss spikes — verify before you click.",
                "Sub-routines fork across the shadowed sectors.",
                "Cipher keys cycle faster in the mid-net.",
                "Magenta interference ripples across empty nodes.",
                "Mirror servers echo every move twice.",
                "Watch for silent traps inside clean rows.",
                "Bandwidths choke on encrypted mine hashes.",
                "Signal clarity peaks when you trust the clues."
              ],
              core: [
                "The final firewall is breached.",
                "One last mine guards the core.",
                "ROOT_ACCESS: pending final sector clear.",
                "Core nodes blink in cold cyan silence.",
                "Disconnect cleanly — zero errors left.",
                "Mainframe fan slows to a steady midnight hum.",
                "Every encrypted sector bows to clean logic.",
                "Memory banks wait to log your victory.",
                "Last checksum approaching — hold steady.",
                "System override ready on board completion."
              ]
            }
          },
          cards: {
            iron_shield: { title: "Iron Shield", desc: "Grants a Shield up to the 1/1 cap; overflow converts to +5 Run Gold.", meta: (r) => r.shields < 1 ? `Shield: ${r.shields}/1 → 1/1` : "Full → +5G" },
            steel_armor: { title: "Steel Armor", desc: "Grants a Shield; extra capacity converts to +5 Run Gold.", meta: (r) => r.shields < 1 ? "1/1 Shield +5G overflow" : "Full → +10G" },
            first_aid: { title: "First Aid", desc: "Restores +1 Life. Healing cards can trigger only once per run.", meta: () => game.lives < game.maxLives ? `Life: ${game.lives} → ${game.lives + 1}` : `Life: ${game.lives}/${game.maxLives}` },
            monster_elixir: { title: "Monster Elixir", desc: "Once per run, increases Max Life +1 and restores 1 Life.", meta: () => `Max Life: ${game.maxLives} → ${game.maxLives + 1}` },
            radar: { title: "Radar", desc: "Highlights 1 random safe cell at the start of the next floor.", meta: () => "+1 Hint" },
            scanner: { title: "Scanner", desc: "Highlights up to 2 safe corners next floor, within the floor assist limit.", meta: () => "Up to 2 Corners" },
            detector: { title: "Detector", desc: "Highlights 1 random mine next floor; it never flags it.", meta: () => "+1 Visual Mark" },
            bomb_defusal: { title: "Bomb Defusal", desc: "Highlights up to 2 random mines next floor; it never flags them.", meta: () => "+2 Visual Marks" },
            observer: { title: "Observer", desc: "Highlights up to 2 mines in a random row next floor; never flags them.", meta: () => "1 Row · Max 2" },
            greedy: { title: "Greedy", desc: "Each copy boosts earned Run Gold by +25% (maximum 2 copies).", meta: (r) => `×${r.goldMultiplier.toFixed(2)} → ×${Math.min(1.5, r.goldMultiplier + 0.25).toFixed(2)}` },
            fast_dig: { title: "Fast Dig", desc: "Safe cells grant +2 base Gold each on the next floor.", meta: () => "+2 base G / Cell" },
            lucky_dice: { title: "Lucky Dice", desc: "Adds 20 base Gold to your Run balance.", meta: () => "+20 base G" },
            trap_disarmer: { title: "Trap Disarmer", desc: "Adds 15% chance to avoid mine damage; capped at 30% (2 copies).", meta: (r) => `Dodge: ${Math.round(r.dodgeChance * 100)}% → ${Math.round(Math.min(0.30, r.dodgeChance + 0.15) * 100)}%` },
            copper_charm: { title: "Copper Charm", desc: "First safe cell opened next floor grants +3 base Gold.", meta: () => "+3 base G First Safe" },
            kevlar_vest: { title: "Kevlar Vest", desc: "Auto-grants +1 Shield when Life drops to 1 (once per run).", meta: () => "1 HP → +1 Shield" },
            map_scrap: { title: "Map Scrap", desc: "Highlights a random safe corner next floor, within the floor assist limit.", meta: () => "+1 Safe Hint" },
            strong_coffee: { title: "Strong Coffee", desc: "Grants +1 Hint and carries at most 1 combo into the next floor.", meta: () => "+1 Hint & 1 Combo" },
            scavenger: { title: "Scavenger", desc: "Gain +3 base Gold per copy (up to 2) when a mine costs Shield or Life.", meta: (r) => `+${Math.min(2, r.scavengerStacks || 0) * 3} → +${Math.min(2, (r.scavengerStacks || 0) + 1) * 3} base G` },
            eagle_eye: { title: "Eagle Eye", desc: "Highlights 1 safe cell in a large clue line each floor.", meta: () => "1 Hint / Floor" },
            magnifier: { title: "Magnifier", desc: "Adds at most 1 extra visual hint per floor, within the floor assist limit.", meta: () => "1 Extra Hint / Floor" },
            loaded_die: { title: "Loaded Die", desc: "Unlocks 1 free card Reroll per floor on the reward screen.", meta: (r) => `Rerolls: ${(r.rerollStacks || 0) + 1}/Floor` },
            safe_zone: { title: "Safe Zone", desc: "Once per run, your first dig on the next floor is redirected to a clean 0 cell.", meta: () => "1 Floor · Once / Run" },
            shieldsmith: { title: "Shieldsmith", desc: "After 2 consecutive clean floors, grants at most 1 Shield once per run.", meta: () => "1 Shield · Once / Run" },
            thrift: { title: "Thrift", desc: "Reduces Checkpoint cost by 15% per copy, up to 2 copies.", meta: (r) => `-${Math.round((1 - Math.pow(0.85, Math.min(2, (r.thriftStacks || 0) + 1))) * 100)}% CP Cost` },
            phoenix_feather: { title: "Phoenix Feather", desc: "Once per run, revive on the current floor with 1 Life; no Shield is granted.", meta: () => "1× Revive" },
            overdrive: { title: "Overdrive", desc: "Once per floor, a 5-combo streak highlights 1 random safe cell.", meta: () => "1 Hint / Floor" },
            golden_age: { title: "Golden Age", desc: "At each floor start, adds 5% of current Run Gold (max 25 base G per copy, up to 2 copies).", meta: (r) => `Max +${Math.min(2, (r.goldenAgeStacks || 0) + 1) * 25} base G/Floor` },
            bastion: { title: "Bastion", desc: "Each active Shield adds +5% Gold earned, capped at +10%. Maximum 2 copies.", meta: () => "+5% / Shield · Cap 10%" },
            xray_lens: { title: "X-Ray Lens", desc: "Highlights 1 random mine at floor start; it never flags or defuses it.", meta: () => "1 Visual Mark / Floor" },
            combo_bounty: { title: "Combo Bounty", desc: "Once per floor, reaching a 8-combo grants +3 base Gold.", meta: () => "+3 base G · 8 Combo" },
            steady_hand: { title: "Steady Hand", desc: "Once per floor, a mine hit at 6+ combo costs no Shield or Life, but the combo is lost.", meta: () => "1 Free Hit / Floor · 6+ Combo" },
            oracle_lens: { title: "Oracle Lens", desc: "At each floor start, highlights 1 safe cell and 1 mine (visual only, within the floor assist limit).", meta: () => "0.5% · MYTHIC" },
            aegis_core: { title: "Aegis Core", desc: "Every 5th floor start, restores your Shield if it is empty (max 1/1).", meta: () => "0.5% · MYTHIC" },
            auto_flag_chip: { title: "Auto-Flag Chip", desc: "Automatically flags only mines proven by a completed row or column. Never opens safe cells.", meta: () => "0.5% · MYTHIC" },
            line_scout: { title: "Line Scout", desc: "At each new sector, pulses the clue line with the fewest hidden cells. Visual guidance only; never opens or flags.", meta: () => "1 Scan / Sector" },
            prism_lens: { title: "Prism Lens", desc: "Tap a clue once per sector to highlight up to 2 mathematically confirmed hidden mines. Never opens or flags.", meta: () => "1 Scan · Up to 2" },
            gold_vein: { title: "Gold Vein", desc: "Clear a sector without damage to earn +3 base Run Gold, multiplied by Gold bonuses.", meta: () => "+3 base G / Flawless Sector" },
            margin_coupon: { title: "Discount Coupon", desc: "Once per run, reduces your next Hint Gold purchase by 20%.", meta: () => "-20% Next Hint · 1×" },
            amber_chip: { title: "Amber Chip", desc: "Grants +2 base Run Gold whenever you clear a sector (multiplied by Gold bonuses).", meta: () => "+2 base G / Sector" },
            combo_anchor: { title: "Combo Anchor", desc: "Once per sector, an unshielded mine hit at 4+ combo keeps 2 combo instead of resetting to 0.", meta: () => "Keep 2 Combo · 1×/Sector" },
            risk_meter: { title: "Risk Meter", desc: "Opening a safe cell with 3 or more adjacent mines grants +1 bonus combo.", meta: () => "3+ Mines → +1 Combo" },
            salvage_ledger: { title: "Salvage Ledger", desc: "Clearing a sector without using any Hints grants +2 base Run Gold.", meta: () => "+2 base G · No Hints" },
            echo_ping: { title: "Echo Ping", desc: "Your first Hint purchase on every sector costs -15G (minimum 20G).", meta: () => "-15G First Hint / Sector" },
            shatter_signal: { title: "Shatter Signal", desc: "Once per sector, when your Shield breaks on a mine hit, gain +1 free Hint charge.", meta: () => "Shield Break → +1 Hint" },
            cool_regulator: { title: "Cool Regulator", desc: "Slows dynamic Hint cost scaling from 1.5× down to 1.25× per use.", meta: () => "Hint Scaling: 1.5× → 1.25×" },
            momentum_coil: { title: "Momentum Coil", desc: "Completing a row or column cleanly (all safe cells opened) grants +2 bonus combo.", meta: () => "Line Clear → +2 Combo" },
            halving_brace: { title: "Halving Brace", desc: "When an unshielded mine hit breaks your combo (4+), lose only half instead of resetting to 0.", meta: () => "Keep 50% Combo" },
            pulse_scanner: { title: "Pulse Scanner", desc: "Every 10 safe cells opened in a sector, highlights 1 hidden safe cell (within assist limit).", meta: () => "10 Safe → 1 Visual Hint" },
            mirage_buffer: { title: "Mirage Buffer", desc: "Once per sector, absorbs your first mine hit without losing Shield or Life, but halves your combo.", meta: () => "1st Hit / Sector · ½ Combo" },
            combo_mint: { title: "Combo Mint", desc: "While your combo is 10 or higher, all earned Run Gold is multiplied by ×1.35.", meta: () => "10+ Combo → ×1.35G" },
            cascade_chip: { title: "Cascade Chip", desc: "Unlocks classic 0-mine flood-fill: opening a 0 cell automatically opens neighboring safe cells.", meta: () => "0-Mine Auto-Open" }
          }
        },
        tr: {
          pageTitle: "MineGram — Nonogram × Mayın Tarlası",
          tagline: "Mayın Tarlası × Nonogram",
          bestFloorPill: "Rekor Sek {n}",
          streak: "{n} Seri",
          enterDungeon: "GÖREVE BAŞLA: AQUA-01",
          enterDungeonSub: "Sektör 01/30 · {s} İmha Terminali",
          continueRun: "GÖREVE DEVAM ET",
          continueRunSub: "{p} · Sek {f}/30 · ♥ {l}/{m} · 🛡 {sh} · {g} Altın",
          newGameBtn: "Yeni Görev (Sektör 01)",
          modeResumeTitle: "KAYITLI OYUN BULUNDU",
          freePlayResumeSub: "SERBEST OYUN · DEVAM EDİYOR",
          dailyResumeSub: "GÜNLÜK BULMACA · DEVAM EDİYOR",
          freePlayResumeDesc: "Yarım kalmış bir Serbest Oyun tahtası bulundu. Devam et veya yeni bir {size} oyunu başlat.",
          dailyResumeDesc: "Bugünün Günlük Bulmacası yarım kalmış. Devam et veya bugünkü bulmacayı yeniden başlat.",
          modeContinue: "Devam Et",
          modeNewGame: "Yeni Oyun",
          navPlanets: "Gezegenler",
          planetsPanelSub: "SEKTÖR HARİTASI · HEDEF GEZEGENLER",
          planetsTitle: "Sefer Rotası",
          planetComingSoon: "YAKINDA",
          planetDeploy: "GİRİŞ / OYNA",
          planetResume: "GÖREVE DEVAM ET",
          planetRescued: "KURTARILDI",
          planetSkippedRescued: "ATLANDI · KURTARILDI",
          planetNextBtn: "SONRAKİ GEZEGENE GEÇ",
          planetSavedDescNext: "SON MAYIN İMHA EDİLDİ — {code} güvende! Sıradaki hedef: {next}. Altın, ipucu, kart ve yükseltmelerin yeni gezegene taşınır.",
          expeditionCompleteTitle: "TÜM GEZEGENLER KURTARILDI",
          expeditionCompleteDesc: "Beş gezegenin de son mayını imha edildi — AQUA-01, ÇÖL-02, BİYO-03, VOLKAN-04 ve SİBER-05 güvende. {g}G kasaya aktarıldı.",
          newExpedition: "Yeni Sefer (AQUA-01)",
          planetActive: "AKTİF",
          planetNext: "SIRADAKİ",
          planetLocked: "KİLİTLİ",
          planetContinue: "DEVAM ET",
          planetToastEntered: "{code} · {name} bölgesine girildi",
          diffEasy: "KOLAY",
          diffMedium: "ORTA",
          diffHard: "ZOR",
          diffExtreme: "EKSTREM",
          planetAquaName: "Okyanus Gezegeni",
          planetAquaTheme: "Okyanus Çukuru · 30 Sektör",
          planetDesertName: "Çöl Gezegeni",
          planetDesertTheme: "Kum Terminali · 30 Sektör",
          planetBioName: "Zehirli Biyosfer",
          planetBioTheme: "Zümrüt Sporlar · 30 Sektör",
          planetVolkanName: "Volkan Gezegeni",
          planetVolkanTheme: "Magma Kalderası · 30 Sektör",
          planetCyberName: "Siber Gezegen",
          planetCyberTheme: "Neon Izgara · 30 Sektör",
          upgradesCardSub: "Sv {cur}/{max} · Bonuslar",
          dailyPuzzle: "Günlük Bulmaca",
          badgeNew: "YENİ",
          endlessMode: "Serbest Oyun",
          endlessSub: "Sonsuz çözülebilir",
          navUpgrades: "Yükseltmeler",
          navStats: "İstatistik",
          navHelp: "Nasıl Oynanır",
          navSettings: "Ayarlar",
          installAppBtn: "Uygulamayı Yükle",
          openAppBtn: "Uygulamayı Aç",
          toastAlreadyInstalled: "Oyun zaten yüklü — ana ekrandaki MineGram ikonundan açabilirsin.",
          installModalTitle: "MineGram'ı Yükle",
          installIosDesc: "Safari'de alttaki Paylaş (↑) simgesine dokun ve 'Ana Ekrana Ekle'yi seç.",
          upgradesPanelSub: "TERMİNAL · KALICI GELİŞTİRMELER",
          upgradesTitle: "Kalıcı Yükseltmeler",
          runGoldLabel: "Koşu Altını",
          bankGoldLabel: "Kasa Altını",
          runGoldTransferNote: "Koşu Altını kasadan ayrıdır; koşu bitince kasaya aktarılır: {g}G.",
          upgMaxHpTitle: "Max Can",
          upgMaxHpDesc: "Her koşuya +1 Max Can ile başlarsın.",
          upgShieldTitle: "Başlangıç Kalkanı",
          upgShieldDesc: "Her koşuya tek Kalkan ile başlarsın. En fazla 1 taşıyabilirsin.",
          upgHintTitle: "Başlangıç İpucu",
          upgHintDesc: "Her koşuya +1 Başlangıç İpucu ile başlarsın (katlar arası taşınır).",
          upgGoldTitle: "Altın Çarpanı",
          upgGoldDesc: "Koşu Altınını seviye başına %10 artırır; üst sınır %30.",
          upgSkipAquaTitle: "AQUA-01 Atlama / Hızlı Başlangıç",
          upgSkipAquaDesc: "Yeni seferlere ÇÖL-02'den başla. Atlanan her seferde 3 ipucu ve bir kez +250 temel Koşu Altını kazan.",
          upgSkipAquaLocked: "Bu yükseltmeyi açmak için AQUA-01'i bir kez tamamla.",
          upgSkipAquaEnabled: "AÇIK",
          upgSkipAquaDisabled: "KAPALI",
          upgLocked: "KİLİTLİ",
          upgSkipAquaOnToast: "Yeni seferler için AQUA-01 atlama açıldı.",
          upgSkipAquaOffToast: "AQUA-01 atlama kapatıldı. Yeni seferler AQUA-01'de başlar.",
          upgMaxed: "MAX",
          upgLevel: "Sv {cur}/{max}",
          toastUpgBought: "{name} yükseltildi!",
          toastNotEnoughGold: "Yetersiz altın! ({cost} Altın gerekli)",
          cpShort: "CP {cost}G",
          cpSavedShort: "CP K{f}",
          cpUsedShort: "CP Bitti",
          cpBtnBuy: "Checkpoint Al · Kat {f} ({cost}G)",
          cpBtnSaved: "Checkpoint Aktif · Kat {f}",
          cpBtnReplace: "Checkpoint'i Değiştir · Kat {f} ({cost}G)",
          cpBtnUsed: "Bu Koşuda Checkpoint Kullanıldı",
          toastCpSaved: "Kat {f} Checkpoint kaydedildi! (-{cost}G)",
          toastCpReplaced: "Checkpoint Kat {f}'e taşındı. (-{cost}G)",
          toastCpAlready: "Checkpoint zaten Kat {f}'de aktif",
          toastCpUsed: "Bu koşudaki checkpoint hakkın kullanıldı",
          cpRespawnTitle: "Checkpoint Seni Kurtardı!",
          cpRespawnDesc: "Kat {died}'de düştün ama Checkpoint ile Kat {cp}'den devam edebilirsin (tek kullanımlık).",
          cpRespawnBtn: "Kat {cp}'de Yeniden Doğ",
          cpRespawnBanner: "Checkpoint · Kat {cp}'den Devam",
          toastHintBought: "İpucu Koşu Altınından alındı (-{cost}G) · {msg}",
          toastHintNoGold: "İpucu için yetersiz Koşu Altını! ({cost}G gerekli)",
          toastHintUsed: "İpucu hazır. Vurgulanan ipucu ve kareleri takip et.",
          hintWhyZero: "{lineName} {line} ipucu 0; bu çizgideki tüm kapalı kareler güvenli.",
          hintWhyLineMine: "{lineName} {line} ipucu {clue}; geriye yalnızca {remaining} kapalı kare kaldı, hepsi mayın.",
          hintWhyOverlap: "{lineName} {line} üzerindeki olası mayın blokları burada kesişiyor; vurgulanan kareler kesin mayın.",
          hintWhyOverlapSingle: "{lineName} {line} üzerindeki {clue}'lik blok iki uçtan kayabilir; kesişen kareler kesin mayın.",
          hintWhyLineSafe: "{lineName} {line} için kalan olası dizilimler bu karenin güvenli olduğunu gösteriyor.",
          hintWhyNeighborMine: "Açık {value} sayısının {unknown} kapalı komşusunda tam {remaining} mayın kaldı; hepsi mayın.",
          hintWhyNeighborSafe: "Açık {value} sayısının tüm mayınları bayraklı; diğer kapalı komşuları güvenli.",
          hintWhyWrongFlag: "Bu bayrak güvenli bir karede. Kendin kaldırıp yakın ipuçlarını yeniden karşılaştır.",
          hintWhyFallback: "Vurgulanan kareyi en yakın satır veya sütun ipucuyla karşılaştır.",
          hintBoardRow: "satır",
          hintBoardColumn: "sütun",
          hintGuideClose: "İpucunu kapat",
          hintBuyTitle: "Koşu Altınıyla İpucu Al ({cost}G)",
          hintUseTitle: "İpucu Kullan ({n} kaldı)",
          floorLabel: "Sek {n}",
          sectorOfTotal: "SEKTÖR {n}/{t}",
          sectorTitleCard: "SEKTÖR {n} · {p}",
          regionSurface: "YÜZEY",
          regionMid: "ORTA DERİNLİK",
          regionCore: "ÇEKİRDEK",
          regionEndless: "SONSUZ ∞",
          disarmedStamp: "TEMİZLENDİ",
          planetSavedTitle: "GEZEGEN KURTARILDI!",
          planetSavedDesc: "SON MAYIN İMHA EDİLDİ — {code} ({t}/{t}) güvenli! {g}G kasaya aktarıldı.",
          planetSavedContinue: "Sonsuz Modda Devam Et (Sektör 31+)",
          tagDungeon: "{p} · İMHA TERMİNALİ",
          tagDaily: "GÜNLÜK BULMACA",
          tagEndless: "SERBEST OYUN",
          modeDig: "AÇ",
          modeDigSub: "Kazma",
          modeFlag: "BAYRAK",
          modeFlagSub: "Mayın İşaretle",
          comboBadge: "×{n} KOMBO",
          comboFloat: "×{n}!",
          floatClear: "TEMİZ!",
          floatShield: "-1 Kalkan",
          floatLife: "-1 Can",
          floatDodge: "Kaçındı!",
          floatGold50: "+Koşu Altını!",
          toastNoHints: "Bu katta ipucu hakkın bitti",
          toastWrongFlag: "İpucu: Hatalı bayrak kaldırıldı!",
          toastHintMine: "İpucu: Bu kare kesin mayın. Kendin bayrakla.",
          toastHintSafe: "İpucu: Bu kapalı kare güvenli. Kendin aç.",
          reasonRow: "Satır ipucundan",
          reasonCol: "Sütun ipucundan",
          reasonNeighbor: "Komşu sayıdan",
          reasonSafe: "Güvenli kare",
          toastDodged: "Tuzak Çözücü! Hasar almadan kurtuldun!",
          toastShieldBreak: "Kalkan kırıldı! Canın korundu.",
          toastFastDig: "Hızlı Kazma: kare başına +2 temel Altın",
          toastScannerOpen: "Tarayıcı: {n} güvenli köşe vurgulandı",
          toastScannerMines: "Tarayıcı: Vurgulanacak güvenli köşe yok",
          toastObserver: "Gözlemci: {rows}. satırdaki mayınlar vurgulandı",
          toastRadar: "Radar: {n} güvenli kare vurgulandı",
          toastMinesHighlighted: "Mayın konumları vurgulandı: {n}",
          rerollFree: "Yenile ({n} Ücretsiz)",
          toastKevlar: "Çelik Yelek! +{n} Kalkan, taşma +{g}G.",
          toastScavenger: "Hurdacı: +{g} Altın",
          toastEagleEye: "Keskin Göz: {n} güvenli kare vurgulandı",
          toastMapScrap: "Harita Parçası: {n} güvenli köşe vurgulandı",
          toastSafeZone: "Güvenli Bölge! Temiz 0 alanı açıldı!",
          toastShieldsmith: "Kalkan Dökümcüsü! +{n} Kalkan, taşma +{g}G.",
          toastOverdrive: "Kombo Makinesi! {n} güvenli kare vurgulandı",
          toastGoldenAge: "Altın Çağ: +{g} Altın",
          toastXray: "X-Ray Gözlüğü: bir mayının konumu vurgulandı.",
          toastOracle: "Kahin Merceği: bir güvenli kare ve bir mayın vurgulandı.",
          toastAegis: "Aegis Çekirdeği: Kalkan yenilendi.",
          toastSteadyHand: "Sabit El: mayın vuruşu emildi.",
          toastComboAnchor: "Kombo Çapası: {n} kombo korundu!",
          toastHalvingBrace: "Sönümleyici Zırh: {n} kombo korundu!",
          toastShatterSignal: "Kırılma Sinyali: +1 ücretsiz İpucu!",
          toastMirageBuffer: "Serap Tamponu: mayın vuruşu emildi! (Kombo yarılandı)",
          toastPulseScanner: "Nabız Tarayıcı: güvenli kare vurgulandı.",
          toastCouponUsed: "İndirim Kuponu: %20 indirim uygulandı!",
          toastEchoPing: "Yankı Sinyali: ilk İpucu -15G indirimli!",
          toastSalvageLedger: "Kayıt Defteri: +{g}G (ipucusuz sektör)!",
          toastAmberChip: "Kehribar Çip: +{g}G sektör bonusu!",
          toastRiskMeter: "Risk Ölçer: +1 ekstra kombo!",
          toastMomentumCoil: "Momentum Bobini: +2 ekstra kombo!",
          planetModAqua: "AQUA · Dengeli Ritim",
          planetModDesert: "ÇÖL · Taktiksel Yoğun İpuçları",
          planetModBio: "BİYO · Biyolüminesans Sektörü",
          planetModVolkan: "VOLKAN · Yüksek Tempo Kombo",
          planetModCyber: "SİBER · Simetrik Ağ & Dijital Ses",
          miniBossTag: "⚠ MİNİ-BOSS · SEKTÖR {f}",
          miniBossClear: "Mini-Boss geçildi! +{g}G ve gelişmiş kart seçimi!",
          navAchievements: "Rozetler",
          achTitle: "Başarımlar",
          achPanelSub: "TERMİNAL · PRESTİJ ROZETLERİ",
          achProgress: "{cur}/{max} Açıldı",
          achUnlockedToast: "Rozet Açıldı: {name}",
          navInventory: "Eklentiler",
          invTitle: "Topladığım Eklentiler",
          invPanelSub: "TERMİNAL · AKTİF KOŞU ENVANTERİ",
          invEmpty: "Henüz eklenti yok. Her 3. sektör sonunda 1 kart seçersin!",
          invStatPlanet: "Gezegen",
          invStatSector: "Sektör",
          invStatCombo: "En İyi Kombo",
          invStatHints: "İpucu",
          invStatDamage: "Hasar",
          dailyCalTitle: "Günlük Takvim",
          dailyCalSub: "TERMİNAL · SON 14 GÜN GEÇMİŞİ",
          dailyCalStreak: "Seri",
          dailyCalWins: "Toplam",
          dailyCalBest: "En İyi Süre",
          dailyCalPlayBtn: "Bugünü Oyna",
          dailyFailTitle: "Günlük Bulmaca Başarısız!",
          dailyWinTitle: "Günlük Bulmaca Tamamlandı!",
          dailyWinDesc: "{date} tarihli günlük bulmacayı çözdün.",
          dailyWinBanner: "Günlük Tamamlandı!",
          freePlayFailTitle: "Tahta Başarısız!",
          freePlayFailDesc: "Mayına bastın. Aynı boyutta yeni bir tahta başlatabilirsin.",
          freePlayRetryBtn: "Yeni Tahta",
          dailyFailDesc: "Bugünkü bulmacada mayına bastın. {time} sonra tekrar deneyebilirsin.",
          dailyFailBanner: "Günlük Başarısız",
          dailyCooldownBtn: "Bekleme: {time}",
          dailyRetryBtn: "Tekrar Dene",
          dailyCooldownToast: "Günlük bulmaca beklemede ({time} kaldı).",
          dailyCalViewBtn: "Takvim",
          dailyCalDone: "Tamam",
          ptSub: "GEÇİŞ · SEKTÖR 30 TAMAMLANDI",
          ptTitle: "{from} → {to}",
          ptContinue: "Devam Et",
          ptTime: "Süre",
          ptCombo: "En İyi Kombo",
          ptRelics: "Eklenti",
          ptDamage: "Hasar",
          endlessRecTitle: "Sonsuz Rekor Modu",
          endlessRecSub: "Artan zorluk · Sadece rekor",
          endlessRecBest: "Rekor Kat {n}",
          endlessRecBadge: "REK {n}",
          endlessRecTag: "SONSUZ REKOR · KAT {f}",
          parTimeBonus: "HIZLI! {s}sn altında (+{g}G)",
          codexBtn: "Katalog",
          codexTitle: "Eklenti Kataloğu",
          codexProgress: "{cur}/{max} Keşfedildi",
          codexLocked: "Keşfedilmedi",
          codexFilterAll: "Tümü",
          copyRunSummaryBtn: "Koşu Özetini Kopyala",
          copyRunSummaryDone: "Koşu özeti kopyalandı!",
          eventSub: "TERMİNAL · SEKTÖR OLAYI",
          eventTitle: "İkmal Seçimi",
          eventSafeBtn: "Güvenli Kit (+1 İpucu / Kalkan)",
          eventGoldBtn: "Hurda Topla (+{g} temel G)",
          eventDoneSafeHint: "İkmal Kiti: +1 Ücretsiz İpucu!",
          eventDoneSafeShield: "İkmal Kiti: Kalkan Yenilendi (1/1)!",
          eventDoneGold: "Hurda toplandı: +{g}G!",
          shareDailyBtn: "Sonucu Kopyala",
          shareDailyCopied: "Günlük sonuç kopyalandı!",
          shareDailyNone: "Kopyalamak için önce bugünün bulmacasını çöz!",
          dailyModNone: "Klasik Kurallar",
          dailyModHint: "Günlük: İpucu -%20",
          dailyModCombo: "Günlük: 5+ Komboda +1G",
          dailyModSharp: "Günlük: Keskin Odak",
          tutSkip: "Atla / Çık",
          tutNext: "İleri",
          homeTourNext: "İleri",
          homeTourDone: "Anladım",
          homeTourSkip: "Atla",
          homeTourStep1: "Oyna'ya bastın mı direkt maceraya başlıyorsun! Önce ayar çekmek istersen Gezegenler ve Kalıcı Yükseltmeler de hemen burada.",
          homeTourStep2: "Burada işler biraz renkleniyor — 1v1 VS, Günlük Bulmaca, Serbest Oyun ve Sonsuz Rekor. Canın hangisini isterse!",
          homeTourStep3: "Gelişimine göz atmak istersen İstatistikler, Rozetler ve Katalog tam burada. Ayarlarını değiştirmek de yine buradan, çok kolay.",
          tutDone: "Bitir",
          tutStep1: "Amaç: mayınlara basmadan tüm güvenli kareleri açmak! Başlamak için parlayan güvenli kareye dokun.",
          tutStep2: "Korkma, bas ve kaydır! Parlayan boş satır boyunca elini kaldırmadan kaydır (Sweep). Bayraklı kareler kazılmaz; tek kaydırmada 4+ kare bonus verir!",
          tutStep3: "Mayın Tarlası kuralı: açık karedeki sayı, etrafındaki 8 komşudan kaçında mayın olduğunu söyler. '1' yazıyorsa yakınında 1 mayın vardır.",
          tutStep4: "Mayın olduğunu düşündüğün kareye Bayrak koy (alttan Bayrak moduna geç). Kaydırarak hızlıca bayraklayabilirsin! Şimdi parlayan kareyi bayrakla.",
          tutStep5: "Nonogram kuralı: üstteki ve soldaki sayılar o satır/sütundaki mayın gruplarını gösterir. '2', yan yana 2 mayın var demektir.",
          tutStep6: "Şimdi parlayan alt satırdaki yan yana 2 mayına bayrak koy (Bayrak modunda ikisinin üzerinden kaydırmayı dene!). Eşleşince ipucu solar ve ✓ olur.",
          tutStep7: "Can ve Kalkan: mayına basarsan 1 Can gider; ama Kalkanın (maks 1/1) varsa önce o kırılır. Takılırsan İpucu mantıklı hamleyi gösterir.",
          tutStep8: "Roguelike döngüsü: her 3. sektör sonunda 3 eklenti kartından 1'ini seçip güçlenirsin! Koşu Altını ile İpucu ve Checkpoint alabilirsin.",
          tutStep9: "5 gezegen (AQUA → SİBER) seni bekliyor! Koşu bitince kalan altın Kasaya aktarılır ve kalıcı yükseltmeler alırsın. Hazırsın!",
          tutDoneToast: "Eğitim tamamlandı! Göreve hazırsın.",
          tutMineWarn: "Dikkat! Burası mayın — kazmak yerine Bayrak modunu kullan!",
          confirmNewGameSub: "ONAY · İLERLEME SIFIRLANIR",
          confirmNewGameTitle: "Yeni Oyun Başlat?",
          confirmNewGameBody: "Mevcut koşu ilerlemen sıfırlanacak. 1. kattan yeni oyun başlatmak istediğine emin misin?",
          confirmNewGameYes: "Evet, Yeni Oyun",
          confirmNewGameNo: "Vazgeç",
          freePlayConfirmSub: "SERBEST OYUN · YENİ TAHTA",
          freePlayConfirmTitle: "Yeni Tahta Başlat?",
          freePlayConfirmBody: "Mevcut tahtan sıfırlanacak. Aynı boyutta yeni bir Serbest Oyun tahtası başlatılsın mı?",
          freePlayConfirmYes: "Evet, Yeni Tahta",
          vsEntryTitle: "1v1 VS Modu",
          vsEntrySub: "Arkadaşla yarış · Canlı bar",
          vsTitle: "1v1 Online VS",
          vsSub: "ODA KODU · AYNI TAHTA YARIŞI",
          vsNickLabel: "Takma Ad (opsiyonel)",
          vsNickPlaceholder: "Oyuncu",
          vsSizeLabel: "Tahta Boyutu",
          vsLivesLabel: "Can Sayısı",
          homeTabCampaign: "Sefer",
          homeTabModes: "Modlar",
          homeTabVs: "1v1 VS",
          homeTabArena: "Arena",
          homeTabOnline: "Online",
          homeTabProfile: "Profil",
          settingsTabGeneral: "Genel",
          settingsTabAudio: "Ses",
          settingsTabGameplay: "Oynanış",
          vsTabHint1: "Aynı Tahta",
          vsTabHint2: "5×5 – 9×15",
          vsTabHint3: "1–5 Can",
          vsCreateBtn: "Oda Kur",
          vsJoinLabel: "Kodla Katıl",
          vsCodePlaceholder: "A1234",
          vsJoinBtn: "Katıl",
          vsWaitTitle: "Oda Hazır",
          vsCopyBtn: "Kodu Kopyala",
          vsCancelWait: "Vazgeç",
          vsCodeCopied: "Oda kodu kopyalandı!",
          vsConnecting: "Bağlanılıyor...",
          vsWaitingOpp: "Rakibin katılması bekleniyor...",
          vsJoining: "Odaya katılınıyor...",
          vsInvalidCode: "Geçerli kod gir (örn. A1234 veya F1234)",
          vsRoomNotFound: "Oda bulunamadı veya zaman aşımı.",
          vsConnError: "Sunucuya bağlanılamadı.",
          vsDisconnected: "Bağlantı koptu.",
          vsOppLeft: "Rakip odadan ayrıldı.",
          vsYou: "Sen",
          vsOpp: "Rakip",
          vsLeading: "ÖNDE",
          vsBehind: "GERİDE",
          vsTied: "EŞİT",
          vsWinTitle: "KAZANDIN!",
          vsLoseTitle: "KAYBETTİN",
          vsReasonSelfWon: "Tahtayı ilk sen bitirdin!",
          vsReasonOppWon: "Rakibin tahtayı senden önce bitirdi.",
          vsReasonSelfOut: "Canların tükendi.",
          vsReasonOppOut: "Rakibinin canları tükendi!",
          vsReasonOppLeft: "Rakip maçtan ayrıldı.",
          vsRematch: "Rövanş",
          vsRematchAccept: "Rövanşı Kabul Et ✓",
          vsRematchWait: "Rakip bekleniyor...",
          vsLeave: "Ana Menü",
          hintGotIt: "Anladım",
          hintOpTag: "İPUCU · TAKTİK AI",
          toastPrismScan: "Prizma Merceği: {n} kesin mayın vurgulandı",
          toastPrismNoCertain: "Prizma Merceği: Bu ipucunda kesinleşmiş mayın yok",
          toastPrismNoRoom: "Prizma Merceği: Bu katta ipucu kapasitesi dolu",
          prismRowAria: "Prizma Merceği ile {n}. satırı tara",
          prismColAria: "Prizma Merceği ile {n}. sütunu tara",
          floatXray: "X-Ray!",
          floatKevlar: "+1 Kalkan!",
          phoenixTitle: "Anka Kuşu Tüyü!",
          phoenixDesc: "Checkpoint harcamadan Kat {f}'de 1 Can ve 1 Kalkan ile diril!",
          phoenixBtn: "Kat {f}'de Diril",
          phoenixBanner: "Anka Tüyü · Kat {f}'de Diril",
          rewardTitle: "Kat {f} Temizlendi!",
          rewardDesc: "Koşu bakiyesi: {g}G · Kat {next} için 1 kart seç.",
          rarityCommon: "Normal",
          rarityRare: "Nadir",
          rarityEpic: "Destansı",
          rarityLegendary: "Efsanevi",
          rarityMythic: "MİTİK",
          inspectBoard: "Tahtayı İncele",
          mainMenu: "Ana Menü",
          pickCard: "Kart Seç",
          newRun: "Yeni Koşu",
          newRunFloor1: "Yeni Koşu (Kat 1)",
          bannerCleared: "Kat {f} temizlendi · Koşu Altını {g}G",
          bannerGameOver: "Kat {f} · Oyun bitti",
          gameOverTitle: "Kat {f}'de Düştün!",
          gameOverDesc: "Koşu bitti. {g}G kasaya aktarıldı.",
          statTime: "Süre",
          statFloor: "Kat",
          statGold: "Altın",
          pauseTitle: "Oyun Duraklatıldı",
          pausePanelSub: "SİSTEM PANELİ · OYUN DURAKLATILDI",
          pauseSub: "{title} · Süre {time}",
          btnResume: "Devam Et",
          btnPauseRestart: "Yeni Oyun (Kat 1)",
          settingsTitle: "Ayarlar",
          settingsPanelSub: "SİSTEM PANELİ · KULLANICI TERCİHLERİ",
          settingsGroupLanguage: "Dil",
          settingsGroupAudio: "Ses & Titreşim",
          settingsGroupGameplay: "Oynanış",
          settingsGroupAppearance: "Görünüm",
          settingLang: "Dil / Language",
          settingLangDesc: "Arayüz dili",
          settingSound: "Ses Efektleri",
          settingSoundDesc: "Dokunma, bayrak, kombo ve patlama sesleri",
          settingVol: "Ses Seviyesi",
          settingVolDesc: "Efekt yüksekliği",
          settingHaptics: "Titreşim (Haptic)",
          settingHapticsDesc: "Kazma, bayrak ve mayın dokunsal tepkisi",
          settingAutoClue: "Otomatik İpucu Durumu",
          settingAutoClueDesc: "Tamamlanan Nonogram sayılarını soluklaştır",
          settingTimer: "Süre Göstergesi",
          settingTimerDesc: "Oyun üst çubuğunda kronometreyi göster",
          settingBgEffects: "Arka Plan Efektleri",
          settingBgEffectsDesc: "Gezegen ambiyans animasyonu",
          settingFontSize: "Yazı Boyutu",
          settingFontSizeDesc: "Arayüzdeki yazıların boyutu",
          fontSizeSmall: "Küçük",
          fontSizeNormal: "Normal",
          fontSizeLarge: "Büyük",
          settingColorBlind: "Renk Körü Dostu İşaretler",
          settingColorBlindDesc: "Bayrak ve mayınlara desen ve harf ekler",
          settingTheme: "Tema Rengi",
          settingThemeDesc: "Koyu neon arayüz paleti",
          devPlanetPreview: "DEV: Gezegen Önizleme",
          themeMidnight: "Gece Mavisi",
          themeEmerald: "Zümrüt",
          themeAmethyst: "Ametist",
          statsPanelSub: "SİSTEM PANELİ · PERFORMANS KAYITLARI",
          statsGeneralHeading: "GENEL PERFORMANS",
          statsBestHeading: "EN İYİ SÜRELER",
          statsTitle: "İstatistikler",
          stWonLbl: "Çözülen Bulmaca",
          stRateLbl: "Kazanma Oranı",
          stBestStreakLbl: "En İyi Seri",
          stPerfectLbl: "Kusursuz (3/3 Can)",
          stBest5x5Lbl: "En İyi 5×5 Süresi",
          stBest6x6Lbl: "En İyi 6×6 Süresi",
          stBest7x8Lbl: "En İyi 7×8 Süresi",
          stBest8x10Lbl: "En İyi 8×10 Süresi",
          stBest8x12Lbl: "En İyi 8×12 Süresi",
          stBest9x13Lbl: "En İyi 9×13 Süresi",
          stBest9x15Lbl: "En İyi 9×15 Süresi",
          stDailyLbl: "Günlük Bulmacalar",
          stBestSweepLbl: "En İyi Sweep",
          stTotalTimeLbl: "Toplam Geçirilen Süre",
          helpTitle: "Nasıl Oynanır?",
          helpSub: "İMHA TERMİNALİ · SAHA REHBERİ",
          helpStartBtn: "ANLADIM / BAŞLA",
          helpCtlFlagDesc: "Bayrak koyar veya kaldırır. Mobilde <strong>BAYRAK</strong> moduna geç.",
          helpCtlFlagKey: "BAYRAK MODU",
          helpCtlTapDesc: "Aktif moda uyar: <strong>AÇ</strong> kareyi açar, <strong>BAYRAK</strong> işaretler.",
          helpCtlTapKey: "DOKUN / SOL TIK",
          helpBriefTitle: "GÖREV BRİFİNGİ // NASIL OYNANIR",
          helpGoalTitle: "Amaç",
          helpGoalBody: "Bir gezegende <kbd>SEKTÖR 30/30</kbd>'u temizle ve son çekirdek mayını imha ederek <strong>gezegeni kurtar</strong>. Sonra sıradaki gezegene geç; dördünü de kurtar.",
          helpControlsTitle: "Oynanış & Kontroller",
          helpControlsBody: "<kbd class='k-accent'>AÇ</kbd> veya <kbd>BAYRAK / DEFUSE</kbd> modunu seç (sürükleyerek boya). Satır/sütun <strong>Nonogram</strong> ipuçları mayın blok uzunluğunu verir; açılan kareler <strong>komşu mayın sayısını</strong> gösterir. Çözülen çizgiler solar ve mühürlenir.",
          helpHintTitle: "İpucu Ekonomisi",
          helpHintBody: "İpuçları otomatik yenilenmez. Artanlar sonraki sektöre taşınır; 0 kalınca gösterilen fiyatla Koşu Altını kullanarak ipucu al. Her kullanım sonraki fiyatı %50 artırır. İpucu yalnızca tahtayı işaretleyip çıkarımı açıklar; hamleyi sen yaparsın.",
          helpCardsTitle: "Kartlar, Nadirlik & Yükseltmeler",
          helpCardsBody: "Her temizlenen sektörde 3 karttan 1'ini seçersin. Güvenli karelerden Koşu Altını kazanıp checkpoint ve ipuçlarında harca; kalan bakiye koşu bitince kasaya aktarılır.",
          helpPlanetsTitle: "Gezegenler & Zorluk",
          helpPlanetsBody: "Her koşu 5 gezegenlik bir seferdir: <kbd class='k-accent'>AQUA-01</kbd> → <kbd>ÇÖL-02</kbd> → <kbd>BİYO-03</kbd> → <kbd>VOLKAN-04</kbd> → <kbd>SİBER-05</kbd>. Her gezegen 30 sektördür; kendi tahta boyutu, mayın yoğunluğu ve altın çarpanı vardır. Koşu Altını, ipucu ve kartlar gezegenler arasında taşınır; kalan altın koşu bitince kasaya aktarılır.",
          helpCheckpointTitle: "Checkpoint & İlerleme",
          helpCheckpointBody: "Koşu başına Koşu Altınıyla bir <kbd class='k-gold'>Checkpoint</kbd> alabilirsin. Düşersen <kbd>SEKTÖR 01</kbd> yerine o sektörde yeniden doğarsın. Yeni gezegene geçince kullanılmamış checkpoint kapanır.",
          btnGotIt: "Anladım",
          months: ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"],
          lore: {
            surface: [
              "Sinyal zayıf, derine dal.",
              "Burada birileri daha önce şamandıra bırakmış.",
              "Okyanus akıntıları ızgaranın altında uğulduyor."
            ],
            mid: [
              "Basınç artıyor, orta derinlik mayınlı.",
              "Gövdenin ardında metalik tıkırtılar var.",
              "Eski sonar izleri karanlıkta yankılanıyor."
            ],
            core: [
              "Çekirdek mayınları tespit edildi.",
              "AQUA-01 çekirdeğine çok az kaldı.",
              "Her kare gezegenin kalbini koruyor."
            ],
            endless: [
              "Artık sadece sen ve derinlik varsınız.",
              "Çekirdeğin ötesinde sessizlik uğulduyor.",
              "Hiçbir harita bu kadar derine inmez."
            ]
          },
          loreBy: {
            aqua_01: {
              surface: [
                "Sonar sinyali temiz — yüzey mayınları burada seyrek.",
                "Tuzlu sis kapağa yapışıyor. Sakin ve düzenli ilerle.",
                "Eski şamandıra kayıtları Sektör {f} yakınından geçiyor.",
                "Güneş ışığı hâlâ üst gövde plakalarına ulaşıyor.",
                "Yavaş akıntılar su altı kablolarını sallıyor.",
                "Baloncuk izleri sular altında kalmış koridordan yükseliyor.",
                "Tuz tabakası pirinç kapak cıvatalarında parlıyor.",
                "Uzaktan gelen sonar uğultusu mavilikte kayboluyor.",
                "Üst denge tankları soğukta hafifçe tıklıyor.",
                "Kayıp bir servis dronu bir kez yanıp sönüp uzaklaşıyor."
              ],
              mid: [
                "Gövde orta derinlik basıncıyla inliyor. İpuçlarını dikkatle oku.",
                "Uçurumun altından metalik tıklamalar yankılanıyor.",
                "Akıntılar eski mayın ızgaralarının tozunu savuruyor.",
                "Güçlendirilmiş camın ardında zayıf bir ışık parlıyor.",
                "Sektör {f} basınç contaları sağlam — dikkatli ol.",
                "Röle yakınındaki contadan soğuk su sızıyor.",
                "Gölgeler batık geçidin üzerinde uzun uzun uzuyor.",
                "Çukur paraziti pusulanın sesini kesiyor.",
                "Her perçin denizin ağırlığı altında ince bir ses çıkarıyor.",
                "Yarı batık fenerler unutulmuş ölçüm hatlarını gösteriyor."
              ],
              core: [
                "AQUA-01'in çekirdek mührü bu ızgaranın altında uğulduyor.",
                "Bu derinliğe kurtarma sinyali ulaşmaz. Sayılara güven.",
                "Son okyanus katmanı — her bayrak hayati.",
                "Karanlık su tüm bölmelere sertçe baskı yapıyor.",
                "Derinlik jeneratörü ayaklarının altında uyanıyor.",
                "Termal bacalar demir ızgaranın ardında soluk cyan parlıyor.",
                "Derinlik göstergesi iki sektör önce yükselmeyi bıraktı.",
                "Buradaki sessizlik çelikten bile ağır hissettiriyor.",
                "Derin mahzenden seni tek bir temiz tahta ayırıyor.",
                "Son su mührü kilitli — kalan yükleri etkisiz hale getir."
              ]
            },
            desert_02: {
              surface: [
                "Kum taneleri terminalin üzerinden geçiyor.",
                "Kumullar eski işaretleri gömüyor; yavaşça tara.",
                "Telsiz rölesinden kuru bir parazit cızırdıyor.",
                "Güneşten solmuş plakalar Sektör {f}'te parlıyor.",
                "Rüzgar mayın tarlasının üzerinde yeni sırtlar çiziyor.",
                "Paslı radar çanağının ötesinde seraplar titreşiyor.",
                "Tek başına bir rüzgar gülü sıcak esintide gıcırdıyor.",
                "Bakır tozu tuş takımının köşelerine birikiyor.",
                "Çatlak güneş panelleri hâlâ zayıf ışığı yakalıyor.",
                "Kertenkele izleri tam güvenlik sınırında kesiliyor."
              ],
              mid: [
                "Çöl rüzgarı ızgarayı aşındırıyor.",
                "Sıcak hava uzak kumulları dalgalandırıyor.",
                "Yarı gömülü kablolar hâlâ kumun altında uğulduyor.",
                "Toz fırtınası yukarıdaki çelik anteni sarsıyor.",
                "Eski ölçüm kazıkları gömülü çekirdeği işaret ediyor.",
                "Kuru hava kablolar boyunca hafif statik çıtırtısı yapıyor.",
                "Kayan kumlar eski şablon numaralarını açığa çıkarıyor.",
                "Güneş alçalıyor; kehribar gölgeler hızla uzuyor.",
                "Gömülü bir türbin bacaya ılık kum üflüyor.",
                "Pusula iğneleri Sektör {f} üzerinde kararsız kalıyor."
              ],
              core: [
                "Son kumul mayınları saklıyor.",
                "Kum fırtınasından sinyal çıkmıyor.",
                "Camlaşmış kumun altında sığınak çekirdeği yatıyor.",
                "Soğutma fanları ince bakır kumuyla zorlanıyor.",
                "Tek bir temiz sektör vaha rölesini açacak.",
                "Erimiş kuvars duvarlar acil durum ışığında parlıyor.",
                "Mahzen kapısı yüzyıllık kumun altında inliyor.",
                "Yedek bataryalar sıcaklığın içinde sabit uğulduyor.",
                "Derin çöl çukurunda hataya sıfır pay kaldı.",
                "Asansörü açmak için son gömülü diziyi temizle."
              ]
            },
            bio_03: {
              surface: [
                "Zehirli sporlar ızgaranın üzerinde süzülüyor.",
                "Zümrüt sarmaşıklar terminali sarıyor.",
                "Kökler sektörler arasındaki beton zemini yarıyor.",
                "Nemli yosun Sektör {f}'in metalik sesini yumuşatıyor.",
                "Yeşil sis alt hava kilidinin önüne çöküyor.",
                "Fosforlu yapraklar camın üzerinden hafifçe geçiyor.",
                "Kubbelerden düzenli aralıklarla ince damlalar düşüyor.",
                "Sarmaşıklar eski güç hatlarını damar gibi takip ediyor.",
                "Hava yağmur ve klorofil kokusuyla keskin.",
                "Parlayan bir böcek çerçeve kenarından hızla geçiyor."
              ],
              mid: [
                "Biyosfer zehirle nabız atıyor.",
                "Yeşil filizler sinyal hatlarına uzanıyor.",
                "Bir satır tamamlandıkça biyolüminesans parlıyor.",
                "Cam kubbeler kalın sarmaşıkların altında inliyor.",
                "Sporlar gizli havalandırmaların çevresinde toplanıyor.",
                "Sıcak nem dış ekran kenarını buğulandırıyor.",
                "Polen bulutları yavaş zümrüt akımlarla dönüyor.",
                "Kökler uykudaki bir bağlantı kutusunu çatlatmış.",
                "Karanlık seranın derininde kozalar usulca açılıyor.",
                "Biyo-sisin içinde her sayı daha net parlıyor."
              ],
              core: [
                "Zehirli çekirdek uyandı.",
                "Her spor bir uyarı taşıyor.",
                "Kubbeler üzerimize kapanıyor — son düğümleri temizle.",
                "Derin kökler reaktör gövdesini sıkıca sarmış.",
                "Bu yoğun büyümeyi yalnızca saf mantık yarar.",
                "Zümrüt damarlar kalp atışınla aynı ritimde parlıyor.",
                "Hava filtreleri doygunluk sınırına yaklaşıyor.",
                "Eski tohum mahzenleri bu ızgaranın hemen ardında.",
                "Bayraklarını temiz tut — toksinler hızla yayılır.",
                "Son biyo-kilit etkisizleştirilmeyi bekliyor."
              ]
            },
            volkan_04: {
              surface: [
                "Küller sıcak metalin üstünde süzülüyor.",
                "Zemin ısıdan uğulduyor.",
                "Patlama kapılarından turuncu bir ışık sızıyor.",
                "Bazalt tozu Sektör {f}'in tuş takımını kaplıyor.",
                "Isı alarmları bir kez çalıp sessizliğe gömülüyor.",
                "Soğutma raylarından kısa kıvılcımlar sıçrıyor.",
                "Kuru kül taneleri solgun kar gibi yukarı süzülüyor.",
                "Çelik geçitler ayak altında hafifçe ısınıyor.",
                "Kırmızı uyarı lambaları kaya tünelinde yanıp sönüyor.",
                "Hafif bir sarsıntı tavandan toz döküyor."
              ],
              mid: [
                "Duvarların ardında magma parlıyor.",
                "Her havalandırma patlayabilir.",
                "Isı yükseliyor — kombonu bozmadan ilerle.",
                "Kükürt dumanı perçinlerin çevresinde kıvrılıyor.",
                "Izgaralar magma nehrinin üzerinde titreşiyor.",
                "Soğutma boruları ani buharla tıslıyor.",
                "Köz taneleri görüş camının önünden süzülüyor.",
                "Isı göstergesi kırmızı çizginin hemen altında geziyor.",
                "Erimiş yansımalar koyu demirde titreşiyor.",
                "Hızlı eller odayı serin tutar."
              ],
              core: [
                "Kalderanın kalbi yakın.",
                "Erimiş mayınlar aşağıda bekliyor.",
                "Yüzey asansörüne ulaşmadan önceki son sıcak sektör.",
                "Korlaşmış damarlar zırh plakalarının ardında atıyor.",
                "Sakin eller yükselen ısıyı yener.",
                "Mağara Sektör {f}'in altında derinden uğulduyor.",
                "Obsidyen yarıklar kenarlarda parlak kehribar ışıyor.",
                "Acil kapaklar son kilit için hazır bekliyor.",
                "Magma odasında tereddüte yer yok.",
                "Kaldera çekirdeğini etkisiz hale getir ve çık."
              ]
            },
            cyber_05: {
              surface: [
                "Mor bir tarama siber ızgaradan geçiyor.",
                "Neon glifler terminalde yanıp sönüyor.",
                "Şifreleme katmanları her satırda kalınlaşıyor.",
                "Sektör {f} güvenlik duvarı doğrulandı.",
                "Dijital yağmur camın üzerinden sessizce süzülüyor.",
                "Alçak synth uğultusu masa gövdesinde titreşiyor.",
                "Hayalet imleçler belleğin uzak ucunda yanıp sönüyor.",
                "Cyan ızgara çizgileri sonraki paket için hizalanıyor.",
                "Eski kayıtlar baş döndürücü hızda akıyor.",
                "Terminal saati keskin hex aralıklarla ilerliyor."
              ],
              mid: [
                "Ağ karoların altında nabız atıyor.",
                "Hayalet sinyaller karanlıkta çoğalıyor.",
                "Paket kaybı arttı — tıklamadan önce doğrula.",
                "Alt yordamlar gölgeli sektörlere dağılıyor.",
                "Orta ağda şifre anahtarları hızla değişiyor.",
                "Macenta parazit boş düğümler boyunca dalgalanıyor.",
                "Ayna sunucular her hamleyi iki kez yankılıyor.",
                "Temiz görünen satırlardaki sessiz tuzaklara dikkat et.",
                "Bant genişliği şifreli mayın özetleriyle daralıyor.",
                "İpuçlarına güvendiğinde sinyal netliği zirve yapıyor."
              ],
              core: [
                "Son güvenlik duvarı aşıldı.",
                "Çekirdeği son bir mayın koruyor.",
                "ROOT_ERİŞİMİ: son sektörün temizlenmesi bekleniyor.",
                "Çekirdek düğümleri soğuk cyan sessizliğinde yanıp sönüyor.",
                "Temiz bağlantı kesiliyor — sıfır hata kaldı.",
                "Ana bilgisayar fanı sakin bir gece uğultusuna iniyor.",
                "Her şifreli sektör saf mantığa boyun eğiyor.",
                "Bellek bankaları zaferini kaydetmek için bekliyor.",
                "Son doğrulama yaklaşıyor — sabit kal.",
                "Tahta tamamlandığında sistem geçersiz kılma hazır."
              ]
            }
          },
          cards: {
            iron_shield: { title: "Demir Kalkan", desc: "En fazla 1/1 kalkan taşınır; taşan her kalkan +5 Koşu Altını verir.", meta: (r) => r.shields < 1 ? `Kalkan: ${r.shields}/1 → 1/1` : "Dolu → +5G" },
            steel_armor: { title: "Çelik Zırh", desc: "Kalkan verir; kapasiteyi aşan her kalkan +5 Koşu Altınına dönüşür.", meta: (r) => r.shields < 1 ? "1/1 Kalkan +5G taşma" : "Dolu → +10G" },
            first_aid: { title: "İlk Yardım", desc: "+1 Can yeniler. Can yenileyen kartlar koşuda yalnızca bir kez tetiklenebilir.", meta: () => game.lives < game.maxLives ? `Can: ${game.lives} → ${game.lives + 1}` : `Can: ${game.lives}/${game.maxLives}` },
            monster_elixir: { title: "Canavar İksiri", desc: "Koşuda bir kez Max Can +1 artırır ve 1 Can doldurur.", meta: () => `Max Can: ${game.maxLives} → ${game.maxLives + 1}` },
            radar: { title: "Radar", desc: "Sonraki katta 1 güvenli kareyi kısa süre vurgular.", meta: () => "+1 İpucu" },
            scanner: { title: "Tarayıcı", desc: "Sonraki katta ipucu sınırı içinde en fazla 2 güvenli köşeyi vurgular.", meta: () => "En fazla 2 köşe" },
            detector: { title: "Dedektör", desc: "Sonraki katta 1 rastgele mayını vurgular; bayraklamaz.", meta: () => "+1 görsel işaret" },
            bomb_defusal: { title: "Bomba İmha", desc: "Sonraki katta en fazla 2 rastgele mayını vurgular; bayraklamaz.", meta: () => "+2 görsel işaret" },
            observer: { title: "Gözlemci", desc: "Sonraki katta rastgele satırda en fazla 2 mayını vurgular; bayraklamaz.", meta: () => "1 satır · en fazla 2" },
            greedy: { title: "Açgözlü", desc: "Her kopya Koşu Altınını %25 artırır (en fazla 2 kopya).", meta: (r) => `×${r.goldMultiplier.toFixed(2)} → ×${Math.min(1.5, r.goldMultiplier + 0.25).toFixed(2)}` },
            fast_dig: { title: "Hızlı Kazma", desc: "Sonraki katta güvenli kareler +2 temel Altın verir.", meta: () => "+2 temel G / Kare" },
            lucky_dice: { title: "Şanslı Zar", desc: "Koşu bakiyene +20 temel Altın ekler.", meta: () => "+20 temel Altın" },
            trap_disarmer: { title: "Tuzak Çözücü", desc: "Mayın hasarından kaçınma şansını %15 artırır; üst sınır %30 (2 kopya).", meta: (r) => `Kaçınma: %${Math.round(r.dodgeChance * 100)} → %${Math.round(Math.min(0.30, r.dodgeChance + 0.15) * 100)}` },
            copper_charm: { title: "Bakır Bilezik", desc: "Sonraki katta ilk güvenli kare +3 temel Altın verir.", meta: () => "+3 temel G İlk Güvenli" },
            kevlar_vest: { title: "Çelik Yelek", desc: "Canın 1'e düştüğünde otomatik +1 Kalkan kazanırsın (koşuda 1 kez).", meta: () => "1 Can → +1 Kalkan" },
            map_scrap: { title: "Harita Parçası", desc: "Sonraki katta rastgele bir güvenli köşeyi katın ipucu sınırı içinde vurgular.", meta: () => "+1 Güvenli İpucu" },
            strong_coffee: { title: "Taze Kahve", desc: "Anında +1 İpucu verir ve sonraki kata en fazla 1 kombo taşır.", meta: () => "+1 İpucu & 1 Kombo" },
            scavenger: { title: "Hurdacı", desc: "Mayın kalkan/can kaybettirdiğinde kopya başına +3 temel Altın verir (en fazla 2).", meta: (r) => `+${Math.min(2, r.scavengerStacks || 0) * 3} → +${Math.min(2, (r.scavengerStacks || 0) + 1) * 3} temel G` },
            eagle_eye: { title: "Keskin Göz", desc: "Her katta büyük ipuçlu bir satırda 1 güvenli kareyi vurgular.", meta: () => "Kat başına 1 ipucu" },
            magnifier: { title: "Büyüteç", desc: "Kat başına en fazla 1 ek görsel ipucu verir; katın ipucu sınırı içindedir.", meta: () => "Kat başına 1 ek ipucu" },
            loaded_die: { title: "Hileli Zar", desc: "Ödül ekranında kat başına 1 ücretsiz kart Yenileme (Reroll) açar.", meta: (r) => `Yenile: ${(r.rerollStacks || 0) + 1}/Kat` },
            safe_zone: { title: "Güvenli Bölge", desc: "Koşuda bir kez, sonraki katta ilk açışını temiz 0 karesine yönlendirir.", meta: () => "1 kat · koşuda 1 kez" },
            shieldsmith: { title: "Kalkan Dökümcüsü", desc: "Arka arkaya 2 hasarsız katı geçince koşuda bir kez en fazla 1 kalkan verir.", meta: () => "1 Kalkan · koşuda 1 kez" },
            thrift: { title: "Tasarrufçu", desc: "Checkpoint maliyetini kopya başına %15 düşürür (en fazla 2 kopya).", meta: (r) => `-%${Math.round((1 - Math.pow(0.85, Math.min(2, (r.thriftStacks || 0) + 1))) * 100)} CP Fiyatı` },
            phoenix_feather: { title: "Anka Kuşu Tüyü", desc: "Koşuda bir kez, checkpoint harcamadan o katta 1 Canla dirilirsin; kalkan vermez.", meta: () => "1× Dirilme" },
            overdrive: { title: "Kombo Makinesi", desc: "Her katta bir kez 5'li kombo serisinde 1 güvenli kareyi vurgular.", meta: () => "Kat başına 1 ipucu" },
            golden_age: { title: "Altın Çağ", desc: "Her kat başında mevcut Koşu Altınının %5'ini verir (kopya başına en fazla +25, en fazla 2 kopya).", meta: (r) => `Max +${Math.min(2, (r.goldenAgeStacks || 0) + 1) * 25} temel G/Kat` },
            bastion: { title: "Kalkan Ustası", desc: "Her aktif Kalkan kazanılan altını %5 artırır; artış en fazla %10. En fazla 2 kopya.", meta: () => "+%5 / Kalkan · Üst sınır %10" },
            xray_lens: { title: "X-Ray Gözlüğü", desc: "Kat başında 1 rastgele mayının konumunu vurgular; bayraklamaz.", meta: () => "Kat başına 1 görsel işaret" },
            combo_bounty: { title: "Kombo Ödülü", desc: "Kat başına bir kez, 8 komboya ulaşınca +3 temel Altın verir.", meta: () => "+3 temel G · 8 Kombo" },
            steady_hand: { title: "Sabit El", desc: "Kat başına bir kez, 6+ kombodayken mayına basmak Kalkan veya Can harcamaz; ancak kombo sıfırlanır.", meta: () => "Kat başına 1 ücretsiz vuruş · 6+ Kombo" },
            oracle_lens: { title: "Kahin Merceği", desc: "Her kat başında 1 güvenli kareyi ve 1 mayını vurgular (yalnızca görsel; kat yardım sınırı içinde).", meta: () => "%0,5 · MİTİK" },
            aegis_core: { title: "Aegis Çekirdeği", desc: "Her 5. kat başında Kalkanın boşsa yeniler (en fazla 1/1).", meta: () => "%0,5 · MİTİK" },
            auto_flag_chip: { title: "Oto-Bayrak Çipi", desc: "Yalnızca tamamlanan satır veya sütunun kesinleştirdiği mayınları otomatik bayraklar. Güvenli kare açmaz.", meta: () => "%0,5 · MİTİK" },
            line_scout: { title: "İz Sürücü", desc: "Her yeni sektörde en az kapalı kare kalan ipucu çizgisini vurgular. Görsel yönlendirme yapar; kare açmaz veya bayraklamaz.", meta: () => "Sektör başına 1 tarama" },
            prism_lens: { title: "Prizma Merceği", desc: "Bir ipucuna dokunarak matematiksel olarak kesinleşmiş en fazla 2 kapalı mayını vurgula. Sektör başına 1 kez; kare açmaz veya bayraklamaz.", meta: () => "1 Tarama · En fazla 2" },
            gold_vein: { title: "Altın Damarı", desc: "Hasar almadan tamamlanan sektörde altın bonuslarıyla çarpılan +3 temel Koşu Altını kazan.", meta: () => "+3 temel G / Kusursuz Sektör" },
            margin_coupon: { title: "İndirim Kuponu", desc: "Koşuda bir kez, sonraki Altın ile İpucu alımını %20 ucuzlatır.", meta: () => "-%20 Sonraki İpucu · 1×" },
            amber_chip: { title: "Kehribar Çip", desc: "Her sektör tamamlandığında altın bonuslarıyla çarpılan +2 temel Koşu Altını verir.", meta: () => "+2 temel G / Sektör" },
            combo_anchor: { title: "Kombo Çapası", desc: "Sektör başına bir kez, 4+ komboda kalkansız mayına basınca 0 yerine 2 kombo korur.", meta: () => "2 Kombo Koru · 1×/Sektör" },
            risk_meter: { title: "Risk Ölçer", desc: "Komşu mayın sayısı 3 veya daha yüksek bir güvenli kare açtığında +1 ekstra kombo verir.", meta: () => "3+ Mayın → +1 Kombo" },
            salvage_ledger: { title: "Kayıt Defteri", desc: "Bir sektörü hiç İpucu kullanmadan tamamlarsan +2 temel Koşu Altını kazanırsın.", meta: () => "+2 temel G · İpucusuz" },
            echo_ping: { title: "Yankı Sinyali", desc: "Her sektördeki ilk Altınlı İpucu alımı -15G indirimli olur (en az 20G).", meta: () => "-15G İlk İpucu / Sektör" },
            shatter_signal: { title: "Kırılma Sinyali", desc: "Sektör başına bir kez, Kalkanın mayınla kırıldığında anında +1 ücretsiz İpucu hakkı kazanırsın.", meta: () => "Kalkan Kırılması → +1 İpucu" },
            cool_regulator: { title: "Soğutucu Regülatör", desc: "Dinamik İpucu fiyat artış çarpanını 1.5× yerine 1.25× değerine düşürür.", meta: () => "İpucu Çarpanı: 1.5× → 1.25×" },
            momentum_coil: { title: "Momentum Bobini", desc: "Bir satır veya sütunun tüm güvenli kareleri açıldığında +2 ekstra kombo verir.", meta: () => "Çizgi Tamamlama → +2 Kombo" },
            halving_brace: { title: "Sönümleyici Zırh", desc: "4+ komboda kalkansız mayına basıldığında kombonun sıfırlanmak yerine yarısı korunur.", meta: () => "Kombonun %50'sini Koru" },
            pulse_scanner: { title: "Nabız Tarayıcı", desc: "Bir sektörde her 10 güvenli kare açılışında 1 kapalı güvenli kareyi vurgular (yardım sınırı içinde).", meta: () => "10 Güvenli → 1 Görsel İpucu" },
            mirage_buffer: { title: "Serap Tamponu", desc: "Sektör başına bir kez, ilk mayın vuruşunu Kalkan veya Can harcamadan soğurur; komboyu yarılar.", meta: () => "İlk Vuruş / Sektör · ½ Kombo" },
            combo_mint: { title: "Kombo Darphanesi", desc: "Kombon 10 veya üzerindeyken kazanılan tüm Koşu Altınları ×1.35 ile çarpılır.", meta: () => "10+ Kombo → ×1.35G" },
            cascade_chip: { title: "Dalga Çipi", desc: "Klasik 0-mayın açılışını açar: 0 hücresini açtığında komşu güvenli kareler otomatik açılır.", meta: () => "0-Mayın Zincir Açma" }
          }
        }
      };

      function getLang() {
        return (save && save.settings && save.settings.lang === "tr") ? "tr" : "en";
      }

      function t(key, vars = null) {
        const dict = I18N[getLang()] || I18N.en;
        let str = dict[key];
        if (str === undefined) str = I18N.en[key] ?? key;
        if (vars && typeof str === "string") {
          for (const [k, v] of Object.entries(vars)) {
            str = str.replaceAll(`{${k}}`, String(v));
          }
        }
        return str;
      }

      function getRarityLabel(rarity) {
        if (rarity === "mythic") return t("rarityMythic");
        if (rarity === "legendary") return t("rarityLegendary");
        if (rarity === "epic") return t("rarityEpic");
        if (rarity === "rare") return t("rarityRare");
        return t("rarityCommon");
      }

      function getCardCopy(card) {
        const dict = I18N[getLang()] || I18N.en;
        return (dict.cards && dict.cards[card.id]) || I18N.en.cards[card.id];
      }

      /* =========================================================
         ICONS & CONSTANTS
         ========================================================= */
      const ICONS = {
        heart: `<svg class="heart" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`,
        flag: `<svg class="cell-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3v18"/><path d="M6 4h11l-2.6 4.5L17 13H6" fill="currentColor"/></svg>`,
        mine: `<svg class="cell-svg" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="5.5"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/><circle cx="10.2" cy="10.2" r="1.4" fill="#fff" opacity="0.65"/></svg>`,
        wrongFlag: `<svg class="cell-svg" viewBox="0 0 24 24" fill="none" stroke="#fb7185" stroke-width="2.6" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>`,
        trophy: `<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>`,
        boom: `<svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="6"/><path d="M12 2v3.2M12 18.8V22M2 12h3.2M18.8 12H22M4.9 4.9l2.3 2.3M16.8 16.8l2.3 2.3M19.1 4.9l-2.3 2.3M7.2 16.8l-2.3 2.3" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`
      };

      const MAX_LIVES = 3;
      const MAX_SHIELDS = 1;
      const SHIELD_OVERFLOW_GOLD = 5;
      const MAX_AUTO_FLAGS_PER_FLOOR = 2;
      const MAX_MINE_HINTS_PER_FLOOR = 2;
      const HINTS_PER_GAME = 0;
      const HINT_GOLD_COST = 75;
      const HINT_COST_MULTIPLIER = 1.5;
      const SKIP_AQUA_START_GOLD = 250;
      const SKIP_AQUA_START_HINTS = 3;
      const GOLD_REWARD_SCALE = 0.30;
      const MAX_SAFE_CELL_GOLD_PER_SECTOR = 13;

      const META_UPGRADES = [
        {
          id: "maxHp",
          maxLevel: 3,
          costs: [80, 160, 300],
          titleKey: "upgMaxHpTitle",
          descKey: "upgMaxHpDesc",
          color: "#fb7185",
          bg: "rgba(244, 63, 94, 0.16)",
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`
        },
        {
          id: "startShield",
          maxLevel: 1,
          costs: [70],
          titleKey: "upgShieldTitle",
          descKey: "upgShieldDesc",
          color: "#38bdf8",
          bg: "rgba(56, 189, 248, 0.16)",
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z"/></svg>`
        },
        {
          id: "startHint",
          maxLevel: 3,
          costs: [60, 130, 240],
          titleKey: "upgHintTitle",
          descKey: "upgHintDesc",
          color: "#c084fc",
          bg: "rgba(192, 132, 252, 0.16)",
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V17h6v-.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z"/></svg>`
        },
        {
          id: "goldBonus",
          maxLevel: 3,
          costs: [75, 140, 230],
          titleKey: "upgGoldTitle",
          descKey: "upgGoldDesc",
          color: "#fbbf24",
          bg: "rgba(251, 191, 36, 0.16)",
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5" fill="none" stroke="#92400e" stroke-width="1.8"/></svg>`
        },
        {
          id: "skipAqua",
          maxLevel: 1,
          costs: [450],
          titleKey: "upgSkipAquaTitle",
          descKey: "upgSkipAquaDesc",
          color: "#22d3ee",
          bg: "rgba(34, 211, 238, 0.16)",
          requiresAquaCleared: true,
          toggle: true,
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h15"/><path d="m13 6 6 6-6 6"/><path d="M5 5v14"/></svg>`
        }
      ];

      const UPGRADE_GLOBAL_PRICE_FACTOR = 0.35;

      function getTotalPurchasedUpgrades(upgrades) {
        const src = upgrades || (typeof save !== "undefined" && save && save.upgrades) || {};
        return META_UPGRADES.reduce((sum, u) => sum + Math.max(0, Number(src[u.id]) || 0), 0);
      }

      function getUpgradeCost(upg, level = null, upgrades = null) {
        const src = upgrades || (typeof save !== "undefined" && save && save.upgrades) || {};
        const lv = level === null ? Math.max(0, Number(src[upg.id]) || 0) : Math.max(0, Number(level) || 0);
        if (lv >= upg.maxLevel) return 0;
        const baseCost = upg.costs[lv];
        const totalPurchased = getTotalPurchasedUpgrades(src);
        const globalMultiplier = 1 + totalPurchased * UPGRADE_GLOBAL_PRICE_FACTOR;
        return Math.round(baseCost * globalMultiplier);
      }

      function getCheckpointCost() {
        const base = getActivePlanet().checkpointBaseCost || 1000;
        const purchases = Number.isInteger(game.run && game.run.checkpointPurchases)
          ? Math.max(0, game.run.checkpointPurchases)
          : 0;
        const thrift = (typeof game !== "undefined" && game.run && game.run.thriftStacks) ? game.run.thriftStacks : 0;
        return Math.max(10, Math.round(base * Math.pow(2, purchases) * Math.pow(0.85, Math.min(2, thrift))));
      }

      const ROGUELIKE_CARDS = [
        {
          id: "iron_shield",
          rarity: "common",
          rarityLabel: "Normal",
          title: "Demir Kalkan",
          desc: "+1 Kalkan verir (mayından korur).",
          color: "#38bdf8",
          bg: "rgba(56, 189, 248, 0.16)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z"/></svg>`,
          meta: (r) => r.shields < MAX_SHIELDS ? `Kalkan: ${r.shields}/1 → 1/1` : `Dolu → +${SHIELD_OVERFLOW_GOLD}G`,
          apply: () => { addShield(1); }
        },
        {
          id: "steel_armor",
          rarity: "epic",
          rarityLabel: "Destansı",
          title: "Çelik Zırh",
          desc: "+2 Kalkan verir (mayından korur).",
          color: "#60a5fa",
          bg: "rgba(96, 165, 250, 0.2)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L4 5v6c0 5.2 3.4 9.9 8 11 4.6-1.1 8-5.8 8-11V5l-8-3z" fill="currentColor" fill-opacity="0.22"/><path d="M12 7v10M8.5 11.5h7"/></svg>`,
          meta: (r) => r.shields < MAX_SHIELDS ? `Kalkan: ${r.shields}/1 → 1/1 · +${SHIELD_OVERFLOW_GOLD}G` : `Dolu → +${SHIELD_OVERFLOW_GOLD * 2}G`,
          apply: () => { addShield(2); }
        },
        {
          id: "first_aid",
          rarity: "common",
          rarityLabel: "Normal",
          title: "İlk Yardım",
          desc: "+1 Can yeniler.",
          color: "#fb7185",
          bg: "rgba(244, 63, 94, 0.16)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><line x1="12" y1="8.5" x2="12" y2="15.5"/><line x1="8.5" y1="12" x2="15.5" y2="12"/></svg>`,
          meta: () => game.lives < game.maxLives ? `Can: ${game.lives} → ${game.lives + 1}` : `Can: ${game.lives}/${game.maxLives}`,
          apply: () => {
            if (!game.run.survivalHealUsed && game.lives < game.maxLives) {
              game.lives++;
              game.run.survivalHealUsed = true;
            }
          }
        },
        {
          id: "monster_elixir",
          rarity: "legendary",
          rarityLabel: "Efsanevi",
          title: "Canavar İksiri",
          desc: "Koşu başına bir kez Max Can +1 artar ve 1 Can doldurur.",
          color: "#f43f5e",
          bg: "rgba(244, 63, 94, 0.22)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3h4"/><path d="M10 3v5l-4.5 7.5A4 4 0 0 0 8.9 21h6.2a4 4 0 0 0 3.4-5.5L14 8V3"/><path d="M7.5 15h9" stroke-opacity="0.8"/></svg>`,
          meta: () => `Max Can: ${game.maxLives} → ${game.maxLives + 1}`,
          apply: () => {
            if (!game.run.survivalHealUsed) {
              game.maxLives += 1;
              game.lives = Math.min(game.maxLives, game.lives + 1);
              game.run.survivalHealUsed = true;
            }
          }
        },
        {
          id: "radar",
          rarity: "rare",
          rarityLabel: "Nadir",
          title: "Radar",
          desc: "Sonraki katta 1 güvenli kareyi kısa süre vurgular.",
          color: "#34d399",
          bg: "rgba(16, 185, 129, 0.18)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12l6.3-6.3"/></svg>`,
          meta: () => "+1 Görsel İpucu",
          apply: (r) => { r.pendingRadar = Math.min(1, (r.pendingRadar || 0) + 1); }
        },
        {
          id: "scanner",
          rarity: "rare",
          rarityLabel: "Nadir",
          title: "Tarayıcı",
          desc: "Sonraki katta en fazla 2 güvenli köşeyi kısa süre vurgular.",
          color: "#2dd4bf",
          bg: "rgba(45, 212, 191, 0.18)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V5a1 1 0 0 1 1-1h4"/><path d="M15 4h4a1 1 0 0 1 1 1v4"/><path d="M20 15v4a1 1 0 0 1-1 1h-4"/><path d="M9 20H5a1 1 0 0 1-1-1v-4"/><circle cx="12" cy="12" r="2" fill="currentColor"/></svg>`,
          meta: () => "En fazla 2 Köşe",
          apply: (r) => { r.pendingScanner = true; }
        },
        {
          id: "detector",
          rarity: "common",
          rarityLabel: "Normal",
          title: "Dedektör",
          desc: "Sonraki katta ipucu sınırı içinde 1 mayını kısa süre vurgular; bayraklamaz.",
          color: "#fbbf24",
          bg: "rgba(245, 158, 11, 0.16)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3v18"/><path d="M5 4h11l-2.6 4.5L16 13H5" fill="currentColor" fill-opacity="0.3"/></svg>`,
          meta: () => "+1 Görsel İşaret",
          apply: (r) => { r.pendingDetector += 1; }
        },
        {
          id: "bomb_defusal",
          rarity: "rare",
          rarityLabel: "Nadir",
          title: "Bomba İmha",
          desc: "Sonraki katta ipucu sınırı içinde en fazla 2 mayını kısa süre vurgular; bayraklamaz.",
          color: "#fb923c",
          bg: "rgba(251, 146, 60, 0.18)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="13" r="6" fill="currentColor" fill-opacity="0.22"/><path d="M15.5 8.5L18 6"/><path d="M19 3l2 2M21 7h-2"/></svg>`,
          meta: () => "+2 Görsel İşaret",
          apply: (r) => { r.pendingDetector += 2; }
        },
        {
          id: "observer",
          rarity: "rare",
          rarityLabel: "Nadir",
          title: "Gözlemci",
          desc: "Sonraki katta rastgele bir satırdaki en fazla 2 mayını vurgular; bayraklamaz.",
          color: "#c084fc",
          bg: "rgba(192, 132, 252, 0.18)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>`,
          meta: () => "Satır · En fazla 2",
          apply: (r) => { r.pendingObserver += 1; }
        },
        {
          id: "greedy",
          rarity: "legendary",
          rarityLabel: "Efsanevi",
          title: "Açgözlü",
          desc: "Koşuda kazanılan altını kopya başına %25 artırır (en fazla 2 kopya).",
          color: "#f59e0b",
          bg: "rgba(251, 191, 36, 0.2)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5" fill="none" stroke="#92400e" stroke-width="1.8"/></svg>`,
          meta: (r) => `×${r.goldMultiplier.toFixed(2)} → ×${Math.min(1.5, r.goldMultiplier + 0.25).toFixed(2)}`,
          apply: (r) => {
            r.goldMultiplier = Math.min(1.5, Number((r.goldMultiplier + 0.25).toFixed(2)));
            r.greedyStacks = (r.greedyStacks || 0) + 1;
          }
        },
        {
          id: "fast_dig",
          rarity: "common",
          rarityLabel: "Normal",
          title: "Hızlı Kazma",
          desc: "Sonraki katta güvenli kareler +2 temel Altın verir.",
          color: "#38bdf8",
          bg: "rgba(14, 165, 233, 0.18)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 5.5L18.5 9.5"/><path d="M3 21l9-9"/><path d="M12 6c2.5-2.5 6.5-2.5 9 0-2.5 2.5-2.5 6.5 0 9"/></svg>`,
          meta: () => "+2 temel G / Kare",
          apply: (r) => { r.pendingFastDig = true; }
        },
        {
          id: "lucky_dice",
          rarity: "epic",
          rarityLabel: "Destansı",
          dropWeight: 0.25,
          title: "Şanslı Zar",
          desc: "Anında +20 temel Koşu Altını kazandırır.",
          color: "#facc15",
          bg: "rgba(250, 204, 21, 0.18)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="9" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/></svg>`,
          meta: () => "+20 temel Koşu Altını",
          apply: (r) => {
            addGold(20);
          }
        },
        {
          id: "trap_disarmer",
          rarity: "legendary",
          rarityLabel: "Efsanevi",
          title: "Tuzak Çözücü",
          desc: "Mayında %15 hasardan kaçınma verir; en fazla %30 (2 kopya).",
          color: "#a78bfa",
          bg: "rgba(167, 139, 250, 0.2)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L4 14h7l-1 8 10-12h-7l0-8z" fill="currentColor" fill-opacity="0.22"/></svg>`,
          meta: (r) => `Kaçınma: %${Math.round(r.dodgeChance * 100)} → %${Math.round(Math.min(0.30, r.dodgeChance + 0.15) * 100)}`,
          apply: (r) => {
            r.dodgeChance = Math.min(0.30, Number((r.dodgeChance + 0.15).toFixed(2)));
            r.trapStacks = (r.trapStacks || 0) + 1;
          }
        },
        // Additional roguelike cards (Common: 5, Rare: 8, Legendary: 6)
        {
          id: "copper_charm",
          rarity: "common",
          color: "#ea580c",
          bg: "rgba(234, 88, 12, 0.18)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 4v2M12 18v2"/></svg>`,
          apply: (r) => { r.pendingCopperCharm = Math.min(3, (r.pendingCopperCharm || 0) + 3); }
        },
        {
          id: "kevlar_vest",
          rarity: "rare",
          color: "#94a3b8",
          bg: "rgba(148, 163, 184, 0.2)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h3l2 3 2-3h3l2 4-2 2v10H7V10L5 8l2-4z" fill="currentColor" fill-opacity="0.2"/><path d="M12 10v6M9.5 13h5"/></svg>`,
          apply: (r) => { r.kevlarActive = true; }
        },
        {
          id: "map_scrap",
          rarity: "common",
          color: "#d97706",
          bg: "rgba(217, 119, 6, 0.18)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>`,
          apply: (r) => { r.pendingMapScrap = (r.pendingMapScrap || 0) + 1; }
        },
        {
          id: "strong_coffee",
          rarity: "common",
          color: "#b45309",
          bg: "rgba(180, 83, 9, 0.2)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 0 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" fill="currentColor" fill-opacity="0.18"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>`,
          apply: (r) => {
            r.pendingCoffeeHint = (r.pendingCoffeeHint || 0) + 1;
            r.carryComboNext = true;
          }
        },
        {
          id: "scavenger",
          rarity: "rare",
          color: "#eab308",
          bg: "rgba(234, 179, 8, 0.18)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
          apply: (r) => { r.scavengerStacks = Math.min(2, (r.scavengerStacks || 0) + 1); }
        },
        {
          id: "eagle_eye",
          rarity: "rare",
          color: "#06b6d4",
          bg: "rgba(6, 182, 212, 0.18)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3" fill="currentColor"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/></svg>`,
          apply: (r) => { r.eagleEyeStacks = (r.eagleEyeStacks || 0) + 1; }
        },
        {
          id: "magnifier",
          rarity: "rare",
          color: "#38bdf8",
          bg: "rgba(56, 189, 248, 0.2)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.5" cy="10.5" r="7" fill="currentColor" fill-opacity="0.16"/><line x1="21" y1="21" x2="15.5" y2="15.5"/><line x1="10.5" y1="7.5" x2="10.5" y2="13.5"/><line x1="7.5" y1="10.5" x2="13.5" y2="10.5"/></svg>`,
          apply: (r) => { r.magnifierStacks = (r.magnifierStacks || 0) + 1; }
        },
        {
          id: "loaded_die",
          rarity: "rare",
          color: "#60a5fa",
          bg: "rgba(96, 165, 250, 0.2)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/><circle cx="12" cy="12" r="2" fill="currentColor"/></svg>`,
          apply: (r) => { r.rerollStacks = (r.rerollStacks || 0) + 1; }
        },
        {
          id: "safe_zone",
          rarity: "rare",
          color: "#10b981",
          bg: "rgba(16, 185, 129, 0.2)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4" fill="currentColor" fill-opacity="0.18"/><path d="M9 12l2 2 4-4"/></svg>`,
          apply: (r) => {
            if (!r.safeZoneUsed) {
              r.safeZoneFloors = 1;
              r.safeZoneUsed = true;
            }
          }
        },
        {
          id: "shieldsmith",
          rarity: "rare",
          color: "#0ea5e9",
          bg: "rgba(14, 165, 233, 0.2)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L4 5v6c0 5.2 3.4 9.9 8 11 4.6-1.1 8-5.8 8-11V5l-8-3z" fill="currentColor" fill-opacity="0.2"/><path d="M9 12l2 2 4-4"/></svg>`,
          apply: (r) => { r.shieldsmithStacks = Math.min(1, (r.shieldsmithStacks || 0) + 1); }
        },
        {
          id: "thrift",
          rarity: "rare",
          color: "#34d399",
          bg: "rgba(52, 211, 153, 0.18)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" fill="currentColor" fill-opacity="0.18"/><line x1="9" y1="9" x2="15" y2="9"/></svg>`,
          apply: (r) => { r.thriftStacks = Math.min(2, (r.thriftStacks || 0) + 1); }
        },
        {
          id: "phoenix_feather",
          rarity: "mythic",
          color: "#fb923c",
          bg: "rgba(251, 146, 60, 0.22)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" fill="currentColor" fill-opacity="0.24"/><line x1="16" y1="8" x2="2" y2="22"/><line x1="17.5" y1="15" x2="9" y2="15"/></svg>`,
          apply: (r) => {
            if (!r.phoenixUsed) r.phoenixCharges = 1;
          }
        },
        {
          id: "overdrive",
          rarity: "legendary",
          color: "#e879f9",
          bg: "rgba(232, 121, 249, 0.22)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" fill="currentColor" fill-opacity="0.26"/></svg>`,
          apply: (r) => { r.overdriveStacks = Math.min(1, (r.overdriveStacks || 0) + 1); }
        },
        {
          id: "golden_age",
          rarity: "legendary",
          color: "#fbbf24",
          bg: "rgba(251, 191, 36, 0.24)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 18h20l-2-10-4.5 4L12 5l-3.5 7L4 8l-2 10z" fill="currentColor" fill-opacity="0.26"/><line x1="4" y1="21" x2="20" y2="21"/></svg>`,
          apply: (r) => { r.goldenAgeStacks = Math.min(2, (r.goldenAgeStacks || 0) + 1); }
        },
        {
          id: "bastion",
          rarity: "epic",
          color: "#818cf8",
          bg: "rgba(129, 140, 248, 0.24)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L4 5v6c0 5.2 3.4 9.9 8 11 4.6-1.1 8-5.8 8-11V5l-8-3z" fill="currentColor" fill-opacity="0.26"/><circle cx="12" cy="11" r="3"/></svg>`,
          apply: (r) => { r.bastionStacks = Math.min(2, (r.bastionStacks || 0) + 1); }
        },
        {
          id: "xray_lens",
          rarity: "epic",
          color: "#22d3ee",
          bg: "rgba(34, 211, 238, 0.24)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="13" r="4" fill="currentColor" fill-opacity="0.22"/><circle cx="17" cy="13" r="4" fill="currentColor" fill-opacity="0.22"/><path d="M11 13h2M3 13l-1-3M21 13l1-3"/></svg>`,
          apply: (r) => { r.xrayStacks = Math.min(1, (r.xrayStacks || 0) + 1); }
        },
        {
          id: "auto_flag_chip",
          rarity: "mythic",
          color: "#a5f3fc",
          bg: "rgba(103, 232, 249, 0.2)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3h8l5 5v8l-5 5H8l-5-5V8z" fill="currentColor" fill-opacity="0.16"/><path d="M7 12h10M12 7v10"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/></svg>`,
          meta: () => "0.5% DROP",
          apply: (r) => { r.autoFlagChip = true; }
        },
        {
          id: "line_scout",
          rarity: "rare",
          rarityLabel: "Nadir",
          color: "#34d399",
          bg: "rgba(52, 211, 153, 0.18)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3z" fill="currentColor" fill-opacity="0.2"/><circle cx="12" cy="12" r="2"/></svg>`,
          apply: (r) => { r.lineScout = true; }
        },
        {
          id: "prism_lens",
          rarity: "legendary",
          rarityLabel: "Efsanevi",
          color: "#a5f3fc",
          bg: "rgba(103, 232, 249, 0.2)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l8 7-8 13L4 9l8-7z" fill="currentColor" fill-opacity="0.2"/><path d="M4 9h16M8 9l4 13 4-13M8 5l4 4 4-4"/></svg>`,
          apply: (r) => { r.prismLens = true; }
        },
        {
          id: "gold_vein",
          rarity: "rare",
          rarityLabel: "Nadir",
          color: "#fbbf24",
          bg: "rgba(251, 191, 36, 0.19)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.17"/><path d="M14.8 8.5c-.6-.7-1.5-1-2.7-1-1.6 0-2.7.8-2.7 2s1 1.8 2.7 2.2 2.7 1 2.7 2.3-1.1 2.2-2.9 2.2c-1.2 0-2.3-.4-3-1.2M12 6v12"/></svg>`,
          apply: (r) => { r.goldVein = true; }
        },
        {
          id: "combo_bounty",
          rarity: "rare",
          color: "#f97316",
          bg: "rgba(249, 115, 22, 0.19)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" fill="currentColor" fill-opacity="0.2"/></svg>`,
          apply: (r) => { r.comboBountyStacks = Math.min(1, (r.comboBountyStacks || 0) + 1); }
        },
        {
          id: "steady_hand",
          rarity: "legendary",
          color: "#f472b6",
          bg: "rgba(244, 114, 182, 0.22)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M18 11V6a2 2 0 0 0-4 0v5M14 11V4a2 2 0 0 0-4 0v7M10 11V6a2 2 0 0 0-4 0v8c0 4 3 7 7 7s7-3 7-7v-3a2 2 0 0 0-4 0" fill="currentColor" fill-opacity="0.16"/></svg>`,
          apply: (r) => { r.steadyHand = true; }
        },
        {
          id: "oracle_lens",
          rarity: "mythic",
          color: "#c4b5fd",
          bg: "rgba(196, 181, 253, 0.2)",
          meta: () => "0.5% DROP",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z" fill="currentColor" fill-opacity="0.14"/><circle cx="12" cy="12" r="3"/></svg>`,
          apply: (r) => { r.oracleLens = true; }
        },
        {
          id: "aegis_core",
          rarity: "mythic",
          color: "#67e8f9",
          bg: "rgba(103, 232, 249, 0.2)",
          meta: () => "0.5% DROP",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z" fill="currentColor" fill-opacity="0.2"/><path d="M12 8v6M9 11h6"/></svg>`,
          apply: (r) => { r.aegisCore = true; }
        },
        // Expanded Relic Pool (Common: 3, Rare: 3, Epic: 3, Legendary: 2, Mythic: 2)
        {
          id: "margin_coupon",
          rarity: "common",
          color: "#86efac",
          bg: "rgba(134, 239, 172, 0.16)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2M13 17v2M13 11v2"/></svg>`,
          apply: (r) => {
            if (!r.discountCouponUsed) r.discountCouponReady = true;
          }
        },
        {
          id: "amber_chip",
          rarity: "rare",
          color: "#f59e0b",
          bg: "rgba(245, 158, 11, 0.16)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 20 7 20 17 12 22 4 17 4 7 12 2" fill="currentColor" fill-opacity="0.18"/><circle cx="12" cy="12" r="3"/></svg>`,
          apply: (r) => { r.amberChipStacks = Math.min(1, (r.amberChipStacks || 0) + 1); }
        },
        {
          id: "combo_anchor",
          rarity: "common",
          color: "#93c5fd",
          bg: "rgba(147, 197, 253, 0.16)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="3"/><line x1="12" y1="22" x2="12" y2="8"/><path d="M5 12H2a10 10 0 0 0 20 0h-3"/></svg>`,
          apply: (r) => { r.comboAnchor = true; }
        },
        {
          id: "risk_meter",
          rarity: "rare",
          color: "#fb7185",
          bg: "rgba(251, 113, 133, 0.18)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>`,
          apply: (r) => { r.riskMeter = true; }
        },
        {
          id: "salvage_ledger",
          rarity: "rare",
          color: "#fcd34d",
          bg: "rgba(252, 211, 77, 0.18)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
          apply: (r) => { r.salvageLedger = true; }
        },
        {
          id: "echo_ping",
          rarity: "rare",
          color: "#22d3ee",
          bg: "rgba(34, 211, 238, 0.18)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/></svg>`,
          apply: (r) => { r.echoPing = true; }
        },
        {
          id: "shatter_signal",
          rarity: "epic",
          color: "#c084fc",
          bg: "rgba(192, 132, 252, 0.22)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L4 5v6c0 5.2 3.4 9.9 8 11 4.6-1.1 8-5.8 8-11V5l-8-3z" fill="currentColor" fill-opacity="0.16"/><path d="M12 2l-2 7 4 3-2 10"/></svg>`,
          apply: (r) => { r.shatterSignal = true; }
        },
        {
          id: "cool_regulator",
          rarity: "epic",
          color: "#a855f7",
          bg: "rgba(168, 85, 247, 0.22)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.14"/><path d="M12 7v5l3 3"/></svg>`,
          apply: (r) => { r.coolRegulator = true; }
        },
        {
          id: "momentum_coil",
          rarity: "epic",
          color: "#e879f9",
          bg: "rgba(232, 121, 249, 0.22)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12c0-4 3-7 7-7 3 0 5 2 5 5 0 2-1.5 4-4 4s-4-2-4-4"/><path d="M21 12c0 4-3 7-7 7-3 0-5-2-5-5"/></svg>`,
          apply: (r) => { r.momentumCoil = true; }
        },
        {
          id: "halving_brace",
          rarity: "legendary",
          color: "#fbbf24",
          bg: "rgba(251, 191, 36, 0.24)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 9 9"/><path d="M12 3v18"/><path d="M12 12h9" stroke-dasharray="2 2"/></svg>`,
          apply: (r) => { r.halvingBrace = true; }
        },
        {
          id: "pulse_scanner",
          rarity: "legendary",
          color: "#38bdf8",
          bg: "rgba(56, 189, 248, 0.24)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
          apply: (r) => { r.pulseScanner = true; }
        },
        {
          id: "mirage_buffer",
          rarity: "mythic",
          color: "#e0f2fe",
          bg: "rgba(186, 230, 253, 0.22)",
          meta: () => "0.5% DROP",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l8 4v6c0 5-3.5 9-8 10-4.5-1-8-5-8-10V6l8-4z" fill="currentColor" fill-opacity="0.18"/><circle cx="12" cy="12" r="4" stroke-dasharray="3 2"/></svg>`,
          apply: (r) => { r.mirageBuffer = true; }
        },
        {
          id: "combo_mint",
          rarity: "mythic",
          color: "#fde68a",
          bg: "rgba(253, 230, 138, 0.22)",
          meta: () => "0.5% DROP",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="12" r="6" fill="currentColor" fill-opacity="0.16"/><circle cx="15" cy="12" r="6" fill="currentColor" fill-opacity="0.16"/></svg>`,
          apply: (r) => { r.comboMint = true; }
        },
        {
          id: "cascade_chip",
          rarity: "legendary",
          color: "#fbbf24",
          bg: "rgba(251, 191, 36, 0.22)",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5" fill="currentColor" fill-opacity="0.22"/><rect x="14" y="3" width="7" height="7" rx="1.5" fill="currentColor" fill-opacity="0.14"/><rect x="3" y="14" width="7" height="7" rx="1.5" fill="currentColor" fill-opacity="0.14"/><rect x="14" y="14" width="7" height="7" rx="1.5" fill="currentColor" fill-opacity="0.08"/></svg>`,
          apply: (r) => { r.cascadeChip = true; }
        }
      ];

      const ACHIEVEMENTS = [
        {
          id: "first_sector",
          color: "#38bdf8",
          bg: "rgba(56, 189, 248, 0.18)",
          titleEn: "First Clear", titleTr: "İlk Adım",
          descEn: "Clear any sector in a Run.", descTr: "Bir koşuda herhangi bir sektörü temizle.",
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`
        },
        {
          id: "flawless_sector",
          color: "#34d399",
          bg: "rgba(52, 211, 153, 0.18)",
          titleEn: "Flawless", titleTr: "Kusursuz",
          descEn: "Clear a sector without taking damage.", descTr: "Hasar almadan bir sektörü temizle.",
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L4 5v6c0 5.2 3.4 9.9 8 11 4.6-1.1 8-5.8 8-11V5l-8-3z"/></svg>`
        },
        {
          id: "no_hint_sector",
          color: "#a78bfa",
          bg: "rgba(167, 139, 250, 0.18)",
          titleEn: "Pure Logic", titleTr: "Saf Mantık",
          descEn: "Clear a sector without using any Hints.", descTr: "Hiç ipucu kullanmadan bir sektörü bitir.",
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 3"/></svg>`
        },
        {
          id: "combo_10",
          color: "#fb923c",
          bg: "rgba(251, 146, 60, 0.18)",
          titleEn: "Hot Streak", titleTr: "Seri Avcısı",
          descEn: "Reach a 10 combo streak.", descTr: "10 kombo serisine ulaş.",
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`
        },
        {
          id: "combo_20",
          color: "#f43f5e",
          bg: "rgba(244, 63, 94, 0.18)",
          titleEn: "Unstoppable", titleTr: "Durdurulamaz",
          descEn: "Reach a 20 combo streak.", descTr: "20 kombo serisine ulaş.",
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c1 4-2 6-2 9a4 4 0 0 0 8 0c0-2-1-4-2-5 0 2-1.2 3-2 3 1-3 0-5.5-2-7z"/><path d="M6 13a6 6 0 1 0 12 0"/></svg>`
        },
        {
          id: "find_mythic",
          color: "#67e8f9",
          bg: "rgba(103, 232, 249, 0.2)",
          titleEn: "Mythic Finder", titleTr: "Mitik Avcısı",
          descEn: "Draft a Mythic rarity relic.", descTr: "MİTİK kademe bir eklenti seç.",
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l8 7-8 13L4 9l8-7z"/></svg>`
        },
        {
          id: "floor_10",
          color: "#22d3ee",
          bg: "rgba(34, 211, 238, 0.18)",
          titleEn: "Deep Diver", titleTr: "Derin Dalıcı",
          descEn: "Clear Sector 10 on any planet.", descTr: "Herhangi bir gezegende Sektör 10'u geç.",
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12l7 7 7-7"/></svg>`
        },
        {
          id: "floor_20",
          color: "#c084fc",
          bg: "rgba(192, 132, 252, 0.18)",
          titleEn: "Core Runner", titleTr: "Çekirdek Yolcusu",
          descEn: "Clear Sector 20 on any planet.", descTr: "Herhangi bir gezegende Sektör 20'yi geç.",
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/></svg>`
        },
        {
          id: "planet_clear",
          color: "#fbbf24",
          bg: "rgba(251, 191, 36, 0.2)",
          titleEn: "Planet Saved", titleTr: "Gezegen Kurtarıcısı",
          descEn: "Clear all 30 sectors of a planet.", descTr: "Bir gezegenin 30 sektörünü tamamla.",
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7"/><path d="M3 12h18"/></svg>`
        },
        {
          id: "all_planets",
          color: "#fde047",
          bg: "rgba(253, 224, 71, 0.22)",
          titleEn: "Expedition Master", titleTr: "Galaksi Ustası",
          descEn: "Complete all 5 planets in the expedition.", descTr: "5 gezegenin tamamını kurtar.",
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4a2 2 0 0 1 0-4h2M18 9h2a2 2 0 0 0 0-4h-2M4 22h16M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>`
        },
        {
          id: "daily_3",
          color: "#f59e0b",
          bg: "rgba(245, 158, 11, 0.18)",
          titleEn: "Daily Veteran", titleTr: "Günlük Operatör",
          descEn: "Win 3 Daily Puzzles.", descTr: "3 Günlük Bulmaca kazan.",
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`
        },
        {
          id: "endless_5",
          color: "#e879f9",
          bg: "rgba(232, 121, 249, 0.2)",
          titleEn: "Endless Explorer", titleTr: "Sonsuz Kaşif",
          descEn: "Reach Floor 5 in Endless Record Mode.", descTr: "Sonsuz Rekor Modu'nda Kat 5'e ulaş.",
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z"/></svg>`
        },
        {
          id: "sweep_4",
          color: "#38bdf8",
          bg: "rgba(56, 189, 248, 0.18)",
          titleEn: "Swift Sweep", titleTr: "Hızlı Süpürge",
          descEn: "Open 4+ safe cells in a single drag Sweep.", descTr: "Tek kaydırmada (Sweep) 4+ güvenli kare aç.",
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`
        },
        {
          id: "sweep_7",
          color: "#0ea5e9",
          bg: "rgba(14, 165, 233, 0.22)",
          titleEn: "Storm Hand", titleTr: "Fırtına Eli",
          descEn: "Open 7+ safe cells in a single drag Sweep.", descTr: "Tek kaydırmada (Sweep) 7+ güvenli kare aç.",
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h13l-3-3M3 16h18l-3 3M3 12h16"/></svg>`
        },
        {
          id: "fast_clear",
          color: "#fde047",
          bg: "rgba(253, 224, 71, 0.18)",
          titleEn: "Speedrunner", titleTr: "Yıldırım",
          descEn: "Beat the Par Time on any Run sector.", descTr: "Bir sektörü hedef (Par) sürenin altında bitir.",
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/></svg>`
        },
        {
          id: "combo_30",
          color: "#fb7185",
          bg: "rgba(251, 113, 133, 0.22)",
          titleEn: "Godlike Streak", titleTr: "Efsanevi Seri",
          descEn: "Reach a 30 combo streak.", descTr: "30 kombo serisine ulaş.",
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8l-6.2 4.5 2.4-7.4L2 9.4h7.6z"/></svg>`
        },
        {
          id: "find_legendary",
          color: "#fbbf24",
          bg: "rgba(251, 191, 36, 0.2)",
          titleEn: "Golden Touch", titleTr: "Altın Dokunuş",
          descEn: "Draft a Legendary rarity relic.", descTr: "Efsanevi kademe bir eklenti seç.",
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 18h20l-2-10-4.5 4L12 5l-3.5 7L4 8l-2 10z"/></svg>`
        },
        {
          id: "codex_15",
          color: "#34d399",
          bg: "rgba(52, 211, 153, 0.18)",
          titleEn: "Collector", titleTr: "Koleksiyoncu",
          descEn: "Discover 15 unique relics in the Codex.", descTr: "Katalogda 15 farklı eklenti keşfet.",
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`
        },
        {
          id: "codex_30",
          color: "#10b981",
          bg: "rgba(16, 185, 129, 0.22)",
          titleEn: "Archivist", titleTr: "Arşivci",
          descEn: "Discover 30 unique relics in the Codex.", descTr: "Katalogda 30 farklı eklenti keşfet.",
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8M10 12h4"/></svg>`
        },
        {
          id: "event_choice",
          color: "#c084fc",
          bg: "rgba(192, 132, 252, 0.18)",
          titleEn: "Field Decision", titleTr: "Saha Kararı",
          descEn: "Complete a Supply Choice event.", descTr: "Bir İkmal Seçimi olayını tamamla.",
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/></svg>`
        },
        {
          id: "daily_7",
          color: "#d97706",
          bg: "rgba(217, 119, 6, 0.2)",
          titleEn: "Weekly Regular", titleTr: "Haftalık Usta",
          descEn: "Win 7 Daily Puzzles.", descTr: "7 Günlük Bulmaca kazan.",
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="16" y1="2" x2="16" y2="6"/><path d="M9 14l2 2 4-4"/></svg>`
        },
        {
          id: "endless_10",
          color: "#a855f7",
          bg: "rgba(168, 85, 247, 0.22)",
          titleEn: "Endless Legend", titleTr: "Sonsuz Efsane",
          descEn: "Reach Floor 10 in Endless Record Mode.", descTr: "Sonsuz Rekor Modu'nda Kat 10'a ulaş.",
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>`
        }
      ];

      /* =========================================================
         EXTENSIBLE PLANETS ARCHITECTURE (Add new planets here)
         ========================================================= */
      function makePlanetPalette(bgTop, bgBot, accent, soft, rain, bubble) {
        const base = { bgTop, bgBot, accent, soft, rain, bubble };
        return {
          surface: base,
          mid: { ...base },
          core: { ...base },
          endless: { ...base }
        };
      }

      const PLANETS = [
        {
          id: "aqua_01",
          code: "AQUA-01",
          nameKey: "planetAquaName",
          themeKey: "planetAquaTheme",
          totalSectors: 30,
          checkpointBaseCost: 1000,
          baseRows: 5,
          maxRows: 6,
          baseCols: 5,
          maxCols: 6,
          locked: false,
          difficulty: {
            tier: "easy",
            labelKey: "diffEasy",
            mineRatioMin: 0.12,
            mineRatioMax: 0.17,
            gridSizeBonus: 0,
            goldMultiplier: 1.0
          },
          bgEffect: "ocean_rain_bubbles",
          telemetry: { term: "SONAR", ok: "SONAR_SYNC: OK", mid: "PRESSURE: RISING", core: "CORE_ARMED: HIGH" },
          accent: "#22d3ee",
          accentSoft: "rgba(34, 211, 238, 0.34)",
          iconBg: "rgba(34, 211, 238, 0.16)",
          icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" fill="currentColor" fill-opacity="0.22"/></svg>`,
          paletteDark: {
            surface: { bgTop: "#081b2d", bgBot: "#040c18", accent: "#22d3ee", soft: "rgba(34, 211, 238, 0.32)", rain: "rgba(125, 211, 252, 0.22)", bubble: "rgba(186, 230, 253, 0.28)" },
            mid:     { bgTop: "#061426", bgBot: "#030812", accent: "#0ea5e9", soft: "rgba(14, 165, 233, 0.34)", rain: "rgba(56, 189, 248, 0.20)", bubble: "rgba(125, 211, 252, 0.26)" },
            core:    { bgTop: "#040c1a", bgBot: "#02050c", accent: "#38bdf8", soft: "rgba(56, 189, 248, 0.38)", rain: "rgba(96, 165, 250, 0.18)", bubble: "rgba(147, 197, 253, 0.30)" },
            endless: { bgTop: "#04161a", bgBot: "#02080a", accent: "#34d399", soft: "rgba(52, 211, 153, 0.36)", rain: "rgba(110, 231, 183, 0.20)", bubble: "rgba(167, 243, 208, 0.28)" }
          },
          paletteLight: {
            surface: { bgTop: "#ECE9E2", bgBot: "#DEE6E8", accent: "#0284C7", soft: "rgba(2, 132, 199, 0.24)", rain: "rgba(2, 132, 199, 0.18)", bubble: "rgba(14, 116, 144, 0.22)" },
            mid:     { bgTop: "#E5EAEB", bgBot: "#D4E0E4", accent: "#0369A1", soft: "rgba(3, 105, 161, 0.26)", rain: "rgba(3, 105, 161, 0.20)", bubble: "rgba(3, 105, 161, 0.24)" },
            core:    { bgTop: "#DDE5E9", bgBot: "#C9D7DF", accent: "#075985", soft: "rgba(7, 89, 133, 0.28)", rain: "rgba(7, 89, 133, 0.22)", bubble: "rgba(12, 74, 110, 0.26)" },
            endless: { bgTop: "#E3ECE8", bgBot: "#CFE0D9", accent: "#059669", soft: "rgba(5, 150, 105, 0.26)", rain: "rgba(5, 150, 105, 0.20)", bubble: "rgba(4, 120, 87, 0.24)" }
          }
        },
        {
          id: "desert_02",
          code: "DESERT-02",
          codeTr: "ÇÖL-02",
          nameKey: "planetDesertName",
          themeKey: "planetDesertTheme",
          totalSectors: 30,
          checkpointBaseCost: 1800,
          baseRows: 6,
          maxRows: 8,
          baseCols: 6,
          maxCols: 7,
          locked: false,
          difficulty: {
            tier: "medium",
            labelKey: "diffMedium",
            mineRatioMin: 0.22,
            mineRatioMax: 0.27,
            gridSizeBonus: 0,
            goldMultiplier: 1.2
          },
          bgEffect: "sandstorm",
          telemetry: { term: "DUNE", ok: "DUNE_SYNC: OK", mid: "SANDSTORM: RISING", core: "CORE_BURIED: HIGH" },
          sparkColors: ["#fde68a", "#fcd34d", "#fef3c7", "#d6a652"],
          accent: "#e8c77d",
          accentSoft: "rgba(232, 199, 125, 0.32)",
          iconBg: "rgba(232, 199, 125, 0.16)",
          icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>`,
          paletteDark: {
            surface: { bgTop: "#0c1b2c", bgBot: "#060f1b", accent: "#7dd3fc", soft: "rgba(125, 211, 252, 0.32)", rain: "rgba(226, 240, 255, 0.34)", bubble: "rgba(186, 230, 253, 0.34)" },
            mid    : { bgTop: "#0a1626", bgBot: "#050c17", accent: "#93c5fd", soft: "rgba(147, 197, 253, 0.34)", rain: "rgba(219, 234, 254, 0.30)", bubble: "rgba(165, 200, 250, 0.32)" },
            core   : { bgTop: "#08111f", bgBot: "#03070f", accent: "#a5b4fc", soft: "rgba(165, 180, 252, 0.36)", rain: "rgba(224, 231, 255, 0.28)", bubble: "rgba(165, 180, 252, 0.34)" },
            endless: { bgTop: "#0b1220", bgBot: "#04070e", accent: "#cbd5e1", soft: "rgba(203, 213, 225, 0.34)", rain: "rgba(241, 245, 249, 0.28)", bubble: "rgba(203, 213, 225, 0.32)" }
          },
          paletteLight: {
            surface: { bgTop: "#E7EEF2", bgBot: "#D5E2EA", accent: "#0369A1", soft: "rgba(3, 105, 161, 0.24)", rain: "rgba(71, 107, 140, 0.28)", bubble: "rgba(71, 107, 140, 0.32)" },
            mid    : { bgTop: "#E0E8EE", bgBot: "#CBDAE4", accent: "#1D4ED8", soft: "rgba(29, 78, 216, 0.22)", rain: "rgba(51, 85, 130, 0.28)", bubble: "rgba(51, 85, 130, 0.32)" },
            core   : { bgTop: "#D9E2EC", bgBot: "#C2D0DE", accent: "#4338CA", soft: "rgba(67, 56, 202, 0.22)", rain: "rgba(55, 65, 140, 0.26)", bubble: "rgba(67, 56, 202, 0.30)" },
            endless: { bgTop: "#E2E8F0", bgBot: "#CBD5E1", accent: "#475569", soft: "rgba(71, 85, 105, 0.22)", rain: "rgba(71, 85, 105, 0.26)", bubble: "rgba(71, 85, 105, 0.30)" }
          }
        },
        {
          id: "bio_03",
          code: "BIO-03",
          codeTr: "BİYO-03",
          nameKey: "planetBioName",
          themeKey: "planetBioTheme",
          totalSectors: 30,
          checkpointBaseCost: 3000,
          baseRows: 8,
          maxRows: 10,
          baseCols: 7,
          maxCols: 8,
          locked: false,
          difficulty: {
            tier: "hard",
            labelKey: "diffHard",
            mineRatioMin: 0.32,
            mineRatioMax: 0.37,
            gridSizeBonus: 0,
            goldMultiplier: 1.4
          },
          bgEffect: "spores",
          telemetry: { term: "BIO", ok: "BIO_LINK: STABLE", mid: "TOXIN: SPREADING", core: "SPORE_CORE: HIGH" },
          sparkColors: ["#34d399", "#10b981", "#a3e635", "#6ee7b7"],
          accent: "#34d399",
          accentSoft: "rgba(52, 211, 153, 0.32)",
          iconBg: "rgba(52, 211, 153, 0.16)",
          icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20 4c-8 0-14 3-14 10a6 6 0 0 0 6 6c7 0 10-6 8-16z"/><path d="M4 21c3-5 7-8 13-12"/></svg>`,
          paletteDark: {
            surface: { bgTop: "#1a0d0a", bgBot: "#0a0504", accent: "#fb923c", soft: "rgba(251, 146, 60, 0.34)", rain: "rgba(251, 146, 60, 0.55)", bubble: "rgba(248, 113, 113, 0.40)" },
            mid    : { bgTop: "#1d0b08", bgBot: "#090303", accent: "#f97316", soft: "rgba(249, 115, 22, 0.36)", rain: "rgba(249, 115, 22, 0.55)", bubble: "rgba(239, 68, 68, 0.40)" },
            core   : { bgTop: "#200806", bgBot: "#080202", accent: "#ef4444", soft: "rgba(239, 68, 68, 0.38)", rain: "rgba(248, 113, 113, 0.52)", bubble: "rgba(251, 146, 60, 0.42)" },
            endless: { bgTop: "#1a0710", bgBot: "#070205", accent: "#f43f5e", soft: "rgba(244, 63, 94, 0.38)", rain: "rgba(251, 113, 133, 0.50)", bubble: "rgba(251, 146, 60, 0.40)" }
          },
          paletteLight: {
            surface: { bgTop: "#F0E5DB", bgBot: "#E6D2C3", accent: "#C2410C", soft: "rgba(194, 65, 12, 0.24)", rain: "rgba(194, 65, 12, 0.34)", bubble: "rgba(185, 28, 28, 0.28)" },
            mid    : { bgTop: "#ECDDD1", bgBot: "#E0C8B6", accent: "#9A3412", soft: "rgba(154, 52, 18, 0.24)", rain: "rgba(154, 52, 18, 0.34)", bubble: "rgba(185, 28, 28, 0.28)" },
            core   : { bgTop: "#E8D5C8", bgBot: "#DABBA8", accent: "#B91C1C", soft: "rgba(185, 28, 28, 0.24)", rain: "rgba(185, 28, 28, 0.32)", bubble: "rgba(194, 65, 12, 0.30)" },
            endless: { bgTop: "#EBD6D8", bgBot: "#DDBFC4", accent: "#BE123C", soft: "rgba(190, 18, 60, 0.22)", rain: "rgba(190, 18, 60, 0.30)", bubble: "rgba(194, 65, 12, 0.28)" }
          }
        },
        {
          id: "volkan_04",
          code: "VOLKAN-04",
          nameKey: "planetVolkanName",
          themeKey: "planetVolkanTheme",
          totalSectors: 30,
          checkpointBaseCost: 4500,
          baseRows: 10,
          maxRows: 12,
          baseCols: 8,
          maxCols: 8,
          locked: false,
          difficulty: {
            tier: "extreme",
            labelKey: "diffExtreme",
            mineRatioMin: 0.42,
            mineRatioMax: 0.47,
            gridSizeBonus: 0,
            goldMultiplier: 1.6
          },
          bgEffect: "embers",
          telemetry: { term: "MAGMA", ok: "MAGMA_SYNC: OK", mid: "HEAT: RISING", core: "CORE_MOLTEN: HIGH" },
          sparkColors: ["#fb923c", "#f97316", "#fbbf24", "#ef4444"],
          accent: "#fb6542",
          accentSoft: "rgba(251, 101, 66, 0.34)",
          iconBg: "rgba(251, 101, 66, 0.18)",
          icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c.6 4-2 6-2 9a4 4 0 0 0 8 0c0-2-1-4-2-5 0 2-1.2 3-2 3 1-3 0-5.5-2-7zM6 13a6 6 0 1 0 12 0c0-3-2-5.5-3-7 .5 2.5-.5 4-1.5 4.5C13 7 11 4.5 10.5 2 8 5.5 6 8.5 6 13z"/></svg>`,
          paletteDark: makePlanetPalette("#1a0d0a", "#080202", "#fb6542", "rgba(251, 101, 66, 0.36)", "rgba(251, 146, 60, 0.42)", "rgba(248, 113, 113, 0.34)"),
          paletteLight: makePlanetPalette("#f0e2d9", "#e4c9bd", "#c2410c", "rgba(194, 65, 12, 0.24)", "rgba(194, 65, 12, 0.30)", "rgba(185, 28, 28, 0.26)")
        },
        {
          id: "cyber_05",
          code: "CYBER-05",
          codeTr: "SİBER-05",
          nameKey: "planetCyberName",
          themeKey: "planetCyberTheme",
          totalSectors: 30,
          checkpointBaseCost: 6500,
          baseRows: 13,
          maxRows: 15,
          baseCols: 9,
          maxCols: 9,
          locked: false,
          difficulty: {
            tier: "extreme",
            labelKey: "diffExtreme",
            mineRatioMin: 0.515,
            mineRatioMax: 0.52,
            gridSizeBonus: 0,
            goldMultiplier: 2.0
          },
          bgEffect: "cyber_scan",
          telemetry: { term: "CYBER", ok: "GRID_LINK: ONLINE", mid: "FIREWALL: BREACHED", core: "CORE_SIGNAL: MAX" },
          sparkColors: ["#c084fc", "#a855f7", "#e879f9", "#818cf8"],
          accent: "#c084fc",
          accentSoft: "rgba(192, 132, 252, 0.34)",
          iconBg: "rgba(192, 132, 252, 0.18)",
          icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 8h3v3H8zm5 5h3v3h-3zM11 9h2m1 2v2m-5-2v2m5 3h2"/></svg>`,
          paletteDark: {
            surface: { bgTop: "#1c1507", bgBot: "#0c0803", accent: "#fbbf24", soft: "rgba(251, 191, 36, 0.34)", rain: "rgba(251, 191, 36, 0.26)", bubble: "rgba(253, 230, 138, 0.30)" },
            mid    : { bgTop: "#1b1006", bgBot: "#0b0702", accent: "#f59e0b", soft: "rgba(245, 158, 11, 0.36)", rain: "rgba(245, 158, 11, 0.26)", bubble: "rgba(252, 211, 77, 0.30)" },
            core   : { bgTop: "#180c05", bgBot: "#080402", accent: "#ea580c", soft: "rgba(234, 88, 12, 0.38)", rain: "rgba(251, 146, 60, 0.26)", bubble: "rgba(253, 186, 116, 0.30)" },
            endless: { bgTop: "#1a1008", bgBot: "#0a0604", accent: "#fdba74", soft: "rgba(253, 186, 116, 0.36)", rain: "rgba(253, 186, 116, 0.24)", bubble: "rgba(254, 215, 170, 0.28)" }
          },
          paletteLight: {
            surface: { bgTop: "#F1E8D4", bgBot: "#E7D8B5", accent: "#B45309", soft: "rgba(180, 83, 9, 0.24)", rain: "rgba(146, 64, 14, 0.30)", bubble: "rgba(180, 83, 9, 0.32)" },
            mid    : { bgTop: "#EEDFC4", bgBot: "#E2CDA2", accent: "#92400E", soft: "rgba(146, 64, 14, 0.24)", rain: "rgba(146, 64, 14, 0.30)", bubble: "rgba(146, 64, 14, 0.32)" },
            core   : { bgTop: "#EAD6B8", bgBot: "#DBBF96", accent: "#9A3412", soft: "rgba(154, 52, 18, 0.24)", rain: "rgba(154, 52, 18, 0.30)", bubble: "rgba(154, 52, 18, 0.32)" },
            endless: { bgTop: "#EDDCC6", bgBot: "#DFC6A4", accent: "#7C2D12", soft: "rgba(124, 45, 18, 0.22)", rain: "rgba(124, 45, 18, 0.28)", bubble: "rgba(124, 45, 18, 0.30)" }
          }
        }
      ];

      const planetsById = Object.fromEntries(PLANETS.map(planet => [planet.id, planet]));
      const planetPalettes = {
        desert_02: {
          dark: makePlanetPalette("#211a0d", "#0c0904", "#e8c77d", "rgba(232, 199, 125, 0.32)", "rgba(253, 230, 138, 0.24)", "rgba(254, 243, 199, 0.26)"),
          light: makePlanetPalette("#f5edda", "#e8d9b8", "#a16207", "rgba(161, 98, 7, 0.24)", "rgba(180, 130, 48, 0.24)", "rgba(202, 138, 4, 0.24)")
        },
        bio_03: {
          dark: makePlanetPalette("#071b15", "#030b08", "#34d399", "rgba(52, 211, 153, 0.32)", "rgba(110, 231, 183, 0.22)", "rgba(163, 230, 53, 0.24)"),
          light: makePlanetPalette("#e2f2e7", "#cde5d3", "#047857", "rgba(4, 120, 87, 0.24)", "rgba(5, 150, 105, 0.22)", "rgba(77, 124, 15, 0.24)")
        },
        cyber_05: {
          dark: makePlanetPalette("#180b25", "#08040e", "#c084fc", "rgba(192, 132, 252, 0.34)", "rgba(216, 180, 254, 0.24)", "rgba(232, 121, 249, 0.26)"),
          light: makePlanetPalette("#f0e5f7", "#dfcdea", "#7e22ce", "rgba(126, 34, 206, 0.24)", "rgba(147, 51, 234, 0.22)", "rgba(192, 38, 211, 0.24)")
        }
      };
      Object.entries(planetPalettes).forEach(([id, palettes]) => {
        planetsById[id].paletteDark = palettes.dark;
        planetsById[id].paletteLight = palettes.light;
      });

      function getActivePlanet() {
        const pid = (typeof game !== "undefined" && game.run && game.run.planetId) ? game.run.planetId : "aqua_01";
        return PLANETS.find(p => p.id === pid && !p.locked) || PLANETS[0];
      }

      function getPlanetCode(planet) {
        return getLang() === "tr" && planet.codeTr ? planet.codeTr : planet.code;
      }

      const devPlanetPreviewEnabled = location.hostname.startsWith("10.");
      let devPlanetPreviewId = null;

      function getVisualPlanet() {
        if (devPlanetPreviewEnabled && devPlanetPreviewId) {
          const previewPlanet = PLANETS.find(planet => planet.id === devPlanetPreviewId);
          if (previewPlanet) return previewPlanet;
        }
        return getActivePlanet();
      }

      function renderDevPlanetPreviewBars() {
        const selectedPlanetId = devPlanetPreviewId || game.run.planetId;
        document.querySelectorAll(".dev-planet-preview").forEach(bar => {
          bar.hidden = !devPlanetPreviewEnabled;
          bar.replaceChildren();
          if (!devPlanetPreviewEnabled) return;

          const title = document.createElement("span");
          title.className = "dev-planet-preview-title";
          title.textContent = t("devPlanetPreview");
          const buttons = document.createElement("div");
          buttons.className = "dev-planet-preview-buttons";
          PLANETS.forEach(planet => {
            const code = getPlanetCode(planet);
            const button = document.createElement("button");
            button.type = "button";
            button.className = "dev-planet-preview-btn";
            button.textContent = code;
            button.title = code;
            button.setAttribute("aria-label", `${t("devPlanetPreview")}: ${code}`);
            button.setAttribute("aria-pressed", String(selectedPlanetId === planet.id));
            button.classList.toggle("active", selectedPlanetId === planet.id);
            button.addEventListener("click", () => setDevPlanetPreview(planet.id));
            buttons.appendChild(button);
          });
          bar.append(title, buttons);

          if (window.location && window.location.hostname && window.location.hostname.startsWith("10.")) {
            const elevRow = document.createElement("div");
            elevRow.className = "dev-elev-row";
            const testBtn = document.createElement("button");
            testBtn.type = "button";
            testBtn.className = "dev-planet-preview-btn";
            testBtn.textContent = getLang() === "tr" ? "Asansör Efekti Test Et" : "Test Elevator FX";
            testBtn.addEventListener("click", () => {
              if (typeof testElevatorTransition === "function") testElevatorTransition();
            });

            const makeCtl = (label, min, max, step, val, fmt, onChange) => {
              const wrap = document.createElement("label");
              wrap.className = "dev-elev-ctl";
              const txt = document.createElement("span");
              txt.textContent = `${label}: ${fmt(val)}`;
              const inp = document.createElement("input");
              inp.type = "range";
              inp.min = String(min);
              inp.max = String(max);
              inp.step = String(step);
              inp.value = String(val);
              inp.addEventListener("input", () => {
                const v = Number(inp.value);
                txt.textContent = `${label}: ${fmt(v)}`;
                onChange(v);
              });
              wrap.append(txt, inp);
              return wrap;
            };

            const curMs = (typeof devElevatorConfig !== "undefined" && devElevatorConfig.slideMs) || 550;
            const curScale = (typeof devElevatorConfig !== "undefined" && devElevatorConfig.scale) || 0.46;
            elevRow.append(
              testBtn,
              makeCtl("ms", 250, 900, 25, curMs, v => `${v}ms`, v => { if (typeof devElevatorConfig !== "undefined") devElevatorConfig.slideMs = v; }),
              makeCtl("scale", 0.38, 0.65, 0.02, curScale, v => v.toFixed(2), v => { if (typeof devElevatorConfig !== "undefined") devElevatorConfig.scale = v; })
            );
            bar.append(elevRow);
          }
        });
      }

      function setDevPlanetPreview(planetId) {
        if (!devPlanetPreviewEnabled || !PLANETS.some(planet => planet.id === planetId)) return;
        devPlanetPreviewId = planetId === game.run.planetId ? null : planetId;
        renderDevPlanetPreviewBars();
        updateZoneAccent(game.run.floor || 1);
        BgSwirl.sync();
      }

      // PLANETS array order is the expedition route.
      function getPlanetIndex(planetId) {
        const i = PLANETS.findIndex(p => p.id === planetId);
        return i < 0 ? 0 : i;
      }

      function getNextPlanet(planetId) {
        const next = PLANETS[getPlanetIndex(planetId) + 1];
        return next && !next.locked ? next : null;
      }

      // Progressive depth tier inside the active planet (Sectors 1-10 Surface, 11-20 Mid-Depth, 21-30 Core, 31+ Endless)
      function getRegionForFloor(floor) {
        const f = Math.max(1, floor || 1);
        const total = getActivePlanet().totalSectors || 30;
        if (f > total) return "endless";
        if (f > 20) return "core";
        if (f > 10) return "mid";
        return "surface";
      }

      function getRegionLabel(region) {
        if (region === "mid") return t("regionMid");
        if (region === "core") return t("regionCore");
        if (region === "endless") return t("regionEndless");
        return t("regionSurface");
      }

      function getFloorConfig(floor, planet = getActivePlanet()) {
        const diff = (planet && planet.difficulty) || {
          mineRatioMin: 0.15,
          mineRatioMax: 0.22,
          gridSizeBonus: 0,
          goldMultiplier: 1.0
        };
        const total = (planet && planet.totalSectors) || 30;
        const f = Math.max(1, floor || 1);

        const baseRows = Number.isInteger(planet && planet.baseRows) ? planet.baseRows : 5;
        const maxRows = Math.max(baseRows, Number.isInteger(planet && planet.maxRows) ? planet.maxRows : baseRows);
        const baseCols = Number.isInteger(planet && planet.baseCols) ? planet.baseCols : 5;
        const maxCols = Math.min(9, Math.max(baseCols, Number.isInteger(planet && planet.maxCols) ? planet.maxCols : baseCols));
        const progress = Math.min(1, (f - 1) / Math.max(1, total - 1));
        const rows = Math.max(1, Math.min(maxRows, baseRows + Math.floor(progress * (maxRows - baseRows + 0.999))));
        const cols = Math.max(1, Math.min(9, Math.min(maxCols, baseCols + Math.floor(progress * (maxCols - baseCols + 0.999)))));

        const endlessBoost = f > total ? Math.min(0.05, (f - total) * 0.006) : 0;
        const targetRatio = diff.mineRatioMin + (diff.mineRatioMax - diff.mineRatioMin) * progress + endlessBoost;
        const mineRatioMin = Math.max(0.12, targetRatio - 0.02);
        const mineRatioMax = Math.min(0.52, targetRatio + 0.02);

        return {
          rows,
          cols,
          densityBias: progress,
          assistRatio: Math.max(0.10, 0.30 - getPlanetIndex(planet && planet.id) * 0.05),
          mineRatioMin,
          mineRatioMax,
          goldMultiplier: diff.goldMultiplier || 1.0
        };
      }

