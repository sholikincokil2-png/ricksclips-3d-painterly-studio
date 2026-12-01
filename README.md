# RicksClips 3D Sinematik Studio (`9:16` Zero-Cut & Physics IK)

Studio produksi video animasi vertikal **`9:16` (`1080×1920`, 24fps)** berbasis **Three.js WebGL2 3D Sinematik + Tekstur Prosedural PBR**, dilengkapi *engine* fisika karakter **2-Bone IK anti-melayang** (`engine/char_physics.js`), *post-processing* **`HalfFloat` Bloom + ACES + Vignette + Grain**, akting ekspresi wajah dinamis, dan kamera **Zero-Cut Continuous** tanpa potongan kasar.

Aturan wajib studio terkunci di [`.agents/rules/cinematic-3d-texture-standard.md`](.agents/rules/cinematic-3d-texture-standard.md) dan diringkas di [`AGENTS.md`](AGENTS.md).

---

## Arsitektur & File Utama Studio

- [`AGENTS.md`](AGENTS.md) & [`.agents/rules/cinematic-3d-texture-standard.md`](.agents/rules/cinematic-3d-texture-standard.md) — Standar wajib visual 3D, hukum fisika rig, ekspresi dinamis, kamera *zero-cut*, zona aman `9:16`, dan gerbang QA.
- [`engine/char_physics.js`](engine/char_physics.js) (`window.CHAR_PHYSICS`) — Engine fisika & kontak rig karakter 3D:
  - `getSupportY(x, z, surfaces, maxClimbY)` — hitung elevasi pijakan aktual (lantai, batu, unit AC, tangga, sofa).
  - `resolveSolidCollisions(pos, bodyRadius, colliders)` — cegah badan/kepala menembus dinding atau furnitur.
  - `ballisticStep(u, yStart, yEnd, arcHeight)` — lintasan lompat/memanjat bergravitasi.
  - `solveTwoBoneIK(...)` & `autoSeatPelvis(...)` — IK 2 segmen lengan & kaki agar telapak kaki menapak pas di permukaan (anti-melayang) dan tangan menyentuh permukaan benda target.
  - `keepFootLevel(...)` & `createContactShadows(scene)` — telapak kaki sejajar pijakan + bayangan kontak lembut di lantai.
- [`engine/scene_fx.js`](engine/scene_fx.js) (`window.STUDIO_FX`) — Engine visual sinematik & kamera *zero-cut*:
  - `seededRng`, `makeCanvasTex`, `createClapboardTex`, `createWallpaperTex`, `createHardwoodTex`, `createRugTex`, `createCheckeredTileTex`, `createRulerTex` — generator tekstur kanvas prosedural deterministik (`emissiveMap` & PBR).
  - `createCinematicSky(...)` — kubah langit shader gradasi berbintang bulat halus + bulan.
  - `createCinematicComposer(...)` — pipeline *post-processing* `HalfFloat` (Selective Bloom, ACES Filmic, Color Split malam/siang, Vignette, Grain film 24fps).
  - `buildStickman3D(...)` — builder Stickman 3D bervolume siap animasi IK & ganti tekstur wajah.
  - `evalZeroCutCamera(waypoints, t)` — interpolator Hermite/Catmull-Rom C1 kontinu untuk kamera *zero-cut* antar-ruang (`pos`, `tgt`, `fov`, `roll`).
- [`out/`](out/) — Folder episode siap putar & render per tanggal/slug (`out/<yyyy-mm-dd>_<slug>/`), misalnya [`out/2026-11-30_burglar-ricksclip-3d/`](out/2026-11-30_burglar-ricksclip-3d/).

---

## Cara Memutar Episode yang Sudah Ada

1. Jalankan server HTTP lokal (mendukung HTTP `206 Partial Content` untuk audio/video):
   ```powershell
   python "out\2026-11-30_burglar-ricksclip-3d\capture_server.py" --dir "out\2026-11-30_burglar-ricksclip-3d" --port 8770
   ```
2. Buka `http://127.0.0.1:8770/index.html` di browser, atau tekan **`Space`** / tombol **Play** untuk memutar animasi sinkron dengan audio & subtitel.
3. Mode *headless* / screenshot QA memakai query `?clean=1` (menyembunyikan bilah kontrol dan merender bingkai murni `9:16` lewat API `window.MF.seek(t)`).

---

## Cara Pemakaian Proyek Ini untuk Topik Berbeda (Apa Saja yang Harus Diisi)

Setiap membuat video topik baru (sejarah, komedi, sains, cerita pendek, atau adaptasi klip), **jangan menimpa episode lama**. Buat folder baru di `out/<yyyy-mm-dd>_<slug>/` dengan menyalin file inti (`engine/char_physics.js`, `engine/scene_fx.js`, `three.min.js`, `capture_server.py`), lalu **isi 5 bagian wajib berikut**:

