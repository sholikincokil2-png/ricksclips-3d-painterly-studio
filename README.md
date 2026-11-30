# RicksClips3000 Style — 2.5D Hybrid & Blender 5.1 Studio

Studio produksi animasi vertikal **9:16 (`@RicksClips3000` style)** dengan dua jalur kerja:
1. **Three.js 2.5D Hybrid + GLSL Painterly Shader *(Direkomendasikan — Lokal, 0 GPU Cloud, 60fps)*:**
   Dunia 3D PBR + bayangan lembut + kabut atmosfer di Three.js yang dilapisi langsung oleh **shader GLSL Kuwahara Painterly + Sobel Ink + Paper Grain** (`painterly_shader.js`), dipadukan dengan **karakter 2D Hand-Drawn Flipbook 12fps** (*rubber-hose* + *smear frame* + ganti ekspresi cepat).
2. **Blender 5.1.2 + Google Colab GPU:**
   Pipeline otomatis membuat scene `.blend` kontinu lengkap dengan 15-Gate Zero-Render QA (`engine/`) untuk dirender Cycles GPU di Google Colab (`out/colab_upload/`).

---

## Struktur Folder Proyek

- `AGENTS.md` — Aturan arsitektur studio & hierarki agen spesialis.
- `.agents/agents/` — Spesifikasi peran agen (`00-leader-director` sampai `07-visual-qa-judge`).
- `skills/ricksclips-threejs/SKILL.md` — Blueprint resmi pipeline **Three.js 2.5D + Painterly Shader**.
- `skills/ricksclips-blender/` — Panduan teknis & `STYLE_BIBLE.md` untuk pipeline Blender 5.1 + Colab.
- `engine/` — Modul Python Blender 5.1 (`character_rig.py`, `world_primitives.py`, `procedural_textures.py`, `camera_and_lighting.py`, `qa_auditor.py`, `colab_packager.py`, dll.).
- `episodes/` — Folder per episode Blender (`00_planning/`, `build_*.py`, `captions.ass`).
- `out/` — Output episode HTML Three.js siap putar (`index.html`, `world_sets.js`, `sprites_2d.js`, `painterly_shader.js`, `timeline_director.js`, `audio_data.js`).

---

## Cara Menggunakan Proyek Ini

### A. Memutar Hasil Episode Three.js (Langsung di Browser)
1. Buka langsung file `index.html` di folder episode (misalnya `out/2026-11-29_samurai-flying-thunder_threejs/index.html`) dengan **double-click** di Windows Explorer (bekerja 100% offline via `file://`).
2. Atau jalankan server lokal jika ingin akses lewat `http://127.0.0.1:8766`:
   ```powershell
   python "out\2026-11-29_samurai-flying-thunder_threejs\capture_server.py"
   ```
3. **Kontrol di Player:**
   - `Space` / **Play**: Putar animasi sinkron dengan VO & caption.
   - **Shader: Painterly / Raw 3D**: Bandingkan tampilan dengan & tanpa shader lukisan GLSL.
   - **Compare Ref**: Putar video referensi asli berdampingan 1:1.
   - **Free 3D Cam (`F`)**: Putar & zoom kamera bebas di dunia 3D.

### B. Membuat Episode Three.js Baru (12 Detik Preview Pertama)
1. Jalankan scaffold otomatis (membuat folder terisolasi `out/<tgl>_<slug>_threejs/`, menyalin `three.min.js`, `pp/`, `painterly_shader.js`, `capture_server.py`, dan jika memakai `--ref-url` otomatis memotong 12 detik awal, mengekstrak frame 2fps + audio `audio_data.js`):
   ```powershell
   python engine/new_threejs_episode.py --topic "Judul Episode" --duration 12 --ref-url "https://www.youtube.com/shorts/..."
   ```
2. Jika tanpa video referensi (ide orisinal), pakai `--audio path/ke/vo.mp3` atau tanpa `--ref-url`, lalu lengkapi `textures_and_rig.js`, `sprites_2d.js`, `world_sets.js`, `timeline_director.js`, dan `index.html` mengikuti `skills/ricksclips-threejs/SKILL.md`.
3. Jalankan `capture_server.py --dir "out\<episode>"` dan verifikasi screenshot di browser dalam mode **Shader: Painterly** (0 console error).

### C. Membuat Episode Blender + Colab (Opsional)
1. Buat folder episode baru & dokumen perencanaan:
   ```powershell
   python engine/new_episode.py --topic "Judul Topik Kamu"
   ```
2. Build `.blend` & cek 15-Gate Zero-Render QA secara lokal (tanpa render lokal):
   ```powershell
   & "C:\Program Files\Blender Foundation\Blender 5.1\blender.exe" -b --python-exit-code 1 -P "episodes\<slug>\build_<slug>.py"
   ```

---

## Contoh Prompt Siap Pakai

### 1. Membuat Episode Three.js Baru (Dari Ide Bebas — 12 Detik Preview Dulu)
> `Buatkan preview HTML 12 detik pertama dengan gaya Three.js 2.5D Hybrid + Live GLSL Painterly Shader (sesuai AGENTS.md dan skills/ricksclips-threejs/SKILL.md). Topik: "Kenapa Tentara Romawi Pakai Sandal Berpaku". Scaffold lewat engine/new_threejs_episode.py, buat dunia 3D PBR kontinu (kamp Romawi -> jalan batu licin -> adegan komedi terpeleset), karakter 2D flipbook 12fps dengan ekspresi ganti tiap 0.3-0.5 detik, kamera zoom/shake interaktif, Shader: Painterly aktif default, dan verifikasi screenshot semua adegan di browser.`

### 2. Meniru Video Referensi YouTube
> `Pelajari 12 detik awal video ini: <URL YouTube Shorts>. Jalankan python engine/new_threejs_episode.py --topic "<Slug>" --duration 12 --ref-url "<URL YouTube Shorts>" untuk ekstrak frame 2fps dan audio_data.js aslinya, lalu bangun ulang menggunakan Three.js 3D Base + karakter 2D flipbook 12fps + GLSL Painterly Shader (Shader: Painterly default) dalam bentuk HTML siap putar. Cek semua adegan di browser sampai mirip.`

### 3. Revisi Cepat Adegan / Kamera / Ekspresi
> `Di episode Three.js barusan, pada detik 03.00 sampai 05.00 kameranya terlalu dekat dan ekspresi karakter kurang panik. Tarik kamera sedikit lebih lebar agar lingkungan belakang terlihat, tambahkan keringat dingin + garis kejut komik + camera shake saat bom dilempar, lalu screenshot ulang detik 03.50 untuk verifikasi.`

### 4. Membuat Episode Blender 5.1 untuk Render Google Colab
> `Buatkan episode baru di Blender 5.1 untuk topik "<Topik>" mengikuti AGENTS.md. Siapkan 00_planning/ dan skrip VO ElevenLabs dulu, lalu build scene 3D kontinu dengan 15-Gate QA lulus dan stage ke out/colab_upload/ khusus untuk test 8 detik awal di Colab.`

---

## Catatan Keamanan Git
File sensitif dan media besar (`apikey.txt`, `.env*`, `*.blend`, `*.mp4`, `*.png`, `*.jpg`, `*.wav`, `*.dll`, `tools/`, `ref_watch/`, `ebsynth_work/`) otomatis diabaikan oleh `.gitignore` agar tidak pernah ikut ter-upload ke GitHub.
