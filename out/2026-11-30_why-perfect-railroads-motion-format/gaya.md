# Gaya: RicksClips Ngarai 2.5D Painterly (Racikan × Motion Format)
- **Dasar Teknis:** Three.js WebGL2 (3D base berlapis tekstur & bayangan matahari) + Karakter 2D cel/flipbook 60fps/12fps + GLSL Depth/Normal Outline + Anisotropic Kuwahara + Camera-Velocity Motion Blur (`MF.seek(t)` deterministik).
- **Kamera:** Perspektif 46–50° zero-cut kontinu (dolly rel rendah → whip-pan orbit 180° → terbang melintasi jurang ngarai → menukik ke balok kayu); selalu bergerak, tidak pernah diam.
- **Cahaya & Atmosfer:** Matahari hangat cerah dari kiri-atas melempar bayangan tajam-lembut (`PCFSoftShadowMap`), bayangan tint biru-ungu dingin + kabut biru pekat di dasar jurang (`#1A4DB8`).
- **Palet Hex:** Ngarai terakota `#D85C32` & `#F29A4B` · Langit & jurang biru kobalt `#58A4F8` / `#1A4DB8` · Kerikil & kayu `#B88A5E` · Aksen baju insinyur `#1D9A78` · Emas/percikan `#FFAA32` · Tinta `#161214`.
- **Bahan & Tekstur:** Lapisan batu ngarai erosi + bump map, kerikil ballast, bantalan kayu berserat, rel baja mengilap, rangka baja jembatan kembar.
- **Tipografi & Zona Aman 9:16:** Font tebal `Impact / Arial Black` (teks utama) + `Consolas / Monospace` (label penunjuk `39 FT`), semua elemen penting berada di dalam zona aman (hindari `180px` atas, `300px` bawah, `150px` kanan pada `1080×1920`), tanpa kotak kaku di belakang teks.
- **Tanda Tangan Gerak:** Whip-pan orbit cepat melewati sisi kereta dengan *motion blur* arah gerak, menyambung mulus ke sapuan kamera melintasi jurang tanpa cut.
- **Suara (Langkah 5 nanti):** Narasi storytelling cepat + SFX gergaji, peluit kereta, whoosh transisi di celah jeda VO.
- **Pembeda Proyek:** Versi arsitektur Motion Format deterministik (`MF.seek(t)`) untuk adegan uji pembuka 8 detik sebelum masuk tahap naskah & suara.
