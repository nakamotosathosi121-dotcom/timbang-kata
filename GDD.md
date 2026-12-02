# GDD — TIMBANG KATA (Letter Balance)

## Satu kalimat
Susun DUA kata Inggris dari satu rack huruf yang sama, letakkan di dua lengan
neraca — kata hanya "menang" bila timbangannya seimbang.

## Core loop (satu ronde, ~60–90 detik)
1. Rack 10–12 huruf dibagikan (selalu berasal dari dua kata valid + 1–2 huruf pengecoh,
   dan pasangan kata itu SELALU seimbang — selisih massa ≤ 2 — jadi tiap ronde selalu
   punya jalan ke poin).
2. Pemain klik huruf di rack → huruf masuk ke lengan KIRI atau KANAN (pilih lengan dulu,
   atau klik lengan untuk menukar target). Backspace / klik huruf di lengan mengembalikannya.
3. Tekan WEIGH (atau Enter) → game memeriksa: kedua kata ada di kamus? Bila tidak,
   kata tak-valid digoyang merah + pesan "NOT A WORD" (tidak hangus, boleh perbaiki).
4. Bila keduanya valid → neraca berayun sesuai selisih massa; skor ronde keluar bila
   selisih ≤ toleransi. Lalu ronde berikut (rack baru). 5 ronde = satu game.

## Menang / kalah
- Tidak ada "game over" mendadak: tiap ronde selalu bisa diselesaikan (rack dijamin
  punya pasangan kata valid; tombol HINT menampilkan satu pasangan jawaban bila buntu,
  dengan denda −10 poin ronde itu).
- Skor total 5 ronde adalah hasil akhir. "BALANCED!" = selisih 0. "CLOSE!" = selisih 1–2.
  Selisih ≥ 3 = "TOO HEAVY ON THE LEFT/RIGHT" → 0 poin ronde itu, tapi game lanjut.
- Target rasa: pemain yang pintar memilih kata panjang + huruf berat yang seimbang
  menang besar; pemain asal-asalan tetap dapat poin kecil.

## Ekonomi skor (per ronde)
- Massa huruf (makin langka makin berat): A E I O N R S T L U = 1; D G = 2;
  B C M P = 3; F H V W Y = 4; K = 5; J X = 8; Q Z = 10.
- Massa kata = jumlah massa hurufnya. Selisih = |massa kiri − massa kanan|.
- Toleransi = 2. Skor ronde = (panjang kata kiri + panjang kata kanan) × 10
  + bonus seimbang: selisih 0 → +30 ("PERFECT BALANCE"), selisih 1 → +15,
  selisih 2 → +5. Selisih ≥ 3 → 0.
- HINT −10 (min 0). SKIP ronde = 0 (tombol SKIP ada, tapi HINT hampir selalu lebih baik).
- Contoh: kiri "STONE" (1+1+1+1+1=5... S=1,T=1,O=1,N=1,E=1 → 5), kanan "PLANT"
  (P=3,L=1,A=1,N=1,T=1 → 7): selisih 2 → (5+5)×10 + 5 = 105.
- Contoh sempurna: "BRICK" (3+1+1+3+5=13) vs "JUMBO"? tidak valid sebagai pasangan
  seimbang — pemain harus berburu pasangan yang massanya cocok; itulah puzzlenya.

## Balancing angka (kenapa angka ini)
- Rack 10–12 huruf: dua kata 4–6 huruf + 1–2 pengecoh. Kata 3 huruf diizinkan tapi
  boros (skor kecil); kata 7–8 huruf mungkin bila rack mengizinkan.
- Toleransi 2 (bukan 0) supaya ronde pertama ramah: pasangan acak dua kata 5 huruf
  rata-rata selisih massanya ~4–6, jadi pemain harus memilih, bukan asal taruh.
- Bonus +30 untuk selisih 0 membuat perburuan "perfect balance" bernilai ~30% skor
  ronde — cukup untuk dikejar, tidak wajib untuk menang.
- 5 ronde × ~100–160 poin → skor akhir tipikal 500–800; pemain ahli yang selalu
  sempurna bisa ~900+. Rentang ini membuat skor akhir terasa berbeda antar pemain.

## Kontrol
- Mouse: klik huruf rack → masuk lengan aktif; klik lengan (LEFT/RIGHT) untuk ganti
  lengan aktif; klik huruf di lengan → kembalikan ke rack.
- Keyboard: ketik huruf (masuk lengan aktif), Tab / ← → ganti lengan, Backspace hapus
  huruf terakhir lengan aktif, Enter = WEIGH, H = hint, N = ronde baru sesudah skor.
- Semua kontrol tertulis di layar start dan di panel bawah layar main.

## Layar (untuk juri: semua aturan terlihat di screenshot)
1. START: judul besar "TIMBANG KATA", subjudul "Letter Balance — two words, one scale",
   3 aturan bernomor + kontrol + neraca kosong + tombol PLAY.
2. MAIN: neraca di tengah (miring sesuai selisih sementara), dua lengan berisi kata
   + massa tiap huruf di bawah tiap huruf, rack di bawah, panel skor ronde + total.
3. END (per ronde): "⚖ BALANCED!" / "CLOSE!" / "TOO HEAVY…" besar, rincian massa,
   skor ronde, tombol NEXT ROUND. Layar akhir game: skor total 5 ronde + "PLAY AGAIN".

## Orisinalitas vs yang sudah ada
- Bukan Wordle/Scrabble/Boggle/anagram (tidak ada grid, tidak ada tebakan kata rahasia).
- Bukan Swapsmith (bukan ganti 1 huruf). Twistnya: massa huruf + neraca — wordplay
  yang dimainkan lewat aritmetika kata, bukan lewat grid.
- Validasi kata offline: kamus kata Inggris (±600 kata umum, 3–8 huruf) sebagai data
  di game/src/words.js, ditulis dari pengetahuan umum — bukan salinan dari entri lain.

## File (satu tugas per file)
- game/index.html — kerangka + panel, memuat styles.css + src/*.js
- game/styles.css — semua tampilan (tanpa gambar luar, tanpa font luar)
- game/src/words.js — kamus (data) + WORDS set
- game/src/mass.js — MASS per huruf + wordMass()
- game/src/rack.js — seeded RNG + dealRack() (jamin ada pasangan valid)
- game/src/scoring.js — weigh() (validasi + selisih + skor ronde)
- game/src/game.js — state machine + event handler + render DOM
- game/src/shots.js — mode ?shot=start|play|end (state deterministik buat screenshot)
- game/src/selftest.js — ?selftest=1: assertion in-page, hasil ke DOM (bukti QA)
- main.ts — salin game/ + screenshots/ ke MAKEFUN_OUTPUT_DIR, tulis dossier.json
- vendor/makefun-game.ts — pustaka dossier kit, TIDAK diubah
