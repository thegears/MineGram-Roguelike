"use strict";

/* =========================================================
   1v1 ONLINE VS MODE (Ably Primary Axxxx + Firebase Fallback Fxxxx)
   ========================================================= */
const VS_ABLY_KEY = "W-swSA.y1H4Rg:PKlY-1Wf8u7S8Fc1rFENvnbkdmW7D-rtv4m7aANrg9g";
const VS_FIREBASE_URL = "https://mim-roguelike-default-rtdb.europe-west1.firebasedatabase.app";
const VS_NICK_KEY = "minegram_vs_nick_v1";

const vsState = {
  active: false,
  role: null, // "host" | "guest"
  provider: null, // "ably" | "firebase"
  roomCode: null,
  playerId: "p_" + Math.random().toString(36).slice(2, 10),
  nick: "",
  oppNick: "",
  size: "6x6",
  maxLives: 3,
  rows: 6,
  cols: 6,
  seed: 0,
  transport: null,
  helloTimer: null,
  progressFlushTimer: null,
  lastProgressSentTs: 0,
  finished: false,
  selfPct: 0,
  selfLives: 3,
  selfMs: 0,
  oppPct: 0,
  oppLives: 3,
  oppMs: 0,
  oppStatus: "playing", // "playing" | "won" | "lost"
  oppLeft: false,
  selfRematchReady: false,
  oppRematchReady: false,
  lastBlueShare: 50,
  matchStartTs: 0,
  seenEvents: new Set()
};

function vsEl(id) {
  return document.getElementById(id);
}

function getSavedVsNick() {
  try {
    const raw = localStorage.getItem(VS_NICK_KEY);
    if (raw && raw.trim()) return raw.trim().slice(0, 14);
  } catch {}
  return "";
}

function saveVsNick(name) {
  const clean = String(name || "").trim().slice(0, 14);
  vsState.nick = clean;
  try {
    if (clean) localStorage.setItem(VS_NICK_KEY, clean);
  } catch {}
  return clean;
}

function genRoomDigits() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function parseVsSize(sizeStr) {
  const parts = String(sizeStr || "6x6").split("x").map(Number);
  const cols = Math.max(5, Math.min(9, parts[0] || 6));
  const rows = Math.max(5, Math.min(15, parts[1] || 6));
  return { rows, cols, key: `${cols}x${rows}` };
}

function setVsStatus(text, isError = false) {
  const s = vsEl("vsStatusText");
  if (!s) return;
  s.textContent = text || "";
  s.classList.toggle("is-error", Boolean(isError));
}

function updateVsProviderBadge() {
  const badge = vsEl("vsProviderBadge");
  if (!badge) return;
  if (!vsState.provider) {
    badge.textContent = "AUTO";
    return;
  }
  badge.textContent = vsState.provider === "ably" ? "ABLY" : "FIREBASE";
}

function showVsLobbyWaiting(show) {
  const setup = vsEl("vsSetupSection");
  const waiting = vsEl("vsWaitingSection");
  if (setup) setup.hidden = Boolean(show);
  if (waiting) waiting.hidden = !show;
  const codeEl = vsEl("vsRoomCodeDisplay");
  if (codeEl && vsState.roomCode) codeEl.textContent = vsState.roomCode;
  updateVsProviderBadge();
}

function showVsRaceBar(show) {
  const bar = vsEl("vsRaceBar");
  if (!bar) return;
  bar.hidden = !show;
  const hideInVs = [
    "planetProgressWrap",
    "passiveBar",
    "planetModBar",
    "btnCheckpoint",
    "btnHint",
    "floorPill",
    "shieldPill",
    "hudComboPill",
    "btnPauseCheckpoint",
    "btnPauseRestart",
    "btnPauseInventory"
  ];
  hideInVs.forEach((id) => {
    const node = document.getElementById(id);
    if (node) node.style.display = show ? "none" : "";
  });
  const consoleHud = document.querySelector(".console-hud");
  if (consoleHud) consoleHud.style.display = show ? "none" : "";
}

function hideVsRaceBar() {
  showVsRaceBar(false);
}

