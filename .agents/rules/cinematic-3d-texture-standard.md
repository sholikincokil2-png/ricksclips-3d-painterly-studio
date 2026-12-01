---
trigger: always_on
description: Standar utama produksi video 9:16 3D Sinematik Three.js & Tekstur Prosedural (gaya Titanic 1912 / Burglar 03:00 AM): geometri non-kotak detail terhitung, kubah langit shader gradasi, pencahayaan satu arah biru malam vs kuning hangat, kabut 3 lapis tanpa batang cahaya, Sinar-X interior, HalfFloat Bloom/ACES/Grain, dan alur uji 3 potret sebelum suara.
---

# Standar 3D Sinematik & Tekstur Prosedural (Rule Utama)

Aturan ini menggantikan seluruh rule gaya & pipeline sebelumnya (`Kuwahara 2.5D`, `Compare Ref 12-titik`, dan rule terpisah lainnya). Semua proyek video 3D Three.js vertikal **`9:16`** di studio ini wajib mengikuti standar visual, teknis, dan alur kerja berikut.

---

## 1. Geometri 3D Detail Terhitung (Bukan Bentuk Kotak)
- **Subjek & Arsitektur Organik:** Jangan membangun objek utama hanya dari balok/kotak polos. Gunakan kurva *lofting*, *ExtrudeGeometry* berbevel, dan *InstancedMesh* untuk detail berulang yang bisa dihitung (misal: pelat lambung melengkung, papan *clapboard* horizontal, atap genteng + *dormer* + cerobong, teras bertiang + baluster, jendela berkusen + kisi-kisi, sekoci + *davit*, mobil melengkung berjendela kabin, derek, kabel rig).
- **Anti Vertex Sobek (`Non-Indexed Mesh`):** Saat membentuk gunung es, batu, atau elemen organik pada geometri *non-indexed* seperti `IcosahedronGeometry`, pergeseran vertex wajib memakai **fungsi spasial deterministik murni dari `(x, y, z)`** — dilarang memakai angka acak terpisah per indeks vertex agar sudut tidak terbelah menjadi serpihan melayang.
- **Anti *Z-Fighting* & Bagian Mengambang:**
  - Kaca/kusen jendela eksterior wajib dipasang jelas di depan bidang dinding (`+0.03..0.05` unit).
  - Geladak atau lantai melengkung wajib dihitung mengikuti lebar `halfWidth(u)` dan ketinggian `sheerY(u)` aktual lambung agar tidak tembus atau menyisakan sudut mengambang.

## 2. Tekstur Kanvas Prosedural Kaya + Peta Emissive Menyala
- **Tekstur Kanvas Deterministik:** Buat tekstur prosedural (`CanvasTexture`) memakai **`seededRng`** (berbenih tetap) agar hasil selalu konsisten di setiap frame: papan *clapboard* berbayangan sambungan, genteng sirap bertumpuk, kayu papan berurat, pondasi batu, baja berpaku keling, dan karpet ruangan.
- **Peta Nyala (`emissiveMap`) Khusus Jendela:** Pisahkan tekstur warna (`map`) dan peta nyala (`emissiveMap`) agar cahaya kuning-emas hangat (`#FFB044` / `#FFE19C`) bersinar fokus dari jendela, *porthole*, atau lampu lantai — tanpa membuat dinding luar berubah menjadi putih pucat datar.

