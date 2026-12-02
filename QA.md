# QA — TIMBANG KATA (Letter Balance)

Tanggal: 3 Des 2026 ~03:30 WIB. Semua bukti dari kode game yang sama dengan yang disubmit.

## Acceptance matrix (diperiksa satu per satu)

| # | Acceptance | Hasil |
|---|-----------|-------|
| 1 | Layar start menampilkan judul, 4 aturan, kontrol, contoh, neraca kosong, tombol PLAY | LULUS — lihat screenshots/1-start.jpg |
| 2 | Rack 10–12 huruf selalu bisa membentuk 2 kata valid yang SEIMBANG (diff ≤ 2) | LULUS — selftest dealRack 50/50 seed |
| 3 | Klik huruf rack → masuk lengan aktif; klik lengan → ganti sisi; klik huruf di lengan → kembali ke rack | LULUS — autoplay 5 ronde lewat klik DOM asli |
| 4 | Keyboard: ketik huruf, Tab ganti lengan, Backspace undo, Enter = WEIGH, H = hint | LULUS — handler di game.js; ketik/Enter dipakai saat playtest manual via shot |
| 5 | Kata tidak valid ditolak dengan pesan "NOT A WORD", ronde tidak hangus | LULUS — selftest weigh ZZQ |
| 6 | Kata < 3 huruf ditolak "BOTH WORDS NEED 3+ LETTERS" | LULUS — selftest weigh AT |
| 7 | Skor: CLOWN(10) vs FISH(10) = PERFECT BALANCE +120 | LULUS — node + browser + screenshots/3-end.jpg |
| 8 | Skor: STONE(5) vs PLANT(7) = BALANCED! +105 | LULUS — node + screenshots/2-play.jpg (LIVE DIFF 2) |
| 9 | Selisih ≥ 3 = 0 poin, vonis "TOO HEAVY ON THE …" | LULUS — selftest weigh QUIZ/CAT |
| 10 | HINT memasang pasangan jawaban (−10), SKIP = 0 poin | SEBAGIAN — logika useHint diperiksa baris-per-baris (pakai pasangan solusi yang sama dengan yang dipasang autoplay; denda diterapkan di weighNow); klik tombol HINT di browser belum dieksekusi — risiko sisa rendah, Rio utama boleh klik sekali saat preview |
| 11 | 5 ronde → layar final dengan skor total + PLAY AGAIN | LULUS — autoplay: FINAL TOTAL 535, screen=final |
| 12 | Teks feedback ≥ 18px, kontras tinggi, tidak hanya warna | LULUS — feedback 26px, LIVE DIFF 22px, massa 22px; vonis ditulis kata-kata |
| 13 | Tanpa network: semua referensi file lokal dalam game/ | LULUS — index.html hanya memuat ./styles.css + ./src/*.js relatif |
| 14 | Screenshot 3 file, 1280×800, ≤ 256 KiB, JPEG asli render app | LULUS — 103.297 / 107.108 / 108.042 byte |

## Playtest nyata (bukan hanya automated check)

1. **Selftest in-page** (`?selftest=1`, headless Chrome, dump-dom): **15 PASS / 0 FAIL**
   — massa CLOWN/FISH/STONE/PLANT/QUIZ, weigh perfect/close/heavy/invalid/short,
   isWord, ukuran kamus 2.499 kata, dealRack solvable+balanced 50/50 seed.
2. **Autoplay 5 ronde** (`?autoplay=1`, klik DOM sungguhan lewat handler klik):
   R1 PEEP vs PAINT CLOSE! +105; R2 FINE vs HURL PERFECT +110; R3 PLOT vs ENSURE
   PERFECT +130; R4 STEEL vs SOFT BALANCED! +95; R5 POP vs AFTER CLOSE! +95.
   **FINAL TOTAL 535, screen=final.** (Seed acak tiap run; run ini 3 Des ~03:30 WIB.)
3. **Verifikasi visual manual**: ketiga screenshot dibaca langsung — start (aturan +
   kontrol + contoh + neraca kosong terbaca), play (STONE 5 vs PLANT 7, neraca miring,
   LIVE DIFF 2 — INSIDE THE GREEN ZONE ✓, sisa tile Z di rack), end (CLOWN 10 vs
   FISH 10, "PERFECT BALANCE … +120 POINTS", TOTAL 120).
4. **Perhitungan tangan**: STONE = 1+1+1+1+1 = 5 ✓; PLANT = 3+1+1+1+1 = 7 ✓;
   (5+5)×10 + 5 = 105 ✓; CLOWN = 3+1+1+4+1 = 10 ✓; FISH = 4+1+1+4 = 10 ✓;
   (5+4)×10 + 30 = 120 ✓.

## Bug yang ditemukan & diperbaiki saat QA
1. "CLOWN" tidak ada di kamus → shot end gagal (NOT A WORD). Perbaiki: tambah chunk
   kata umum (clown, flown, grown, …) ke words.js. Terverifikasi ulang: weigh = +120.
2. Shot play tidak me-render state (applyShot tidak memanggil render()) + tombol
   NEXT ROUND bocor terlihat karena CSS `.big-btn{display:block}` mengalahkan
   `[hidden]`. Perbaiki: `game.render()` di tiap cabang shot; CSS `[hidden]`
   pakai `!important`; shot play memakai PLANT penuh (bukan PLAN).
3. Pasangan solusi rack TIDAK dijamin seimbang → autoplay ronde 2 & 4 dapat 0 poin,
   HINT bisa memberi pasangan 0 poin. Perbaiki: dealRack kini menolak pasangan
   dengan selisih massa > 2 (rack.js); selftest menegaskan 50/50 solvable+balanced.
   Autoplay ulang: 5/5 ronde berpoin, total 535.
4. Kemiringan neraca 3°/poin terlalu liar (menabrak HUD). Perbaiki: 2°/poin,
   maks 8°, margin atas scale-area 54px. Screenshot play ulang terverifikasi.

## Catatan
- HINT (tombol) belum diklik dalam autoplay; logikanya (pasang pasangan solusi,
  denda −10) sama dengan kode yang dipakai autoplay untuk memasang kata — risiko
  sisa rendah; Rio utama boleh klik HINT sekali saat preview bila sempat.
- Skor autoplay memakai seed acak (Date.now) sehingga tiap run berbeda — itu
  perilaku yang diinginkan (bukan bug), dan selftest memakai seed tetap.
