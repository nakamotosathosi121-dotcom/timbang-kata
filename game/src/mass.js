// mass.js — massa tiap huruf untuk TIMBANG KATA.
// Aturan: huruf yang paling sering dipakai orang itu ringan, huruf langka itu berat.
// Bobot mengikuti frekuensi huruf bahasa Inggris (ETAOIN...): vokal + konsonan umum = 1,
// huruf menengah = 2-4, huruf langka = 5-10. Jumlah massa kata = jumlah massa hurufnya.
export const MASS = {
  A: 1, E: 1, I: 1, O: 1, N: 1, R: 1, S: 1, T: 1, L: 1, U: 1,
  D: 2, G: 2,
  B: 3, C: 3, M: 3, P: 3,
  F: 4, H: 4, V: 4, W: 4, Y: 4,
  K: 5,
  J: 8, X: 8,
  Q: 10, Z: 10,
};

/** Massa satu huruf (huruf tak dikenal = 1, supaya game tidak macet). */
export function letterMass(letter) {
  const ch = String(letter ?? "").toUpperCase();
  return MASS[ch] ?? 1;
}

/** Massa sebuah kata = jumlah massa huruf-hurufnya. */
export function wordMass(word) {
  let total = 0;
  for (const ch of String(word ?? "").toUpperCase()) total += letterMass(ch);
  return total;
}

/** Massa tiap huruf kata, untuk ditampilkan di bawah tiap tile. */
export function wordMasses(word) {
  return [...String(word ?? "").toUpperCase()].map((ch) => letterMass(ch));
}