function calcLocalVsPct() {
  if (!game || !game.puzzle) return 0;
  let correctFlags = 0;
  const rows = game.rows || 0;
  const cols = game.cols || 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (game.cells[r][c] === "flagged" && game.puzzle.grid[r][c]) correctFlags++;
    }
  }
  const totalCells = Math.max(1, rows * cols);
  const rawPct = Math.round(((game.revealedSafe + correctFlags) / totalCells) * 100);
  if (game.status === "playing") return Math.max(0, Math.min(99, rawPct));
  return Math.max(0, Math.min(100, rawPct));
}

function renderVsRaceBar() {
  const bar = vsEl("vsRaceBar");
  if (!bar || bar.hidden) return;
  const selfName = vsState.nick || t("vsYou");
  const oppName = vsState.oppNick || t("vsOpp");
  const selfNameEl = vsEl("vsSelfName");
  const oppNameEl = vsEl("vsOppName");
  const selfPctEl = vsEl("vsSelfPct");
  const oppPctEl = vsEl("vsOppPct");
  const selfFill = vsEl("vsSelfFill");
  const clash = vsEl("vsClashMarker");
  const track = vsEl("vsTugTrack");
  const leadBadge = vsEl("vsLeadBadge");

  let blueShare;
  if (vsState.finished) {
    blueShare = vsState.selfPct >= vsState.oppPct ? 100 : 0;
  } else {
    blueShare = Math.max(8, Math.min(92, Math.round(50 + (vsState.selfPct - vsState.oppPct) * 0.5)));
  }
  const redShare = 100 - blueShare;

  if (selfNameEl) selfNameEl.textContent = `${selfName} (${vsState.selfLives}♥) · ${vsState.selfPct}%`;
  if (oppNameEl) oppNameEl.textContent = `${vsState.oppPct}% · ${oppName} (${vsState.oppLives}♥)`;
  if (selfPctEl) selfPctEl.textContent = `${blueShare}%`;
  if (oppPctEl) oppPctEl.textContent = `${redShare}%`;
  if (selfFill) selfFill.style.width = `${blueShare}%`;
  if (clash) clash.style.left = `${blueShare}%`;
  if (track && blueShare !== vsState.lastBlueShare) {
    vsState.lastBlueShare = blueShare;
    track.classList.remove("is-pushing");
    void track.offsetWidth;
    track.classList.add("is-pushing");
  }
  if (leadBadge) {
    leadBadge.classList.remove("is-lead", "is-behind");
    if (vsState.selfPct > vsState.oppPct) {
      leadBadge.textContent = t("vsLeading");
      leadBadge.classList.add("is-lead");
    } else if (vsState.selfPct < vsState.oppPct) {
      leadBadge.textContent = t("vsBehind");
      leadBadge.classList.add("is-behind");
    } else {
      leadBadge.textContent = t("vsTied");
    }
  }
}

