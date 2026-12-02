// selftest.js — assertion in-page untuk ?selftest=1.
// Menjalankan logika inti (massa, skor, rack, validasi) lewat kode game yang sama
// dengan yang dimainkan pemain, lalu menulis PASS/FAIL ke #selftest di DOM.
// Dipakai sebagai bukti QA (dump-dom headless), bukan sebagai pengganti playtest.
import { wordMass } from "./mass.js";
import { weigh } from "./scoring.js";
import { dealRack } from "./rack.js";
import { isWord, WORDS } from "./words.js";

export function runSelfTest() {
  const out = [];
  let pass = 0;
  let fail = 0;
  const check = (name, cond, detail) => {
    if (cond) { pass++; out.push(`PASS ${name}`); }
    else { fail++; out.push(`FAIL ${name} :: ${detail ?? ""}`); }
  };

  check("mass CLOWN=10", wordMass("CLOWN") === 10, `got ${wordMass("CLOWN")}`);
  check("mass FISH=10", wordMass("FISH") === 10, `got ${wordMass("FISH")}`);
  check("mass STONE=5", wordMass("STONE") === 5, `got ${wordMass("STONE")}`);
  check("mass PLANT=7", wordMass("PLANT") === 7, `got ${wordMass("PLANT")}`);
  check("mass QUIZ=22 (Q10+U1+I1+Z10)", wordMass("QUIZ") === 22, `got ${wordMass("QUIZ")}`);

  const perfect = weigh("CLOWN", "FISH");
  check("weigh CLOWN/FISH perfect +120", perfect.valid && perfect.diff === 0 && perfect.points === 120,
    JSON.stringify(perfect));
  const close = weigh("STONE", "PLANT");
  check("weigh STONE/PLANT diff2 +105", close.valid && close.diff === 2 && close.points === 105,
    JSON.stringify(close));
  const heavy = weigh("QUIZ", "CAT");
  check("weigh QUIZ/CAT too heavy 0 pts", heavy.valid && heavy.points === 0 && heavy.verdict.includes("TOO HEAVY"),
    JSON.stringify(heavy));
  const bad = weigh("ZZQ", "CAT");
  check("weigh ZZQ rejected", !bad.valid && bad.verdict === "NOT A WORD", JSON.stringify(bad));
  const short = weigh("AT", "CAT");
  check("weigh AT too short", !short.valid, JSON.stringify(short));

  check("isWord stone", isWord("stone"));
  check("isWord STONE case-insens", isWord("STONE"));
  check("not word zzqx", !isWord("zzqx"));
  check("dictionary size >= 400", WORDS.size >= 400, `size ${WORDS.size}`);

  // Rack: 50 seed berbeda, tiap rack harus bisa membentuk pasangan solusinya,
  // DAN pasangan solusi itu harus seimbang (selisih massa <= 2).
  let rackOk = 0;
  let rackFail = "";
  for (let seed = 1; seed <= 50; seed++) {
    const { rack, solution } = dealRack(seed);
    const counts = {};
    for (const ch of rack) counts[ch] = (counts[ch] ?? 0) + 1;
    const need = {};
    for (const ch of solution.left + solution.right) need[ch] = (need[ch] ?? 0) + 1;
    const ok = Object.entries(need).every(([ch, n]) => (counts[ch] ?? 0) >= n)
      && isWord(solution.left) && isWord(solution.right)
      && rack.length >= 9 && rack.length <= 12
      && Math.abs(wordMass(solution.left) - wordMass(solution.right)) <= 2;
    if (ok) rackOk++;
    else rackFail = `seed ${seed}: rack ${rack.join("")} sol ${solution.left}/${solution.right}`;
  }
  check("dealRack solvable+balanced 50/50", rackOk === 50, rackFail || `ok ${rackOk}/50`);

  const box = document.getElementById("selftest");
  const lines = [`SELFTEST ${pass} PASS / ${fail} FAIL`, ...out];
  if (box) {
    box.hidden = false;
    box.textContent = lines.join("\n");
  }
  document.title = fail === 0 ? "SELFTEST ALL PASS" : `SELFTEST ${fail} FAIL`;
  return { pass, fail, lines };
}
