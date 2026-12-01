# Studio 3D Sinematik `9:16` (`AGENTS.md`)

Rule aktif utama berada di `.agents/rules/cinematic-3d-texture-standard.md`.

## Ringkasan Aturan Wajib
1. **Standar Visual Utama:** Three.js WebGL2 **3D Sinematik & Tekstur Prosedural** — geometri detail terhitung (non-kotak), kubah langit `shader` gradasi biru dongker malam ke hitam dengan bintang bulat halus + bulan, tekstur kanvas prosedural PBR + `emissiveMap`, pencahayaan satu arah biru malam vs kuning hangat, kabut 3 lapis bertepi halus (tanpa batang cahaya), efek kaca Sinar-X interior, dan post-processing `HalfFloat` (Bloom, ACES, Color Split, Vignette, Grain 24fps).
2. **Alur Kerja Terurut:** Cek fakta/cerita (`fakta.md`) → kunci gaya (`gaya.md`) → bangun **Adegan 1 pembuka (±8 detik, tanpa suara dulu)** → uji & periksa visual **3 potret + `lembar.jpg`** (`0` error JS/WebGL/HTTP) → tunggu persetujuan user sebelum menulis naskah penuh (`naskah.md`), adegan lanjutan, dan membuat suara (VO/musik/SFX).
3. **Mesin Deterministik & Zona Aman `9:16`:** Semua animasi murni dari waktu `t` (`window.MF.seek(t)`), bebas `Date` / RNG tanpa seed. Jaga seluruh judul serif tipis, subtitle tanpa kotak, dan label titik bercahaya + garis di dalam zona aman `1080×1920` (hindari `180px` atas, `300px` bawah, `150px` kanan).
4. **Folder Terisolasi:** Selalu buat folder baru di `out/<yyyy-mm-dd>_<slug>/` untuk setiap proyek tanpa menimpa proyek sebelumnya.