/* ---------------- Ably Realtime WebSocket Transport ---------------- */
function createAblyTransport(roomCode, onEvent) {
  let ws = null;
  let closed = false;
  let msgSerial = 0;
  let hbTimer = null;
  let reconnectTimer = null;
  const channel = `vs:${roomCode}`;

  const stopTimers = () => {
    if (hbTimer) { clearInterval(hbTimer); hbTimer = null; }
    if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null; }
  };

  const connect = () => new Promise((resolve, reject) => {
    let settled = false;
    msgSerial = 0;
    const fail = (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      stopTimers();
      try { if (ws) ws.close(); } catch {}
      reject(err || new Error("Ably connection failed"));
    };
    const timer = setTimeout(() => fail(new Error("Ably timeout")), 5000);

    try {
      const url = `wss://realtime.ably.io/?key=${encodeURIComponent(VS_ABLY_KEY)}&clientId=${encodeURIComponent(vsState.playerId)}&format=json&v=2&heartbeats=true`;
      ws = new WebSocket(url);
    } catch (err) {
      fail(err);
      return;
    }

    ws.onmessage = (evt) => {
      let msg;
      try { msg = JSON.parse(evt.data); } catch { return; }
      if (!msg) return;
      if (msg.action === 0) {
        try { ws.send(JSON.stringify({ action: 0 })); } catch {}
        return;
      }
      if (msg.action === 4) {
        // CONNECTED -> attach channel with rewind so brief reconnects replay recent finish/rematch events
        try { ws.send(JSON.stringify({ action: 10, channel, params: { rewind: "5" } })); } catch (err) { fail(err); }
        return;
      }
      if (msg.action === 11) {
        // ATTACHED
        if (hbTimer) clearInterval(hbTimer);
        hbTimer = setInterval(() => {
          if (ws && ws.readyState === 1) {
            try { ws.send(JSON.stringify({ action: 0 })); } catch {}
          }
        }, 10000);
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve();
        }
        return;
      }
      if (msg.action === 9 || msg.action === 6) {
        fail(new Error("Ably error"));
        return;
      }
      if (msg.action === 15 && Array.isArray(msg.messages)) {
        for (const m of msg.messages) {
          let payload = m.data;
          if (typeof payload === "string") {
            try { payload = JSON.parse(payload); } catch { continue; }
          }
          if (!payload || payload.sender === vsState.playerId) continue;
          onEvent(m.name, payload);
        }
      }
    };

    ws.onerror = () => fail(new Error("Ably socket error"));
    ws.onclose = () => {
      if (hbTimer) { clearInterval(hbTimer); hbTimer = null; }
      if (!settled) { fail(new Error("Ably closed")); return; }
      if (!closed && vsState.active && !vsState.finished) {
        setVsStatus(t("vsDisconnected"), true);
        reconnectTimer = setTimeout(() => {
          if (!closed && vsState.active && !vsState.finished) {
            connect().catch(() => {});
          }
        }, 1000);
      }
    };
  });

  const send = (type, payload) => {
    if (!ws || ws.readyState !== 1) return;
    const data = Object.assign({}, payload, { sender: vsState.playerId });
    try {
      ws.send(JSON.stringify({
        action: 15,
        msgSerial: msgSerial++,
        channel,
        messages: [{ name: type, data: JSON.stringify(data) }]
      }));
    } catch {}
  };

  const close = () => {
    closed = true;
    stopTimers();
    try { if (ws) ws.close(); } catch {}
    ws = null;
  };

  return { provider: "ably", connect, send, close };
}

