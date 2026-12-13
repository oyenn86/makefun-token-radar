# Analisis — token-radar-01 "Build the best token launch radar"

- Kompetisi: `token-radar-01`, hadiah $1.325 (juara 1 $1.000; tempat 2–5 $50; 6–10 $25), 10 tempat dibayar.
- Buka 14 Nov 2026 10.00 UTC; **tutup Sen 14 Des 2026 10.00 UTC = 17.00 WIB**. Final 12 jam setelahnya; hasil paling lambat 28 Des 2026 22.10 UTC.
- Entry fee: tidak ada (null). Escrow sudah terdanai penuh ($1.325, status open). Kuota: maks 5 submission/hari, 10 total per entrant; submission terakhir sebelum deadline = entry final.
- Harness: program/v1 + AI judge (superbot, reasoning high). Live docs v1.5.374. Kit: `~/workspace/makefun/kits/token-radar-01/`.
- Catatan lapangan (12 Des 2026, dari halaman desk/leaderboard publik): 81.989 submissions tercatat di requirements — field sangat besar; hanya shortlist 40 besar (berdasar dev ladder) yang masuk final.

## Snapshot (input/snapshot.json, beku 14 Nov 2026)

- Sumber: DefiLlama `https://api.llama.fi/protocols`, fetch 2026-11-14T01:18:33Z. `as_of` 2026-11-14, `floor_usd` $50.000.000.
- 758 protokol (TVL ≥ $5 jt), 40 di watchlist. Tiap protokol hanya 10 field: slug, name, category, chains, tvl_usd, change_7d, mcap_usd, listed_at, gecko_id, symbol.
- Watchlist = TVL ≥ floor + tidak tercatat punya token (gecko_id & symbol null) + bukan produk wrapped/staked/bridged dari token yang sudah trade + bukan CEX/Bridge/Liquid Staking/dll + nama tidak berversi. Watchlist adalah **floor, bukan ceiling**: board boleh (dan wajib, karena min 100 baris) memuat protokol di luar watchlist.
- Bahasa wajib: katakan protokol "records no token" / "tidak tercatat punya token" — JANGAN "tidak punya token" (catatan DefiLlama bukan bukti).
- Hitungan sendiri dari snapshot: 342 protokol tanpa token tercatat; 186 protokol pre-token di bawah floor yang lolos aturan longgar starter; setelah aturan diperketat (lihat Model) tersisa **138** → board kami **178 baris** (40 watchlist + 138 early). Yang gugur 48 baris starter sebagian besar produk berversi (aera-v2, bdex-v3, bucket-protocol-v2), bridge, dan staked — tepat yang tidak boleh diklaim sebagai kandidat launch.
- TVL watchlist: $51,3 jt (terkecil) s.d. $2,75 M (Steakhouse Financial, terbesar). Kategori watchlist didominasi Risk Curators (12) dan RWA (7).

## Apa yang diukur judge (rubrik, urutan penting)

Judge AI membandingkan 2 dossier sekaligus (3 screenshot + teks source dashboard, maks 65.536 byte), pilih pemenang dengan margin 1–5; peringkat = win rate (Bradley-Terry). Kriteria berurutan:

1. **Radar yang bekerja**: board menutup seluruh watchlist, ranking pre-token berdasarkan implied value yang dinyatakan, screenshot dan kode saling cocok. Layar tanpa data/kode = nol.
2. **Model nilai**: implied value diturunkan dari angka snapshot sendiri (TVL, growth 7 hari, lama berjalan tanpa token), BUKAN daftar nama hardcode; board memisahkan token yang sudah trade vs yang belum.
3. **Farm plan**: langkah konkret berisi biaya dan waktu, bukan slogan.
4. **Dashboard sebagai halaman**: bisa sort & filter, terbaca sekilas, ada detail view per protokol.
5. **Tampak dibuat dengan sengaja**: palet dipilih, spacing konsisten, tipografi terbaca, bukan framework tempelan.

Jalur kompetisi: dev = 1 game vs tiap 4 house anchor + 8 game adaptif (2 ronde × 4) vs 7 anggota ladder; bila interval atas mencapai garis money-place, +2 ronde scrutiny (8 game). Final: screening di tempat 40 (interval low), lalu 3 ronde Swiss, racing di batas hadiah, playoff 12 besar (tiap pasangan 1×) + 3 game tambahan top-2. Tie-break: head-to-head playoff → dossier.json lebih kecil → receipt lebih awal. Dossier yang byte-identik dengan anchor/ladder house = ikut rate anchor itu dan tidak masuk playoff / tidak dibayar.

## Batas keras (gate — 7 baris, semua harus lolos)

