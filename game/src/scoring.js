// scoring.js — penimbangan + skor ronde TIMBANG KATA.
// Aturan (lihat GDD.md): kedua kata harus valid (ada di kamus, >= 3 huruf).
// Selisih massa |kiri - kanan| <= TOLERANCE (2) baru dapat poin.
// Skor ronde = (panjang kiri + panjang kanan) x 10 + bonus seimbang:
//   selisih 0 -> +30 "PERFECT BALANCE", selisih 1 -> +15, selisih 2 -> +5.
// Selisih >= 3 -> 0 poin ("TOO HEAVY ..."), game tetap lanjut.
import { isWord } from "./words.js";
import { wordMass } from "./mass.js";

export const TOLERANCE = 2;
export const MIN_WORD_LEN = 3;

/**
 * Menimbang dua kata. Mengembalikan hasil lengkap yang dipakai layar game:
 * valid, alasan bila tidak valid, massa tiap lengan, selisih, vonis, dan poin.
 */
export function weigh(left, right) {
  const l = String(left ?? "").trim().toUpperCase();
  const r = String(right ?? "").trim().toUpperCase();

  if (l.length < MIN_WORD_LEN || r.length < MIN_WORD_LEN) {
    return {
      valid: false, reason: "BOTH WORDS NEED 3+ LETTERS",
      left: l, right: r, leftMass: wordMass(l), rightMass: wordMass(r),
      diff: Math.abs(wordMass(l) - wordMass(r)), verdict: "TOO SHORT", points: 0,
    };
  }
  if (!isWord(l)) {
    return {
      valid: false, reason: `"${l}" IS NOT A WORD`,
      left: l, right: r, leftMass: wordMass(l), rightMass: wordMass(r),
      diff: Math.abs(wordMass(l) - wordMass(r)), verdict: "NOT A WORD", points: 0,
      badSide: "left",
    };
  }
  if (!isWord(r)) {
    return {
      valid: false, reason: `"${r}" IS NOT A WORD`,
      left: l, right: r, leftMass: wordMass(l), rightMass: wordMass(r),
      diff: Math.abs(wordMass(l) - wordMass(r)), verdict: "NOT A WORD", points: 0,
      badSide: "right",
    };
  }

  const leftMass = wordMass(l);
  const rightMass = wordMass(r);
  const diff = Math.abs(leftMass - rightMass);
  const base = (l.length + r.length) * 10;

  if (diff === 0) {
    return { valid: true, reason: "", left: l, right: r, leftMass, rightMass, diff,
      verdict: "PERFECT BALANCE", points: base + 30, bonus: 30 };
  }
  if (diff === 1) {
    return { valid: true, reason: "", left: l, right: r, leftMass, rightMass, diff,
      verdict: "CLOSE!", points: base + 15, bonus: 15 };
  }
  if (diff === 2) {
    return { valid: true, reason: "", left: l, right: r, leftMass, rightMass, diff,
      verdict: "BALANCED!", points: base + 5, bonus: 5 };
  }
  const heavy = leftMass > rightMass ? "LEFT" : "RIGHT";
  return { valid: true, reason: "", left: l, right: r, leftMass, rightMass, diff,
    verdict: `TOO HEAVY ON THE ${heavy}`, points: 0, bonus: 0, heavySide: heavy.toLowerCase() };
}