/* ---------------- Firebase Realtime DB REST + SSE Transport ---------------- */
function createFirebaseTransport(roomCode, onEvent) {
  let es = null;
  let closed = false;
  const base = `${VS_FIREBASE_URL}/vs_rooms/${encodeURIComponent(roomCode)}`;

  const handleSnapshot = (data) => {
    if (!data || typeof data !== "object") return;
    if (data.events && typeof data.events === "object") {
      Object.entries(data.events).forEach(([evId, ev]) => {
        if (!ev || ev.sender === vsState.playerId || vsState.seenEvents.has(evId)) return;
        vsState.seenEvents.add(evId);
        onEvent(ev.type, ev);
      });
    }
    if (data.players && typeof data.players === "object") {
      Object.entries(data.players).forEach(([pid, pdata]) => {
        if (pid === vsState.playerId || !pdata) return;
        onEvent("progress", Object.assign({ sender: pid }, pdata));
      });
    }
  };

  const connect = (isCreate = false) => new Promise((resolve, reject) => {
    let settled = false;
    const fail = (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { if (es) es.close(); } catch {}
      reject(err || new Error("Firebase connection failed"));
    };
    const timer = setTimeout(() => fail(new Error("Firebase timeout")), 6000);

    const startStream = () => {
      try {
        es = new EventSource(`${base}.json`);
      } catch (err) {
        fail(err);
        return;
      }
      es.addEventListener("put", (e) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve();
        }
        let msg;
        try { msg = JSON.parse(e.data); } catch { return; }
        if (!msg) return;
        if (msg.path === "/") {
          handleSnapshot(msg.data);
        } else if (msg.path && msg.path.startsWith("/events/") && msg.data) {
          const evId = msg.path.slice(8);
          if (msg.data.sender !== vsState.playerId && !vsState.seenEvents.has(evId)) {
            vsState.seenEvents.add(evId);
            onEvent(msg.data.type, msg.data);
          }
        } else if (msg.path && msg.path.startsWith("/players/") && msg.data) {
          const pid = msg.path.slice(9).split("/")[0];
          if (pid && pid !== vsState.playerId) {
            onEvent("progress", Object.assign({ sender: pid }, msg.data));
          }
        }
      });
      es.addEventListener("patch", (e) => {
        let msg;
        try { msg = JSON.parse(e.data); } catch { return; }
        if (!msg || !msg.data) return;
        if (msg.path && msg.path.startsWith("/players/")) {
          const pid = msg.path.slice(9).split("/")[0];
          if (pid && pid !== vsState.playerId) {
            onEvent("progress", Object.assign({ sender: pid }, msg.data));
          }
        } else {
          handleSnapshot(msg.data);
        }
      });
      es.onerror = () => {
        if (!settled) fail(new Error("Firebase SSE error"));
      };
    };

    if (isCreate) {
      fetch(`${base}.json`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ host: vsState.playerId, size: vsState.size, state: "waiting", ts: Date.now() })
      }).then((r) => {
        if (!r.ok) throw new Error("Firebase write failed");
        startStream();
      }).catch(fail);
    } else {
      fetch(`${base}/host.json`).then((r) => r.json()).then((host) => {
        if (!host) throw new Error("Room not found");
        startStream();
      }).catch(fail);
    }
  });

  const send = (type, payload) => {
    if (closed) return;
    const data = Object.assign({}, payload, { sender: vsState.playerId });
    if (type === "progress") {
      fetch(`${base}/players/${encodeURIComponent(vsState.playerId)}.json`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      }).catch(() => {});
    } else {
      const evId = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      vsState.seenEvents.add(evId);
      fetch(`${base}/events/${evId}.json`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.assign({ type }, data))
      }).catch(() => {});
    }
  };

  const close = () => {
    closed = true;
    try { if (es) es.close(); } catch {}
    es = null;
  };

  return { provider: "firebase", connect, send, close };
}

/* ---------------- Match Event Handling ---------------- */
function handleVsEvent(type, payload) {
  if (!payload || payload.sender === vsState.playerId) return;

  if (type === "hello" && vsState.role === "host" && !vsState.active) {
    vsState.oppNick = String(payload.nick || "").trim().slice(0, 14);
    const dim = parseVsSize(vsState.size);
    const seed = Math.floor(Math.random() * 2147483647);
    vsState.transport.send("start", {
      seed,
      rows: dim.rows,
      cols: dim.cols,
      lives: vsState.maxLives,
      hostName: vsState.nick || "",
      guestName: vsState.oppNick || ""
    });
    startVsMatch(seed, dim.rows, dim.cols, vsState.oppNick, vsState.maxLives);
    return;
  }

  if (type === "start" && vsState.role === "guest") {
    if (vsState.helloTimer) { clearInterval(vsState.helloTimer); vsState.helloTimer = null; }
    const opp = String(payload.hostName || "").trim().slice(0, 14);
    startVsMatch(Number(payload.seed) || 1, Number(payload.rows) || 6, Number(payload.cols) || 6, opp, Number(payload.lives) || 3);
    return;
  }

  if (type === "rematch" || type === "rematch_ready") {
    if (vsState.oppLeft || !vsState.transport) return;
    vsState.oppRematchReady = true;
    updateVsRematchButton();
    if (vsState.selfRematchReady && vsState.oppRematchReady) {
      if (vsState.role === "host") {
        const dim = parseVsSize(vsState.size);
        const seed = Math.floor(Math.random() * 2147483647);
        vsState.transport.send("start", {
          seed,
          rows: dim.rows,
          cols: dim.cols,
          lives: vsState.maxLives,
          hostName: vsState.nick || "",
          guestName: vsState.oppNick || ""
        });
        startVsMatch(seed, dim.rows, dim.cols, vsState.oppNick, vsState.maxLives);
      }
    } else {
      showToast(t("vsRematchAccept"));
    }
    return;
  }

  if (type === "finish" && vsState.active) {
    if (typeof payload.pct === "number") vsState.oppPct = Math.max(0, Math.min(100, Math.round(payload.pct)));
    if (typeof payload.lives === "number") vsState.oppLives = Math.max(0, Math.floor(payload.lives));
    if (typeof payload.ms === "number") vsState.oppMs = Math.max(0, Math.floor(payload.ms));
    const oppWon = Boolean(payload.won);
    vsState.oppStatus = oppWon ? "won" : "lost";
    renderVsRaceBar();
    if (!vsState.finished) {
      showVsResult(!oppWon, oppWon ? "oppWon" : "oppOut");
    }
    return;
  }

  if (type === "progress" && vsState.active) {
    if (typeof payload.pct === "number") vsState.oppPct = Math.max(0, Math.min(100, Math.round(payload.pct)));
    if (typeof payload.lives === "number") vsState.oppLives = Math.max(0, Math.floor(payload.lives));
    if (typeof payload.ms === "number") vsState.oppMs = Math.max(0, Math.floor(payload.ms));
    if (payload.status === "won" || payload.pct >= 100) {
      vsState.oppStatus = "won";
      if (!vsState.finished) showVsResult(false, "oppWon");
    } else if (payload.status === "lost" || payload.lives === 0) {
      vsState.oppStatus = "lost";
      if (!vsState.finished) showVsResult(true, "oppOut");
    }
    renderVsRaceBar();
    return;
  }

  if (type === "leave") {
    vsState.oppLeft = true;
    vsState.selfRematchReady = false;
    vsState.oppRematchReady = false;
    if (!vsState.finished && vsState.active) {
      showVsResult(true, "oppLeft");
    } else if (vsState.finished) {
      const subEl = vsEl("vsResultReason");
      if (subEl) subEl.textContent = t("vsReasonOppLeft");
      updateVsRematchButton();
    } else {
      setVsStatus(t("vsOppLeft"), true);
    }
  }
}