### 1. Isi `fakta.md` — Riset Cerita, Adegan & Daftar Interaksi
Isi data cerita dan struktur fisik sebelum menulis kode 3D:
- **Topik & Premis Cerita:** Judul singkat, pesan utama, serta durasi target (misal `8.5s` untuk Adegan 1 pembuka, lalu `45–60s` penuh).
- **Sumber Referensi / Fakta (opsional jika adaptasi/sejarah):** Link referensi atau poin fakta kunci yang harus akurat.
- **Breakdown Beat per Detik (`t_awal – t_akhir`):** Urutan aksi, posisi kamera, emosi karakter, dan titik masuk transisi *zero-cut*.
- **Peta Ruang Terhubung Portal:** Daftar ruangan/lokasi yang menyatu dalam satu koordinat 3D beserta bukaan pintunya (misal: `Halaman -> Jendela -> Ruang Tamu -> Lorong -> Dapur`) agar tidak pernah ada *hard cut*.
- **Daftar Karakter & Properti Interaktif:** Nama karakter (Stickman 3D / hewan / figur khusus), warna/atribut pembeda (topi, kaus, kacamata, alat), dan properti yang disentuh/didorong/dinaiki.

### 2. Isi `gaya.md` — Palet Warna, Cahaya, Tipografi & Audio
Kunci identitas visual agar konsisten dari detik pertama sampai akhir:
- **Mood Waktu & Palet Warna:** Warna langit gradasi (malam biru dongker vs fajar/siang hangat), warna aksen lampu hangat, dan material dominan ruangan.
- **Material & Tekstur Prosedural:** Daftar tekstur dari `STUDIO_FX` atau kanvas kustom (`seededRng`) beserta elemen mana yang memakai `emissiveMap` menyala.
- **Daftar Ekspresi Wajah per Emosi:** Minimal 5–8 tekstur wajah dinamis yang bergantian (misal: `diam_waspada`, `lirik_kiri`, `lirik_kanan`, `kedip`, `mengejan`, `kaget`, `senyum_puas`, `curiga`) + durasi gantinya (`0.3–0.8s`).
- **Tipografi & Zona Aman `9:16`:** Font judul (`Marcellus` tanpa kotak), font caption (`Plus Jakarta Sans` tebal bersih dengan bayangan), dan batas aman (`>180px` atas, `>300px` bawah, `>150px` kanan).
- **Rencana Audio (`VO`, Musik, SFX):** Apakah memakai audio referensi, rekaman VO/TTS (`naskah.md`), musik latar, dan efek suara aksi (*langkah kaki, gesekan benda, decit pintu*). *(Catatan: dibuat setelah Adegan 1 lulus uji 3 potret.)*

### 3. Isi File Dunia & Rig 3D (`<slug>_rooms.js` & `<slug>_scene.js`)
Bangun geometri, fisika, dan akting yang seluruhnya dihitung deterministik dari waktu `t`:
- **Geometri Detail & Tekstur `STUDIO_FX`:** Bangun arsitektur non-kotak (`ExtrudeGeometry` berbevel, *lofting*, `InstancedMesh`), kubah langit `STUDIO_FX.createCinematicSky`, serta post-processing `STUDIO_FX.createCinematicComposer`.
- **Daftar Surface Pijakan (`surfaces`) & Collider Padat (`colliders`):**
  - Isi `{ minX, maxX, minZ, maxZ, topY }` untuk setiap lantai, anak tangga, batu, kursi, atau pijakan memanjat supaya `CHAR_PHYSICS.getSupportY` mengunci kaki tepat di permukaan.
  - Isi `{ minX, maxX, minZ, maxZ, minY, maxY }` untuk tembok, meja, sofa, atau lemari supaya `CHAR_PHYSICS.resolveSolidCollisions` mencegah karakter menembus objek.
- **Rig Karakter & Target IK per Beat (`t`):**
  - Buat karakter lewat `STUDIO_FX.buildStickman3D(...)` dan bayangan telapak lewat `CHAR_PHYSICS.createContactShadows(scene)`.
  - Pada fungsi `update(t)`, isi koordinat target kaki (`footTargetL`, `footTargetR`), target tangan menyentuh objek (`handTargetL`, `handTargetR`), panggil `CHAR_PHYSICS.autoSeatPelvis`, `CHAR_PHYSICS.solveTwoBoneIK`, `CHAR_PHYSICS.keepFootLevel`, serta ganti `faceTex` + gerak mikro (napas dada, *head tilt*) tiap `0.3–0.8s`.

### 4. Isi `index.html` — Kontrak `window.MF`, Kamera Zero-Cut & Subtitel
Isi pengarah utama agar player interaktif dan renderer headless bekerja deterministik:
- **Konstanta Episode & API `window.MF`:**
  ```js
  window.MF = { W: 1080, H: 1920, RASIO: '9:16', DURATION: <detik_total>, ready: true, seek(t) { ... } };
  ```
