// shots.js — mode deterministik untuk screenshot (?shot=start|play|end&seed=N).
// BUKAN gameplay palsu: state yang sama bisa dicapai pemain sungguhan; mode ini hanya
// memasang state itu langsung supaya screenshot selalu sama dan terbaca juri.
//   ?shot=start -> layar aturan + neraca kosong (cover)
//   ?shot=play  -> tengah ronde: STONE (massa 5) vs PLANT (massa 7), diff 2, neraca miring
//   ?shot=end   -> hasil ronde: CLOWN (10) vs FISH (10), "PERFECT BALANCE", +120 poin
import { wordMass } from "./mass.js";

function putWord(game, side, word) {
  const tiles = [];
  const rack = [...game.state.rack];
  const used = new Set(game.state.used);
  for (const ch of word) {
    const i = rack.findIndex((c, idx) => c === ch && !used.has(idx));
    if (i === -1) return false;
    used.add(i);
    tiles.push({ letter: ch, rackIndex: i });
  }
  game.state[side] = tiles;
  game.state.used = used;
  return true;
}

function forceRack(game, wordA, wordB, decoy) {
  const letters = [...(wordA + wordB)];
  if (decoy) letters.push(decoy);
  // Acak ringan tapi tetap deterministik (seed tetap -> urutan tetap).
  for (let i = letters.length - 1; i > 0; i--) {
    const j = (i * 7 + 3) % (i + 1);
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  game.state.rack = letters;
  game.state.used = new Set();
  game.state.left = [];
  game.state.right = [];
  game.state.solution = { left: wordA, right: wordB };
}

/** Pasang satu state screenshot deterministik; mengembalikan true bila dikenali. */
export function applyShot(game, params) {
  const shot = params.get("shot");
  if (!shot) return false;
  if (shot === "start") {
    game.state.screen = "start";
    game.state.round = 1;
    game.state.total = 0;
    game.state.rack = [];
    game.state.left = [];
    game.state.right = [];
    game.state.result = null;
    game.render();
    return true;
  }
  if (shot === "play") {
    game.startRound(7);
    forceRack(game, "STONE", "PLANT", "Z");
    game.state.activeSide = "right";
    putWord(game, "left", "STONE");
    putWord(game, "right", "PLANT");
    game.state.screen = "play";
    game.state.result = null;
    game.render();
    return true;
  }
  if (shot === "end") {
    game.startRound(7);
    forceRack(game, "CLOWN", "FISH", "Q");
    putWord(game, "left", "CLOWN");
    putWord(game, "right", "FISH");
    game.state.screen = "play";
    game.weighNow();
    // weighNow sudah menghitung: CLOWN=10 vs FISH=10 -> PERFECT BALANCE, +120.
    game.render();
    return true;
  }
  return false;
}

/** Massa kata — dipakai selftest; diekspor ulang supaya satu impor cukup. */
export { wordMass };