function startVsMatch(seed, rows, cols, oppName, maxLives = 3) {
  const lives = Math.max(1, Math.min(5, Math.floor(Number(maxLives) || 3)));
  vsState.active = true;
  vsState.finished = false;
  vsState.seed = seed;
  vsState.rows = rows;
  vsState.cols = cols;
  vsState.maxLives = lives;
  vsState.oppNick = String(oppName || "").trim().slice(0, 14);
  vsState.selfPct = 0;
  vsState.selfLives = lives;
  vsState.selfMs = 0;
  vsState.oppPct = 0;
  vsState.oppLives = lives;
  vsState.oppMs = 0;
  vsState.oppStatus = "playing";
  vsState.oppLeft = false;
  vsState.selfRematchReady = false;
  vsState.oppRematchReady = false;
  vsState.lastBlueShare = 50;
  if (vsState.progressFlushTimer) { clearTimeout(vsState.progressFlushTimer); vsState.progressFlushTimer = null; }
  vsState.matchStartTs = Date.now();

  const overlay = vsEl("vsOverlay");
  const resOverlay = vsEl("vsResultOverlay");
  if (overlay) overlay.classList.remove("visible");
  if (resOverlay) resOverlay.classList.remove("visible");

  game.kind = "vs";
  resetRoguelikeRun();
  const puzzle = generateSolvablePuzzle(rows, cols, mulberry32(seed), 0.55);
  initGameSession(puzzle, "1v1 VS", `${cols}×${rows}`, true);
  game.maxLives = lives;
  game.lives = lives;
  game.hintsLeft = 0;
  renderHearts();
  updateHUD();
  showVsRaceBar(true);
  renderVsRaceBar();
  onVsLocalUpdate(true);
}

function onVsLocalUpdate(force = false) {
  if (!vsState.active || game.kind !== "vs" || vsState.finished) return;
  const now = Date.now();
  vsState.selfPct = calcLocalVsPct();
  vsState.selfLives = Math.max(0, game.lives);
  vsState.selfMs = Math.max(0, now - vsState.matchStartTs);
  renderVsRaceBar();

  if (!force && now - vsState.lastProgressSentTs < 180) {
    if (!vsState.progressFlushTimer) {
      vsState.progressFlushTimer = setTimeout(() => {
        vsState.progressFlushTimer = null;
        onVsLocalUpdate(true);
      }, 190);
    }
    return;
  }
  if (vsState.progressFlushTimer) { clearTimeout(vsState.progressFlushTimer); vsState.progressFlushTimer = null; }
  vsState.lastProgressSentTs = now;
  if (vsState.transport) {
    vsState.transport.send("progress", {
      pct: vsState.selfPct,
      lives: vsState.selfLives,
      ms: vsState.selfMs,
      status: "playing"
    });
  }
}

