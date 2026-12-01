// Motion Format × RicksClips — Gambar Uji Adegan 1 (0.00s - 8.00s, Tanpa Suara)
// 100% deterministik dari parameter waktu `t` (tanpa Date / performance.now / unseeded Math.random)

(function () {
  const DURATION = 8.00;
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function smoothstep(a, b, x) {
    const u = clamp((x - a) / (b - a || 1), 0, 1);
    return u * u * (3 - 2 * u);
  }
  function easeInOutCubic(x) {
    const u = clamp(x, 0, 1);
    return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  }
  // Seeded smooth value noise `nz(t, seed)` ala Motion Format untuk goyang kamera hidup (-1..1)
  function hash1(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }
  function nz(t, seed = 1) {
    const p = t + seed * 17.3;
    const i = Math.floor(p);
    const f = p - i;
    const u = f * f * (3 - 2 * f);
    return lerp(hash1(i), hash1(i + 1), u) * 2.0 - 1.0;
  }

  const SHOTS = [
    { start: 0.00, end: 1.90, name: '1A: Gergaji Celah Rel (Hook 0-2s)', color: '#E0643C' },
    { start: 1.90, end: 3.55, name: '1B: Whip-Pan & Kereta Melintas', color: '#4B8CE8' },
    { start: 3.55, end: 6.75, name: '1C: Jurang Kobalt & Jembatan Kembar', color: '#2960B8' },
    { start: 6.75, end: 8.00, name: '1D: Pekerja di Balok Jurang', color: '#D98838' }
  ];

  function createDirector(scene, camera) {
    const world = window.RC_WORLDS.buildUnifiedWorld();
    scene.add(world.group);

    const { createYoungEngineer2D, createWorker2D } = window.RC_2D;

    const trackEngineer = createYoungEngineer2D();
    trackEngineer.root.position.set(-1.12, 0.02, 1.65);
    world.group.add(trackEngineer.root);

    const beamWorker = createWorker2D('#8B5232', '#5C442E');
    beamWorker.root.scale.setScalar(0.84);
    beamWorker.root.position.set(-0.2, -1.63, 38.6);
    world.group.add(beamWorker.root);

    let charFps = 60;
    function setCharFps(fps) { charFps = fps; }

    const camPos = new THREE.Vector3();
    const camTarget = new THREE.Vector3();
    const projVec = new THREE.Vector3();

    function evaluate(t, useOrbitOverride = false) {
      const fAnim = (charFps >= 60) ? (Math.floor(t * 60) / 5.0) : Math.floor(t * 12);
      if (window.RC_2D && window.RC_2D.setBoilTime) window.RC_2D.setBoilTime(t);

      let camFov = 48;
      let camRoll = 0;

      // Langit biru cerah -> kabut biru kobalt dalam di atas ngarai
      const inAbyss = smoothstep(3.2, 4.4, t);
      const bgColor = new THREE.Color(
        lerp(0.36, 0.14, inAbyss),
        lerp(0.64, 0.36, inAbyss),
        lerp(0.95, 0.80, inAbyss)
      );
      scene.background = bgColor;
      scene.fog = new THREE.FogExp2(bgColor.getHex(), lerp(0.0022, 0.011, inAbyss));

      // Animasi Lokomotif, Asap & Percikan Gergaji (murni fungsi dari t)
      if (t < 1.90) {
        world.loco.group.position.set(0, 0.24, lerp(-14.8, -11.4, t / 1.90));
        trackEngineer.root.position.set(-1.12, 0.02, 1.65);
        trackEngineer.root.rotation.y = 0.0;
        const expr = t < 0.65 ? 'focused' : (t < 1.25 ? 'happy_squint' : 'smirk');
        trackEngineer.drawPose('sawing_crouch', fAnim, expr, 0.35);
      } else if (t < 3.55) {
        const u = smoothstep(1.90, 3.55, t);
        // Kereta melesat melewati sisi kiri Engineer (t = 2.4..3.5s) -> tepat di samping kiri frame ref_006-007!
        world.loco.group.position.set(0, 0.24, lerp(-6.5, 11.5, u));
        trackEngineer.root.position.set(-1.42, 0.02, 4.6);
        trackEngineer.root.rotation.y = Math.PI;
        trackEngineer.drawPose('standing', fAnim, t > 2.65 ? 'annoyed_wince' : 'focused', 0.2);
      } else {
        world.loco.group.position.set(0, 0.24, -14.0);
        if (!trackEngineer.lastKey) trackEngineer.drawPose('standing', fAnim, 'focused', 0);
      }

      const locoPos = world.loco.group.position;
      world.smokePuffs.forEach((sp, i) => {
        const cycle = ((t * 0.9 + i / 14) % 1);
        sp.position.set(
          locoPos.x + Math.sin(t * 2 + i) * 0.25,
          locoPos.y + 2.8 + cycle * 6.5,
          locoPos.z + 0.9 - cycle * 2.2
        );
        const sc = 1.1 + cycle * 2.2;
        sp.scale.set(sc, sc, 1);
        sp.material.opacity = (1 - cycle) * 0.72;
      });

      world.sparks.forEach((sp, i) => {
        sp.visible = t < 1.88;
        if (sp.visible) {
          const p = ((t * 4.5 + i * 0.21) % 1);
          const ang = i * 1.9;
          sp.position.set(
            -0.76 + Math.cos(ang) * p * 0.55,
            0.28 + Math.sin(p * Math.PI) * 0.45,
            1.82 + Math.sin(ang) * p * 0.45
          );
          sp.material.opacity = 1 - p;
        }
      });

      if (t >= 3.2 || !beamWorker.lastKey) {
        beamWorker.drawPose('standing', fAnim, 'nervous');
      }

      // Koreografi Kamera Kontinu 0.00s - 8.00s (tanpa cut, selalu bergerak!)
      if (t < 1.90) {
        const u = smoothstep(0.0, 1.90, t);
        camPos.set(
          lerp(-0.82, -0.64, u) + nz(t * 1.4, 3) * 0.018,
          lerp(1.18, 1.12, u) + nz(t * 1.2, 7) * 0.012,
          lerp(5.9, 5.0, u)
        );
        camTarget.set(-0.52, 1.05, -2.5);
        camFov = lerp(47, 44, u);
      } else if (t < 3.55) {
        const whip = easeInOutCubic(clamp((t - 1.90) / 0.36, 0, 1));
        const drift = smoothstep(2.26, 3.55, t);
        camPos.set(
          lerp(-0.64, -1.42, whip) - drift * 0.18,
          lerp(1.12, 1.72, whip) + drift * 0.25,
          lerp(5.0, 0.2, whip) + drift * 0.8
        );
        camTarget.set(
          lerp(-0.52, -1.05, whip),
          lerp(1.05, 1.15, whip),
          lerp(-2.5, 22.0, whip)
        );
        camFov = 50;
        if (t > 2.75) camRoll = Math.sin(t * 48) * 0.012;
      } else if (t < 6.75) {
        const u = easeInOutCubic(clamp((t - 3.55) / (6.75 - 3.55), 0, 1));
        const path = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-1.60, 1.97, 1.0),
          new THREE.Vector3(-0.6, 6.4, 15.0),
          new THREE.Vector3(0.4, 7.0, 21.5),
          new THREE.Vector3(2.4, 4.4, 28.0),
          new THREE.Vector3(3.8, 0.8, 34.2)
        ]);
        const lookPath = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.8, 1.2, 22.0),
          new THREE.Vector3(0.0, 2.2, 64.0),
          new THREE.Vector3(0.4, 1.8, 64.0),
          new THREE.Vector3(0.0, 0.8, 64.0),
          new THREE.Vector3(-0.4, -0.8, 39.0)
        ]);
        camPos.copy(path.getPoint(u));
        camTarget.copy(lookPath.getPoint(u));
        camFov = lerp(50, 52, u);
      } else {
        const u = easeInOutCubic(clamp((t - 6.75) / (DURATION - 6.75), 0, 1));
        // Side-horizon angle matching ref_016: BeamWorker centered-left on plank + purple-red cliff & arch in BG!
        const ang = lerp(0.82, 0.50, u);
        const dist = lerp(5.8, 6.4, u);
        camPos.set(
          -0.2 + Math.sin(ang) * dist,
          lerp(0.8, 1.2, u),
          38.6 - Math.cos(ang) * dist * 0.72
        );
        camTarget.set(-0.45, lerp(-0.85, -0.75, u), 39.2);
        camFov = lerp(52, 54, u);
      }

      world.updateSunForTarget(camTarget);

      if (!useOrbitOverride) {
        camera.fov = camFov;
        camera.updateProjectionMatrix();
        camera.position.copy(camPos);
        camera.lookAt(camTarget);
        camera.updateMatrixWorld(true);
        if (camRoll !== 0) camera.rotation.z += camRoll;
      }

      // Proyeksi titik penunjuk 3D ("CELAH 39 KAKI") di dalam zona aman 9:16
      projVec.set(-0.75, 0.22, 1.85).project(camera);
      const pointer1Vis = smoothstep(0.18, 0.42, t) * (1 - smoothstep(1.55, 1.82, t));
      const pointer = {
        opacity: pointer1Vis,
        nx: (projVec.x + 1) * 0.5,
        ny: (1 - projVec.y) * 0.5,
        text: 'CELAH 39 KAKI'
      };

      return {
        shot: SHOTS.find(s => t >= s.start && t <= s.end) || SHOTS[SHOTS.length - 1],
        camPos: camPos.clone(),
        camTarget: camTarget.clone(),
        pointer
      };
    }

    return { evaluate, setCharFps, SHOTS, DURATION };
  }

  window.RC_DIRECTOR = { createDirector, SHOTS, DURATION };
})();
