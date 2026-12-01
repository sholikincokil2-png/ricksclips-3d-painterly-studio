# Studio Instructions (`GEMINI.md`)

Ikuti sepenuhnya rule aktif di `.agents/rules/cinematic-3d-texture-standard.md`:
1. Bangun seluruh adegan 3D vertikal **`9:16`** dengan pipeline **Three.js 3D Sinematik & Tekstur Prosedural** (kubah langit `shader` gradasi berbintang bulat, tekstur kanvas PBR + `emissiveMap`, cahaya satu arah biru malam vs kuning hangat, kabut 3 lapis tanpa batang cahaya, kaca Sinar-X interior, serta post-processing `HalfFloat` Bloom + ACES + Vignette + Grain 24fps).
2. Selalu bangun **Adegan 1 pembuka (±8 detik, tanpa suara dulu)** di folder terisolasi `out/<yyyy-mm-dd>_<slug>/`, verifikasi 3 potret + `lembar.jpg` via `capture_server.py` (`0` error JS/WebGL), dan minta persetujuan visual sebelum membuat naskah penuh & suara.