## 3. Langit Shader Gradasi, Laut/Tanah Bundar & Pencahayaan Satu Arah
- **Kubah Langit `Shader` Gradasi:** Bungkus adegan memakai bola raksasa (`BackSide`, `fog: false`) dengan gradasi mulus dari horizon biru malam (`#0C203E`) ke dongker tengah (`#040B19`) hingga puncak hampir hitam (`#010308`), halo + cakram bulan purnama, serta **bintang titik bulat halus** (`fract` + jarak radial `smoothstep` sub-sel; dilarang potongan grid `floor` kasar agar bintang tidak berbentuk kotak).
- **Dasar Lingkungan Bundar (`CircleGeometry`):** Gunakan bidang datar melingkar lebar agar garis cakrawala laut atau tanah menyatu mulus ke warna horizon langit di kamera sudut serong tanpa sudut persegi.
- **Cahaya Satu Arah (`Biru Tua Lawan Kuning Hangat`):**
  - Satu `DirectionalLight` bulan dingin (`#9AC4FF`) berbayangan `2048x2048 PCFSoftShadowMap` dari sudut belakang-samping untuk menegaskan sisi terang vs sisi gelap bersiluet tegas.
  - `HemisphereLight` berintensitas rendah agar sisi bayangan tetap gelap dramatis.
  - `PointLight` kuning-emas hangat ditempatkan terfokus hanya di sekitar lampu teras, ruang tamu, atau geladak agar tidak membakar fasad eksterior.
- **Kabut 3 Lapis Seamless (Tanpa Batang Cahaya):** Pakai 3 bidang transparan melayang dengan `ClampToEdgeWrapping` + masker gradien radial elips (`destination-in`) menuju `alpha = 0` di seluruh tepi sehingga tidak pernah memunculkan garis potong lurus.
- **Kanopi Pohon Bebas Garis Gergaji:** Gunakan bentuk mahkota pohon halus beresolusi cukup dengan `castShadow = false` / `receiveShadow = false` pada dedaunan agar tidak terjadi artefak perpotongan bayangan.

## 4. Transisi Kaca Sinar-X & Pemolesan Akhir `HalfFloat`
- **Efek Sinar-X Tembus Pandang:** Siapkan isi interior/sekat dalam ruangan yang utuh dan bermaterial solid di balik dinding/lambung luar. Saat momen penjelasan tiba, dinding luar memudar halus (`opacity -> ~0.14`, `emissive` biru Sinar-X, `depthWrite = false`) disertai garis tepi struktur (`EdgesGeometry`) dan jejak panduan/indikator posisi di lantai, lalu kembali solid bila diperlukan.
- **Post-Processing `HalfFloatType`:** Seluruh adegan dirender ke target `HalfFloat` lalu diproses berurutan:
  1. **Selective Bloom** (`uThresh >= 0.94`) untuk pendar halus di lampu dan sorotan bulan.
  2. **ACES Filmic Tone Mapping** agar sorotan terang tidak pecah.
  3. **Color Split Malam:** dorong bayangan ke **biru malam tua** dan pertahankan area terang pada **kuning-emas hangat**.
  4. **Vignette lembut + Grain Film 24fps** untuk nuansa dokumenter/film klasik.

## 5. Kamera, Zona Aman 9:16, Mesin Deterministik & Alur Kerja
- **Satu Gerak Kamera Halus per Adegan (`Video, Bukan Slide`):** Gunakan lintasan mulus `CatmullRomCurve3` (misal meluncur rendah menembus kabut lalu naik serong hingga objek besar/rumah/kapal tampil **utuh** di sudut serong `9:16`, atau mendekat mengintip ke kaca Sinar-X). Tidak boleh diam kaku atau memakai potongan kasar.
- **100% Deterministik dari Waktu `t`:** Semua posisi, kamera, gelombang shader, asap, kabut, dan cahaya **wajib dihitung murni dari `t`** lewat API `window.MF = { W: 1080, H: 1920, RASIO: '9:16', DURATION, ready, seek(t) }`. Dilarang memakai `Date`, `performance.now`, `setTimeout`, atau `Math.random()` tanpa seed di dalam logika adegan.
- **Tipografi & Zona Aman `9:16` (`1080×1920`):**
  - Judul pembuka besar memakai serif tipis elegan (`Marcellus`) tanpa kotak/plakat di langit gelap atas (>180 px dari atas).
  - Subtitle dan penunjuk memakai sans-serif tebal (`Plus Jakarta Sans`) tanpa kotak; penunjuk wajib berupa **titik bercahaya + garis halus**.
  - Jaga teks & penunjuk di dalam zona aman (hindari **180 px atas, 300 px bawah, 150 px kanan**).