function onVsLocalFinish(won) {
  if (!vsState.active || game.kind !== "vs") return;
  vsState.selfPct = won ? 100 : calcLocalVsPct();
  vsState.selfLives = Math.max(0, game.lives);
  vsState.selfMs = Math.max(0, Date.now() - vsState.matchStartTs);
  const matchSeed = vsState.seed;
  const payload = {
    pct: vsState.selfPct,
    lives: vsState.selfLives,
    ms: vsState.selfMs,
    status: won ? "won" : "lost"
  };
  const finPayload = {
    won: Boolean(won),
    pct: vsState.selfPct,
    lives: vsState.selfLives,
    ms: vsState.selfMs,
    seed: matchSeed
  };
  if (vsState.transport) {
    vsState.transport.send("progress", payload);
    vsState.transport.send("finish", finPayload);
    setTimeout(() => {
      if (vsState.transport && vsState.seed === matchSeed && vsState.finished) {
        vsState.transport.send("finish", finPayload);
      }
    }, 700);
  }
  renderVsRaceBar();
  if (!vsState.finished) {
    showVsResult(Boolean(won), won ? "selfWon" : "selfOut");
  }
}

function fmtVsTime(ms) {
  const sec = Math.max(0, Math.floor((ms || 0) / 1000));
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function updateVsRematchButton() {
  const btn = vsEl("btnVsRematch");
  if (!btn) return;
  if (vsState.oppLeft || !vsState.transport) {
    btn.disabled = true;
    btn.textContent = t("vsOppLeft");
  } else if (vsState.selfRematchReady) {
    btn.disabled = true;
    btn.textContent = t("vsRematchWait");
  } else if (vsState.oppRematchReady) {
    btn.disabled = false;
    btn.textContent = t("vsRematchAccept");
  } else {
    btn.disabled = false;
    btn.textContent = t("vsRematch");
  }
}

function showVsResult(selfWon, reason) {
  vsState.finished = true;
  if (typeof stopTimer === "function") stopTimer();
  game.status = selfWon ? "won" : "lost";

  const titleEl = vsEl("vsResultTitle");
  const subEl = vsEl("vsResultReason");
  const rowsEl = vsEl("vsResultRows");
  const overlay = vsEl("vsResultOverlay");

  if (titleEl) {
    titleEl.textContent = t(selfWon ? "vsWinTitle" : "vsLoseTitle");
    titleEl.style.color = selfWon ? "#34d399" : "#f87171";
  }
  if (subEl) {
    const keyMap = {
      selfWon: "vsReasonSelfWon",
      oppWon: "vsReasonOppWon",
      selfOut: "vsReasonSelfOut",
      oppOut: "vsReasonOppOut",
      oppLeft: "vsReasonOppLeft"
    };
    subEl.textContent = t(keyMap[reason] || (selfWon ? "vsWinTitle" : "vsLoseTitle"));
  }
  if (rowsEl) {
    const selfName = vsState.nick || t("vsYou");
    const oppName = vsState.oppNick || t("vsOpp");
    const selfLabel = (selfWon ? "🏆 " : "") + selfName;
    const oppLabel = (!selfWon ? "🏆 " : "") + oppName;
    rowsEl.innerHTML =
      `<div class="vs-res-row is-winner"><span>${selfLabel}</span><span>${vsState.selfPct}% · ${fmtVsTime(vsState.selfMs)}</span></div>` +
      `<div class="vs-res-row is-opp"><span>${oppLabel}</span><span>${vsState.oppPct}% · ${fmtVsTime(vsState.oppMs)}</span></div>`;
  }
  updateVsRematchButton();
  if (overlay) overlay.classList.add("visible");
  if (selfWon) Sound.win();
  else Sound.lose();
}

/* ---------------- Public Lobby Actions ---------------- */
function cleanupVsTransport() {
  if (vsState.helloTimer) { clearInterval(vsState.helloTimer); vsState.helloTimer = null; }
  if (vsState.progressFlushTimer) { clearTimeout(vsState.progressFlushTimer); vsState.progressFlushTimer = null; }
  if (vsState.transport) {
    try { vsState.transport.close(); } catch {}
    vsState.transport = null;
  }
}

function leaveVsRoom(sendLeave = true) {
  if (sendLeave && vsState.transport) {
    try { vsState.transport.send("leave", {}); } catch {}
  }
  cleanupVsTransport();
  vsState.active = false;
  vsState.finished = false;
  vsState.role = null;
  vsState.provider = null;
  vsState.roomCode = null;
  vsState.oppLeft = false;
  vsState.selfRematchReady = false;
  vsState.oppRematchReady = false;
  vsState.seenEvents.clear();
  hideVsRaceBar();
  const ov = vsEl("vsOverlay");
  const rov = vsEl("vsResultOverlay");
  if (ov) ov.classList.remove("visible");
  if (rov) rov.classList.remove("visible");
  showVsLobbyWaiting(false);
}

async function createVsRoom() {
  const nickInput = vsEl("vsNickInput");
  saveVsNick(nickInput ? nickInput.value : "");
  cleanupVsTransport();
  vsState.role = "host";
  vsState.active = false;
  vsState.finished = false;
  vsState.seenEvents.clear();
  setVsStatus(t("vsConnecting"));

  const digits = genRoomDigits();
  // 1) Primary: Firebase Realtime DB (Fxxxx) — stateful, ultra-stable on mobile networks
  const fbCode = "F" + digits;
  const fb = createFirebaseTransport(fbCode, handleVsEvent);
  try {
    await fb.connect(true);
    vsState.transport = fb;
    vsState.provider = "firebase";
    vsState.roomCode = fbCode;
    showVsLobbyWaiting(true);
    setVsStatus(t("vsWaitingOpp"));
    return;
  } catch {}

  // 2) Fallback: Ably Realtime WebSocket (Axxxx)
  const ablyCode = "A" + digits;
  const ably = createAblyTransport(ablyCode, handleVsEvent);
  try {
    await ably.connect();
    vsState.transport = ably;
    vsState.provider = "ably";
    vsState.roomCode = ablyCode;
    showVsLobbyWaiting(true);
    setVsStatus(t("vsWaitingOpp"));
  } catch {
    setVsStatus(t("vsConnError"), true);
  }
}

async function joinVsRoom() {
  const nickInput = vsEl("vsNickInput");
  const codeInput = vsEl("vsCodeInput");
  saveVsNick(nickInput ? nickInput.value : "");
  const code = String(codeInput ? codeInput.value : "").trim().toUpperCase();
  if (!/^[AF]\d{4}$/.test(code)) {
    setVsStatus(t("vsInvalidCode"), true);
    return;
  }

  cleanupVsTransport();
  vsState.role = "guest";
  vsState.roomCode = code;
  vsState.active = false;
  vsState.finished = false;
  vsState.seenEvents.clear();
  setVsStatus(t("vsConnecting"));

  const useAbly = code.startsWith("A");
  vsState.provider = useAbly ? "ably" : "firebase";
  updateVsProviderBadge();
  const transport = useAbly
    ? createAblyTransport(code, handleVsEvent)
    : createFirebaseTransport(code, handleVsEvent);

  try {
    await transport.connect(false);
    vsState.transport = transport;
    const sendHello = () => {
      if (vsState.active || !vsState.transport) return;
      vsState.transport.send("hello", { nick: vsState.nick || "" });
    };
    sendHello();
    let tries = 0;
    vsState.helloTimer = setInterval(() => {
      tries++;
      if (vsState.active || tries >= 10) {
        clearInterval(vsState.helloTimer);
        vsState.helloTimer = null;
        if (!vsState.active) setVsStatus(t("vsRoomNotFound"), true);
        return;
      }
      sendHello();
    }, 1200);
    setVsStatus(t("vsJoining"));
  } catch {
    setVsStatus(t("vsRoomNotFound"), true);
  }
}

function requestVsRematch() {
  if (vsState.oppLeft || !vsState.transport || vsState.selfRematchReady) return;
  vsState.selfRematchReady = true;
  updateVsRematchButton();
  vsState.transport.send("rematch_ready", {});
  if (vsState.selfRematchReady && vsState.oppRematchReady && vsState.role === "host") {
    const dim = parseVsSize(vsState.size);
    const seed = Math.floor(Math.random() * 2147483647);
    vsState.transport.send("start", {
      seed,
      rows: dim.rows,
      cols: dim.cols,
      lives: vsState.maxLives,
      hostName: vsState.nick || "",
      guestName: vsState.oppNick || ""
    });
    startVsMatch(seed, dim.rows, dim.cols, vsState.oppNick, vsState.maxLives);
  }
}

function openVsModal() {
  const ov = vsEl("vsOverlay");
  const nickInput = vsEl("vsNickInput");
  if (nickInput && !nickInput.value) nickInput.value = getSavedVsNick();
  showVsLobbyWaiting(false);
  updateVsProviderBadge();
  setVsStatus("");
  if (ov) ov.classList.add("visible");
}

function initVsBindings() {
  const btnOpen = vsEl("btnOpenVs");
  const btnClose = vsEl("btnCloseVs");
  const btnCreate = vsEl("btnVsCreate");
  const btnJoin = vsEl("btnVsJoin");
  const btnCopy = vsEl("btnVsCopyCode");
  const btnCancelWait = vsEl("btnVsCancelWait");
  const btnRematch = vsEl("btnVsRematch");
  const btnResHome = vsEl("btnVsResultHome");
  const ov = vsEl("vsOverlay");
  const sizeBtns = Array.from(document.querySelectorAll("[data-vs-size]"));

  if (btnOpen) btnOpen.addEventListener("click", () => { Sound.unlock(); Sound.uiTap(); openVsModal(); });
  if (btnClose) btnClose.addEventListener("click", () => { Sound.uiTap(); leaveVsRoom(true); });
  if (ov) ov.addEventListener("click", (e) => { if (e.target === ov) { Sound.uiTap(); leaveVsRoom(true); } });
  if (btnCreate) btnCreate.addEventListener("click", () => { Sound.unlock(); Sound.uiTap(); createVsRoom(); });
  if (btnJoin) btnJoin.addEventListener("click", () => { Sound.unlock(); Sound.uiTap(); joinVsRoom(); });
  if (btnCancelWait) btnCancelWait.addEventListener("click", () => { Sound.uiTap(); leaveVsRoom(true); });
  if (btnRematch) btnRematch.addEventListener("click", () => { Sound.uiTap(); requestVsRematch(); });
  if (btnResHome) {
    btnResHome.addEventListener("click", () => {
      Sound.uiTap();
      leaveVsRoom(true);
      navigateTo("home");
    });
  }
  if (btnCopy) {
    btnCopy.addEventListener("click", () => {
      if (!vsState.roomCode) return;
      Sound.uiTap();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(vsState.roomCode).then(() => showToast(t("vsCodeCopied"))).catch(() => showToast(vsState.roomCode));
      } else {
        showToast(vsState.roomCode);
      }
    });
  }
  sizeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      Sound.uiTap();
      vsState.size = btn.dataset.vsSize || "6x6";
      sizeBtns.forEach((b) => b.classList.toggle("active", b === btn));
    });
  });
  const livesBtns = Array.from(document.querySelectorAll("[data-vs-lives]"));
  livesBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      Sound.uiTap();
      vsState.maxLives = Math.max(1, Math.min(5, Number(btn.dataset.vsLives) || 3));
      livesBtns.forEach((b) => b.classList.toggle("active", b === btn));
    });
  });
  window.addEventListener("pagehide", () => {
    if (vsState.transport) {
      try { vsState.transport.send("leave", {}); } catch {}
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initVsBindings);
} else {
  initVsBindings();
}
