// rack.js — pengacak + pembagian rack huruf TIMBANG KATA.
// Jaminan: tiap rack selalu berasal dari DUA kata valid di kamus, jadi tiap ronde
// selalu punya jawaban. 1 huruf pengecoh ditambahkan bila rack masih di bawah 11.
// RNG mulberry32 dengan seed eksplisit: mode ?shot= dan ?selftest= bisa deterministik.
import { WORDS } from "./words.js";
import { wordMass } from "./mass.js";

/** PRNG kecil deterministik (mulberry32). Seed apa pun -> urutan yang sama. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Acak array in-place dengan rng yang diberikan; mengembalikan array yang sama. */
export function shuffle(list, rng) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** Satu huruf acak (pengecoh). */
export function randomLetter(rng) {
  return LETTERS[Math.floor(rng() * LETTERS.length)];
}

function multisetCount(letters) {
  const counts = {};
  for (const ch of letters) counts[ch] = (counts[ch] ?? 0) + 1;
  return counts;
}

function fitsTogether(a, b) {
  const counts = multisetCount(a + b);
  const total = Object.values(counts).reduce((s, n) => s + n, 0);
  if (total < 8 || total > 11) return false;
  // Satu huruf yang sama tidak boleh dipakai lebih dari 3x di kedua kata
  // (rack tetap terbaca; pasangan kata yang terlalu mirip dihindari).
  return Object.values(counts).every((n) => n <= 3);
}

/**
 * Bagi satu rack: pilih dua kata valid (3-6 huruf), gabungkan hurufnya, tambah
 * 1 pengecoh bila total < 11, lalu acak. Mengembalikan { rack, solution }.
 * solution = pasangan kata jawaban (dipakai HINT); rack = huruf acak siap main.
 */
export function dealRack(seed) {
  const rng = mulberry32(seed);
  const pool = [...WORDS].filter((w) => w.length >= 3 && w.length <= 6);
  for (let attempt = 0; attempt < 500; attempt++) {
    const a = pool[Math.floor(rng() * pool.length)];
    const b = pool[Math.floor(rng() * pool.length)];
    if (a === b) continue;
    const upA = a.toUpperCase();
    const upB = b.toUpperCase();
    if (!fitsTogether(upA, upB)) continue;
    // Pasangan jawaban HARUS seimbang (selisih massa <= 2): tiap rack selalu
    // punya jalan ke poin, dan HINT tidak pernah memberikan pasangan 0 poin.
    if (Math.abs(wordMass(upA) - wordMass(upB)) > 2) continue;
    const letters = [...(upA + upB)];
    if (letters.length < 11) letters.push(randomLetter(rng));
    shuffle(letters, rng);
    return { rack: letters, solution: { left: upA, right: upB } };
  }
  // Cadangan (hampir tidak pernah tercapai): pasangan yang sudah pasti cocok.
  const letters = [..."CLOWNFISH"];
  letters.push(randomLetter(rng));
  shuffle(letters, rng);
  return { rack: letters, solution: { left: "CLOWN", right: "FISH" } };
}