- **Wajib Uji 3 Potret Adegan 1 Sebelum Membuat Suara:**
  1. Cek fakta/alur cerita & kunci palet/kamera/tipografi di `fakta.md` dan `gaya.md`.
  2. Bangun **Adegan 1 pembuka (±8 detik, TANPA suara/kredit TTS dulu)** di folder terisolasi `out/<yyyy-mm-dd>_<slug>/`.
  3. Jalankan server lokal `capture_server.py` (Range HTTP 206), ambil 3 potret di detik berbeda + `lembar.jpg` lewat headless Chrome (`?clean=1`, viewport `540×960`, tunggu `document.fonts.ready` dan dua `requestAnimationFrame`), pastikan **`0` error JS/WebGL/HTTP 404**.
  4. Periksa sendiri ketiga potret + `lembar.jpg` lewat viewer gambar sampai benar-benar mulus, baru serahkan ke user untuk persetujuan sebelum menyusun `naskah.md`, sisa adegan, dan rekaman suara (VO + musik + efek suara di celah jeda).
- **Gaya Komunikasi Agen:** Balas dalam **bahasa Indonesia santai** dengan kalimat pendek, jelaskan secara visual (tanpa menempelkan kode program di chat kecuali diminta eksplisit), dan jelaskan istilah teknis dalam 1 frasa saat pertama muncul.

---

## 6. Hukum Fisika & Kontak Rig Karakter 3D (Wajib via `engine/char_physics.js`)
Setiap proyek yang menampilkan karakter 3D (termasuk Stickman 3D) **wajib** memakai *engine* `char_physics.js` dan mematuhi hukum fisika gerak nyata di bawah ini:
- **Anti-Melayang (`Foot-to-Surface Grounding & 2-Bone Leg IK`):**
  - Hitung ketinggian permukaan pijakan aktual (`getSupportY`: lantai, batu pijakan, atas unit AC, anak tangga, karpet, dudukan sofa/kursi) lalu kunci kedua telapak kaki lewat **IK 2 segmen** dan `autoSeatPelvis` agar pinggul/lutut otomatis menekuk saat jongkok, duduk, atau melangkah — telapak kaki tidak boleh melayang di udara.
  - Wajib sertakan **bayangan kontak (`createContactShadows`)** tepat di bawah tiap telapak kaki yang menyentuh permukaan.
- **Kontak Benda & Anti-Tembus (`Hand-Target Lock & Solid Colliders`):**
  - Saat karakter mendorong sofa/kursi, meraih kusen jendela, memegang penggaris, atau menaruh cangkir, gunakan **IK lengan 2 segmen** yang menempel persis pada koordinat permukaan luar benda target, serta batasi posisi badan memakai *collider* padat (`resolveSolidCollisions`) agar kepala, torso, dan tangan **tidak menembus masuk** ke dalam objek maupun mengambang di udara.
- **Gravitasi, Bobot & Aksi-Reaksi:**
  - Gerakan memanjat/melompat antar-pijakan wajib memakai lintasan gravitasi parabola (`ballisticStep`) dengan fase ancang-ancang tekuk lutut dan serap benturan saat mendarat.
  - Benda yang didorong hanya ikut bergeser selama tangan menempel erat di permukaan benda dan kaki belakang bertumpu kuat di lantai.
- **Gerbang Verifikasi Fisik:** Sebelum menyerahkan hasil ke user, wajib periksa potret & lembar uji gerak pada momen melangkah, memanjat, mendorong properti, berjongkok, dan duduk — pastikan nol celah melayang dan nol objek tertembus.

---