- **Array Waypoints Kamera Zero-Cut (`CAM_WAYPOINTS`):** Isi daftar `{ t, pos: [x,y,z], tgt: [x,y,z], fov, roll, hold, label }` untuk dievaluasi lewat `STUDIO_FX.evalZeroCutCamera(CAM_WAYPOINTS, t)`. Pastikan setiap perpindahan antar-ruang meluncur mulus melewati jendela/pintu/lorong terbuka (tidak menabrak dinding).
- **Array Subtitel & Sinkronisasi Audio (`CAPTIONS`):** Isi `{ start, end, text, highlight }` sesuai ketukan suara, pastikan tampil di dalam zona aman `9:16`.
- **Sinkronisasi Audio Player:** Arahkan path file audio di `assets/audio/...` (musik/VO/SFX) dan ikat ke `seek(t)` saat playback.

### 5. Isi `naskah.md` & `assets/audio/` *(Setelah Persetujuan Adegan 1)*
- Hanya ditulis dan dirender setelah **Adegan 1 (±8 detik awal, tanpa suara)** lulus uji headless Chrome (**`0` error JS/WebGL/404**), lolos audit **3 potret + `lembar.jpg`**, dan disetujui.
- Berisi teks narasi final bertanda jeda napas, cue SFX per detik aksi, dan campuran audio final yang disinkronkan ke durasi penuh `window.MF.DURATION`.

---

## Alur Kerja & Prompt Siap Pakai per Fase (Hemat Token)

Agar konteks tetap ringan dan bebas bug visual, jalankan topik baru dalam 4 fase terpisah:

### Fase 1 — Riset & Bangun Adegan 1 (8–10 Detik Pembuka, Tanpa Suara)
> `Baca .agents/rules/cinematic-3d-texture-standard.md, engine/char_physics.js, dan engine/scene_fx.js. Saya ingin membuat video 3D Sinematik 9:16 bertopik "<JUDUL TOPIK>". Buat folder terisolasi baru out/<YYYY-MM-DD>_<SLUG>/ (copy char_physics.js, scene_fx.js, three.min.js, capture_server.py). Isi fakta.md dan gaya.md (daftar adegan terhubung zero-cut, surface pijakan, collider, karakter, dan bank ekspresi wajah). Lalu bangun HANYA Adegan 1 pembuka (0–8.5 detik, TANPA audio/VO dulu) memakai STUDIO_FX + CHAR_PHYSICS, lalu verifikasi node --check.`

### Fase 2 — Audit Koordinat Script & Uji 3 Potret Adegan 1
> `Jalankan capture_server.py untuk proyek out/<YYYY-MM-DD>_<SLUG>/, lalu jalankan 1 script headless Chrome (?clean=1, 540x960) untuk: (1) cek 0 error JS/WebGL/404, (2) cetak jarak kaki ke pijakan (gapY), penetrasi collider, dan jangkauan IK tangan di tiap pose penting, (3) ambil 3 potret + lembar_acting.jpg. Periksa hasilnya secara visual sampai nol kaki melayang, nol tembus objek, dan ekspresi hidup, lalu tampilkan ke saya untuk disetujui.`

### Fase 3 — Lengkapi Dunia Zero-Cut, Durasi Penuh & Audio
> `Adegan 1 disetujui! Lanjutkan sisa durasi penuh topik "<JUDUL TOPIK>" di out/<YYYY-MM-DD>_<SLUG>/ sampai selesai: tulis naskah.md, bangun sisa ruangan terhubung portal untuk kamera zero-cut (STUDIO_FX.evalZeroCutCamera), lengkapi akting fisik CHAR_PHYSICS & ganti ekspresi seluruh karakter, siapkan audio + SFX sinkron ke window.MF.seek(t), dan pasang caption zona aman 9:16. Jangan lupa verifikasi 0 error.`

### Fase 4 — Audit Multi-Frame Penuh & Render Final MP4 (`1080×1920 @ 24fps`)
> `Audit semua beat penting proyek out/<YYYY-MM-DD>_<SLUG>/ ke dalam lembar_full.jpg lewat headless Chrome, perbaiki jika ada framing terpotong atau objek menembus, lalu render video final 1080x1920 24fps H.264 + audio AAC menjadi <SLUG>_final.mp4 menggunakan GPU ANGLE D3D11 dan verifikasi lewat ffprobe.`

---

## Catatan Keamanan Git

File sensitif, folder riset vendor, cache frame/potret, serta file media biner besar (`apikey.txt`, `.env*`, `vendor/`, `*.blend`, `*.mp4`, `*.png`, `*.jpg`, `*.mp3`, `*.wav`, `tools/`, `ref_watch/`, `ref_2fps/`, `.potret/`, `.potret_full/`, `.render_frames/`) otomatis diabaikan oleh [`.gitignore`](.gitignore) agar repositori tetap bersih dan ringan saat didorong ke GitHub.
