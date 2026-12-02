// game.js — TIMBANG KATA: state machine, kontrol mouse/keyboard, dan render DOM.
// Layar: start (aturan + kontrol) -> play (neraca + rack) -> weighed (hasil ronde)
// -> final (skor total 5 ronde). Semua teks feedback besar dan kontras tinggi.
import { wordMass, wordMasses } from "./mass.js";
import { weigh, TOLERANCE } from "./scoring.js";
import { dealRack } from "./rack.js";
import { isWord } from "./words.js";

export const TOTAL_ROUNDS = 5;
export const HINT_PENALTY = 10;

const $ = (id) => document.getElementById(id);

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function createGame() {
  const state = {
    screen: "start", // start | play | weighed | final
    round: 1,
    total: 0,
    rack: [],
    used: new Set(), // indeks rack yang sudah dipakai
    left: [], // huruf di lengan kiri: [{letter, rackIndex}]
    right: [],
    activeSide: "left",
    result: null, // hasil weigh() ronde ini
    solution: null,
    hintUsed: false,
    seed: 1,
  };

  // ---------- ronde ----------

  function startRound(seed) {
    const dealt = dealRack(seed);
    state.rack = dealt.rack;
    state.solution = dealt.solution;
    state.used = new Set();
    state.left = [];
    state.right = [];
    state.activeSide = "left";
    state.result = null;
    state.hintUsed = false;
    state.screen = "play";
    render();
  }

  function startGame(seedBase) {
    state.round = 1;
    state.total = 0;
    state.seed = seedBase;
    startRound(seedBase + state.round * 7919);
  }

  // ---------- aksi pemain ----------

  function sideWord(side) {
    return state[side].map((t) => t.letter).join("");
  }

  function placeFromRack(index) {
    if (state.screen !== "play" || state.used.has(index)) return;
    const letter = state.rack[index];
    state.used.add(index);
    state[state.activeSide].push({ letter, rackIndex: index });
    render();
  }

  function returnFromSide(side, pos) {
    if (state.screen !== "play") return;
    const [tile] = state[side].splice(pos, 1);
    if (tile) state.used.delete(tile.rackIndex);
    render();
  }

  function backspace() {
    if (state.screen !== "play") return;
    const side = state[state.activeSide];
    if (side.length === 0) return;
    const tile = side.pop();
    state.used.delete(tile.rackIndex);
    render();
  }

  function weighNow() {
    if (state.screen !== "play") return;
    const left = sideWord("left");
    const right = sideWord("right");
    const result = weigh(left, right);
    state.result = result;
    if (result.valid) {
      let points = result.points;
      if (state.hintUsed) points = Math.max(0, points - HINT_PENALTY);
      result.points = points;
      result.hintPenalty = state.hintUsed ? HINT_PENALTY : 0;
      state.total += points;
      state.screen = "weighed";
    }
    render();
  }

  function useHint() {
    if (state.screen !== "play" || state.hintUsed || !state.solution) return;
    state.hintUsed = true;
    // Kembalikan semua huruf ke rack, lalu pasang pasangan jawaban.
    state.left = [];
    state.right = [];
    state.used = new Set();
    const rackCopy = [...state.rack];
    const take = (letter) => {
      const i = rackCopy.findIndex((ch, idx) => ch === letter && !state.used.has(idx));
      if (i === -1) return;
      state.used.add(i);
      return i;
    };
    for (const ch of state.solution.left) {
      const i = take(ch);
      if (i !== undefined) state.left.push({ letter: ch, rackIndex: i });
    }
    for (const ch of state.solution.right) {
      const i = take(ch);
      if (i !== undefined) state.right.push({ letter: ch, rackIndex: i });
    }
    render();
  }

  function nextRound() {
    if (state.screen !== "weighed") return;
    if (state.round >= TOTAL_ROUNDS) {
      state.screen = "final";
      render();
      return;
    }
    state.round += 1;
    startRound(state.seed + state.round * 7919);
  }

  function skipRound() {
    if (state.screen !== "play") return;
    state.result = { valid: true, reason: "", left: sideWord("left"), right: sideWord("right"),
      leftMass: wordMass(sideWord("left")), rightMass: wordMass(sideWord("right")),
      diff: 99, verdict: "SKIPPED — 0 POINTS", points: 0, bonus: 0 };
    state.screen = "weighed";
    render();
  }

  // ---------- render ----------

  function tileNode(letter, mass, onClick, cls) {
    const tile = el("button", `tile ${cls ?? ""}`);
    tile.type = "button";
    const ch = el("span", "tile-letter", letter);
    const m = el("span", "tile-mass", String(mass));
    tile.append(ch, m);
    tile.setAttribute("aria-label", `${letter}, mass ${mass}`);
    if (onClick) tile.addEventListener("click", onClick);
    return tile;
  }

  function renderWord(side) {
    const box = $(`word-${side}`);
    box.innerHTML = "";
    const tiles = state[side];
    if (tiles.length === 0) {
      box.append(el("span", "word-empty", side === "left" ? "LEFT PAN — click a rack letter" : "RIGHT PAN — click a rack letter"));
    }
    tiles.forEach((t, pos) => {
      box.append(tileNode(t.letter, wordMass(t.letter), () => returnFromSide(side, pos), "in-pan"));
    });
    const mass = wordMass(sideWord(side));
    $(`mass-${side}`).textContent = `MASS ${mass}`;
    box.parentElement.classList.toggle("active", state.activeSide === side && state.screen === "play");
  }

  function renderBeam() {
    const left = wordMass(sideWord("left"));
    const right = wordMass(sideWord("right"));
    const diff = left - right;
    const angle = Math.max(-8, Math.min(8, diff * 2));
    $("beam").style.transform = `rotate(${angle}deg)`;
    const live = $("live-diff");
    if (state.screen === "play") {
      const ad = Math.abs(diff);
      live.textContent = ad <= TOLERANCE
        ? `LIVE DIFF ${ad} — INSIDE THE GREEN ZONE ✓`
        : `LIVE DIFF ${ad} — OUT OF BALANCE (need ≤ ${TOLERANCE})`;
      live.className = ad <= TOLERANCE ? "live-diff ok" : "live-diff bad";
    } else {
      live.textContent = "";
    }
    $("zone-label").textContent = `GREEN ZONE: DIFF ≤ ${TOLERANCE}`;
  }

  function renderRack() {
    const rack = $("rack");
    rack.innerHTML = "";
    state.rack.forEach((letter, i) => {
      const used = state.used.has(i);
      const tile = tileNode(letter, wordMass(letter), () => placeFromRack(i), used ? "used" : "");
      tile.disabled = used || state.screen !== "play";
      rack.append(tile);
    });
  }

  function renderFeedback() {
    const fb = $("feedback");
    const r = state.result;
    if (!r) { fb.textContent = ""; fb.className = "feedback"; return; }
    if (!r.valid) {
      fb.textContent = `✕ ${r.reason} — fix a word, then WEIGH again.`;
      fb.className = "feedback bad";
      return;
    }
    if (r.verdict.startsWith("TOO HEAVY")) {
      fb.textContent = `⚖ ${r.verdict}!  DIFF ${r.diff} — 0 POINTS. Try a lighter word on the heavy side.`;
      fb.className = "feedback bad";
    } else if (r.verdict === "SKIPPED — 0 POINTS") {
      fb.textContent = "⏭ SKIPPED — 0 POINTS this round.";
      fb.className = "feedback bad";
    } else {
      const hint = r.hintPenalty ? ` (hint −${r.hintPenalty})` : "";
      fb.textContent = `⚖ ${r.verdict}  ${r.left} (${r.leftMass}) vs ${r.right} (${r.rightMass}) — DIFF ${r.diff} — +${r.points} POINTS${hint}`;
      fb.className = "feedback good";
    }
  }

  function render() {
    $("screen-start").hidden = state.screen !== "start";
    $("screen-play").hidden = state.screen === "start" || state.screen === "final";
    $("screen-final").hidden = state.screen !== "final";
    $("round-label").textContent = `ROUND ${state.round} / ${TOTAL_ROUNDS}`;
    $("total-label").textContent = `TOTAL ${state.total}`;
    $("hint-btn").disabled = state.screen !== "play" || state.hintUsed;
    $("weigh-btn").disabled = state.screen !== "play";
    $("skip-btn").disabled = state.screen !== "play";
    $("next-btn").hidden = state.screen !== "weighed";
    $("next-btn").textContent = state.round >= TOTAL_ROUNDS ? "SEE FINAL SCORE →" : "NEXT ROUND →";
    if (state.screen === "final") {
      $("final-score").textContent = String(state.total);
      $("final-note").textContent =
        state.total >= 700 ? "Scale master! You hunted perfect balance like a pro."
        : state.total >= 450 ? "Steady hands! Most rounds landed in the green zone."
        : "The scale wobbled — but every round taught you a heavier word.";
    }
    renderWord("left");
    renderWord("right");
    renderBeam();
    renderRack();
    renderFeedback();
    $("hint-note").textContent = state.hintUsed && state.solution
      ? `HINT: try ${state.solution.left} vs ${state.solution.right} (−${HINT_PENALTY} pts)`
      : "";
    $("side-left-label").textContent = "◀ LEFT PAN";
    $("side-right-label").textContent = "RIGHT PAN ▶";
  }

  // ---------- kontrol ----------

  $("play-btn").addEventListener("click", () => startGame((Date.now() % 100000) + 1));
  $("again-btn").addEventListener("click", () => {
    state.screen = "start";
    render();
  });
  $("weigh-btn").addEventListener("click", weighNow);
  $("hint-btn").addEventListener("click", useHint);
  $("skip-btn").addEventListener("click", skipRound);
  $("next-btn").addEventListener("click", nextRound);
  $("pan-left").addEventListener("click", (e) => {
    if (e.target.closest(".tile")) return;
    state.activeSide = "left";
    render();
  });
  $("pan-right").addEventListener("click", (e) => {
    if (e.target.closest(".tile")) return;
    state.activeSide = "right";
    render();
  });
  document.addEventListener("keydown", (e) => {
    if (state.screen === "start" && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      startGame((Date.now() % 100000) + 1);
      return;
    }
    if (state.screen === "weighed" && e.key === "Enter") {
      e.preventDefault();
      nextRound();
      return;
    }
    if (state.screen !== "play") return;
    const key = e.key.toUpperCase();
    if (/^[A-Z]$/.test(key)) {
      const idx = state.rack.findIndex((ch, i) => ch === key && !state.used.has(i));
      if (idx !== -1) placeFromRack(idx);
    } else if (e.key === "Backspace") {
      e.preventDefault();
      backspace();
    } else if (e.key === "Enter") {
      e.preventDefault();
      weighNow();
    } else if (e.key === "Tab" || e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      state.activeSide = state.activeSide === "left" ? "right" : "left";
      render();
    } else if (key === "H") {
      useHint();
    }
  });

  render();
  return { state, render, startGame, startRound, weighNow, useHint, nextRound, skipRound, placeFromRack, returnFromSide, backspace };
}