## 7. Ekspresi Wajah Dinamis & Akting Tubuh Manusiawi (Anti-Kaku)
Karakter 3D (termasuk Stickman 3D yang dibangun lewat `STUDIO_FX.buildStickman3D` di `engine/scene_fx.js` dan dikendalikan `engine/char_physics.js`) tidak boleh diam kaku seperti patung:
- **Pergantian Ekspresi Wajah & Kedipan Alami:** Siapkan variasi tekstur wajah prosedural per emosi (misal: mengendap, melirik kiri/kanan, mengejan mendorong, terkejut, tersenyum, curiga, berkedip) yang berganti deterministik mengikuti alur cerita setiap `0.3–0.8 detik`, ditambah kedipan mata berkala agar karakter terasa hidup.
- **Akting Tubuh Mikro & Antisipasi:** Tambahkan napas halus pada torso, miring kepala (*head tilt/glance*) yang mengikuti arah perhatian sebelum tangan/kaki bergerak, ayunan bahu dan siku berlawanan saat berjalan, serta tekukan lutut dan condong badan (*weight shift*) saat mendorong, mengangkat, atau bereaksi.
- **Proporsional & Terbaca di `9:16`:** Pastikan siluet wajah, arah pandang mata, dan gestur tangan terbaca jelas pada layar ponsel vertikal tanpa terpotong tepi frame.

## 8. Kamera Zero-Cut Continuous (Satu Pengambilan Gambar Mulus)
Setiap proyek dan topik di studio ini **wajib** memakai satu gerak kamera sinematik sinambung (*zero hard cuts*) dari awal hingga akhir cerita:
- **Dunia Multi-Ruang Terhubung Portal:** Bangun eksterior dan seluruh ruangan interior (misal halaman, jendela, ruang tamu, dapur, kamar mandi, lorong) dalam satu koordinat ruang 3D menyatu dengan bukaan jendela, pintu, atau lorong nyata sehingga kamera dapat meluncur menembus antar-ruang secara fisik tanpa potongan kasar (*cut*) maupun teleportasi.
- **Evaluasi Kurva C1 Wajib via `STUDIO_FX.evalZeroCutCamera`:** Gunakan `STUDIO_FX.evalZeroCutCamera(waypoints, t)` dari `engine/scene_fx.js` (interpolasi Hermite/Catmull-Rom C1 untuk posisi, target pandang, `fov`, dan `roll`) agar kecepatan dan arah gerak kamera tetap mulus melewati setiap titik kunci antar-ruangan tanpa patah atau menyentak.
- **Komposisi & Anti-Tembus Dinding:** Uji seluruh lintasan kamera agar tidak menembus tembok solid, tidak kehilangan subjek utama, serta menjaga ritme lambat saat momen komedi/reaksi dan meluncur lincah saat berpindah ruang.

## 9. Sinkronisasi Audio, SFX, Tipografi Zona Aman & Gerbang QA
- **Sinkronisasi Narasi, SFX & Subtitel per Kata:** Ikat teks subtitel, ketukan narasi (VO), musik latar, dan efek suara (*SFX*: langkah kaki, gesekan sofa, decit jendela, detak jam, reaksi) langsung ke garis waktu deterministik `t` yang sama dengan `window.MF.seek(t)` — setiap aksi visual penting wajib memiliki bunyi dan jeda napas yang selaras.
- **Tipografi Zona Aman `9:16` (`1080×1920`):** Gunakan judul/subtitel berkontras tinggi dengan *outline*/bayangan halus tanpa kotak menutupi subjek, dan jaga seluruh elemen teks di dalam zona aman (hindari **180 px atas, 300 px bawah, 150 px kanan**).
- **Standar Mesin Bersama:** Gunakan modul inti `engine/scene_fx.js` (`STUDIO_FX`: tekstur prosedural, langit shader, komposer `HalfFloat`, builder Stickman 3D, dan kamera *zero-cut*) bersama `engine/char_physics.js` (`CHAR_PHYSICS`: *grounding*, 2-Bone IK, bayangan kontak, dan *collider* padat) di setiap proyek baru.
- **Gerbang QA Headless & Verifikasi Multi-Frame:** Sebelum finalisasi atau *render* akhir, wajib jalankan uji sintaks (`node --check`), buka adegan di headless Chrome (`?clean=1`, `540×960`), pastikan **nol error JS/WebGL/404**, lalu periksa lembar potret multi-frame (*contact sheet*) di setiap transisi ruang dan interaksi karakter untuk memastikan tidak ada hard cut, objek tertembus, kaki melayang, maupun teks keluar zona aman.