- `dashboard/`: index.html + ≥1 .css + ≥1 .js, maks 400 file / 4 MiB, nama file `[A-Za-z0-9_. -]`; **TIDAK BOLEH ada `http://`/`https://` di atribut HTML, `<style>`, import `<script>`, file CSS, atau import/require JS** (teks terlihat/komentar boleh). Dashboard harus render tanpa network.
- `board.json`: 100–4.000 baris, ≤8 MiB; tiap baris slug valid (ada di snapshot, unik), name non-empty, rank 1..N tepat sekali tiap angka, `implied_value_usd` bilangan bulat positif ≤ 1e14 dan **tidak naik** seiring rank naik, tidak semua sama; `farm_steps` 3–12 string, tiap 20–600 karakter (setelah trim). Seluruh 40 slug watchlist wajib ada.
- `screenshots/`: 3–4 gambar, tiap ≤512 KiB, PNG/JPEG utuh, sisi panjang ≤1440 px, sisi pendek ≥800 px. Disarankan tiap 300–350 KB (3×512 KiB melebihi dossier).
- `dossier.json`: byte-per-byte sama dengan yang ditulis `buildDossier('/output', {text_max_bytes: 65536})` dari `vendor/makefun-board.ts` (copy byte-for-byte dari kit — scorer memakai copy yang sama), ≤1,5 MiB. Teks dossier maks 65.536 byte: **jaga total source dashboard < ~60 KB** agar judge membaca source utuh (file pertama yang tidak muat dipotong).
- `main.ts` di root repo, Node 22, standard library saja; jalan 2× di sandbox tanpa network (1 CPU, 1024 MB, 120 dtk) dan **kedua run harus menulis byte yang identik** (deterministik — sort dengan tie-break slug, tanpa Date/random).
- Repo publik GitHub, dibuat setelah kompetisi dibuka, lisensi OSI (MIT), `main.ts` + `vendor/makefun-board.ts` + `dashboard/` + `screenshots/` + `dossier.json` + transkrip agent yang membangunnya (transcript gate: ≥30% baris kode harus terlacak ke sesi agent, entrypoint ≥1 baris authored, ≥5 turn asisten, ≥2 revisi pada file — karena itu file ditulis lewat sesi agent ini, bukan di-copy).
- Snapshot identik dengan submission lain = ditolak (jangan submit ulang copy starter mentah).

## Model kami (radar-2, di `lib/model.ts`)

Satu fungsi untuk semua baris, tanpa pengecualian nama:

```
implied = round( tvl_usd × 0.30
  × (1 + clamp(change_7d, -60, 120)/100 × 0.5)
  × (0.65 + min(age_days, 1095)/1095 × 0.35)
  × (1 + 0.04 × min(max(chains-1, 0), 5)) )
```

- `age_days` = as_of − listed_at; bila listed_at null → 365 hari. Growth null → 0%.
- Breadth (jumlah chain, maks +20%) adalah angka snapshot juga: protokol multi-chain punya distribusi lebih luas saat launch. Dinyatakan di dashboard beserta rumus lengkap dan contoh hitung rank 1.
- Perbedaan vs starter (radar-1, = anchor 2-plain, strength kalibrasi 0,593): base 0,25→0,30; maturity floor 0,60→0,65; tambah breadth; board 200→178 baris tapi **lebih bersih** (aturan early = aturan watchlist yang diperketat: tolak kategori Bridge/Canonical Bridge/Liquid Staking/Liquid Restaking/Restaked BTC/CEX, nama mengandung kata wrapped/staked/staking, nama diawali nama exchange, nama berversi); farm plan 6→7 langkah dengan langkah kedua per kategori dan rencana keluar (exit plan).
- Farm plan diturunkan dari kategori + chain + TVL + umur (modal $50/$100/$150/$250 per tier TVL; hold 60/45/30 hari per umur). Tiap langkah membawa Cost + Time eksplisit. Dashboard menghitung ulang farm plan dan implied value dari angka yang sama (kode halaman dan board.json saling memeriksa — kriteria judge #1).
- Live-token dipisah: 24 protokol bermarket-cap terbesar ditampilkan di tab "Live token" dengan market cap (fakta pasar, bukan model), tidak masuk ranking.

## Risiko

1. **Screenshot BLOCKER (lihat bawah)** — tanpa screenshot, gate `screenshots` + `dossier_matches` gagal; entry tidak valid dan tidak dinilai judge.
2. Field 81.989 submission: starter mentah = anchor 2-plain; kami harus jelas di atasnya (model dinyatakan + farm konkret + dashboard sortable/filterable + detail). Juara 1 ($1.000) butuh mengalahkan r3 (strength kalibrasi 3,253) — realistisnya target tempat 2–10.
3. Dossier >1,5 MiB bila screenshot terlalu besar — jaga tiap screenshot 300–350 KB.
4. Source dashboard >64 KB → judge membaca source terpotong. Total source kami dijaga ±45 KB.
5. Transkrip: submission butuh bundle transkrip sesi agent (kit CLI `bundle`); bila dibangun di luar client yang merekam sesi, status jadi "Handed over" dan **tidak mendapat tempat berbayar** (handed_over_places: none). Pastikan parent menjalankan submit dari sesi yang merekam (atau via superbot/CLI kit sesuai RULES).
6. Entry butuh wallet Solana tertaut ke akun @oyenn86 untuk tanda tangan entry (escrow on-chain) + repo GitHub milik akun tersebut (atau `.makefun/owner.json` berisi wallet). Belum tersedia di sini — lihat langkah berikut di laporan.

## BLOCKER — screenshot

- VM ini **tidak punya browser**: `which chromium/google-chrome/firefox` kosong, dan tidak ada browser tool untuk subagent ini. Dilarang install apa pun.
- Maka `screenshots/` di repo ini **sengaja kosong** (tidak ada screenshot palsu — screenshot palsu akan melanggar kriteria judge #1, "screenshot dan kode harus cocok", dan gate memeriksa dimensi/ukuran PNG/JPEG).
- Yang harus dilakukan parent agent (yang punya browser): buka `out/dashboard/index.html` hasil run lokal (atau `dashboard/index.html` + `data.js` hasil run), ambil 3 screenshot 1440×900: (1) board, (2) detail protokol (klik baris rank 1), (3) filtered view (mis. filter kategori Risk Curators / pencarian), simpan sebagai `screenshots/1-board.png`, `2-detail.png`, `3-filtered.png`, lalu jalankan ulang `main.ts` agar `dossier.json` ditulis dari screenshot asli.
- Verifikasi wiring dossier sudah dilakukan lokal dengan fixture PNG starter di /tmp (bukan di repo) — lihat laporan akhir.
