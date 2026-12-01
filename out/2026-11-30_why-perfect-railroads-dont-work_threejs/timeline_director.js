// RicksClips3000 2.5D Hybrid — TRUE ZERO-CUT TIMELINE DIRECTOR ("Why Perfect Railroads Don't Work", 0.00s - 12.00s)
// Single Unified 3D World (z = -24 .. +190) with dynamic shadow-tracking sun & frame-matched camera beats!

(function () {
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

  const CAPTIONS = [
    [0.00, 0.52, 'He sawed'],
    [0.52, 0.92, 'gaps'],
    [0.92, 1.32, 'into a'],
    [1.32, 1.98, 'railroad'],
    [1.98, 2.38, 'track'],
    [2.38, 2.96, 'every 39'],
    [2.96, 3.48, 'feet.'],
    [3.48, 3.88, 'See,'],
    [3.88, 4.18, 'two'],
    [4.18, 4.72, 'companies'],
    [4.72, 5.20, 'were racing'],
    [5.20, 5.52, 'to build'],
    [5.52, 5.95, 'a railroad'],
    [5.95, 6.45, 'across'],
    [6.45, 6.95, 'a canyon'],
    [6.95, 7.50, 'so deep'],
    [7.50, 7.95, "you can't"],
    [7.95, 8.22, 'see the'],
    [8.22, 8.75, 'bottom.'],
    [8.75, 9.25, 'And whoever'],
    [9.25, 9.75, 'finishes'],
    [9.75, 10.12, 'first'],
    [10.12, 10.55, 'gets the whole'],
    [10.55, 11.05, "country's"],
    [11.05, 11.58, 'business.'],
    [11.58, 12.10, "He's the"]
  ];

  const SHOTS = [
    { start: 0.00, end: 1.90, name: 'S1: Sawing Rail Gaps', color: '#E0643C' },
    { start: 1.90, end: 3.55, name: 'S2: Train Flies Past', color: '#4B8CE8' },
    { start: 3.55, end: 6.75, name: 'S3: Canyon Twin Trestles', color: '#2960B8' },
    { start: 6.75, end: 8.85, name: 'S4: Dizzying Abyss Beam', color: '#D98838' },
    { start: 8.85, end: 12.00, name: 'S5: First Line Gets All', color: '#C83B3B' }
  ];

  function getCaptionAt(t) {
    for (let i = 0; i < CAPTIONS.length; i++) {
      if (t >= CAPTIONS[i][0] && t < CAPTIONS[i][1]) {
        return { text: CAPTIONS[i][2], age: t - CAPTIONS[i][0], idx: i };
      }
    }
    return { text: '', age: 0, idx: -1 };
  }

  function getRmsAt(t) {
    const arr = window.VO_RMS_30FPS;
    if (!arr || !arr.length) return 0;
    const idx = clamp(Math.floor(t * 30), 0, arr.length - 1);
    return arr[idx] || 0;
  }

  function createDirector(scene, camera) {
    const world = window.RC_WORLDS.buildUnifiedWorld();
    scene.add(world.group);

    const { createYoungEngineer2D, createWorker2D, createRivalBoss2D } = window.RC_2D;

    // 1. Engineer on track (Zone 1: z = 1.65..4.2)
    const trackEngineer = createYoungEngineer2D();
    trackEngineer.root.position.set(-1.12, 0.02, 1.65);
    world.group.add(trackEngineer.root);

    // 2. Nervous worker at tip of narrow plank beam (Zone 2: z = 38.6)
    const beamWorker = createWorker2D('#8B5232', '#5C442E');
    beamWorker.root.scale.setScalar(0.84);
    beamWorker.root.position.set(-0.2, -1.63, 38.6);
    world.group.add(beamWorker.root);

    // 3. Rival Boss in Grand Union Station to the RIGHT (-X) of front pedestal (ref_023!)
    const rivalBoss = createRivalBoss2D();
    rivalBoss.root.position.set(-0.62, 0.06, 140.2);
    world.group.add(rivalBoss.root);

    // 4. Crew on Lunch Beam outside Right-Rear Station Arch (Zone 5: x = 28, z = 162.2)
    const crew1 = createWorker2D('#8A6240', '#5A422B');
    const crew2 = createWorker2D('#5E8044', '#2E3A30');
    const crew3 = createWorker2D('#A6382C', '#4A3A28');
    const crewEng = createYoungEngineer2D();
    [crew1, crew2, crew3, crewEng].forEach((c) => c.root.scale.setScalar(0.85));
    crew1.root.position.set(30.0, 0.26, 162.2);
    crew2.root.position.set(28.7, 0.26, 162.2);
    crew3.root.position.set(27.4, 0.26, 162.2);
    crewEng.root.position.set(26.0, 0.26, 162.2);
    world.group.add(crew1.root, crew2.root, crew3.root, crewEng.root);

    const camPos = new THREE.Vector3();
    const camTarget = new THREE.Vector3();

    let charFps = 60;
    function setCharFps(fps) { charFps = fps; }

    function evaluate(t, useOrbitOverride = false) {
      // Smooth 60fps animation by default (or stepped 12fps "on twos" when toggled)
      const fAnim = (charFps >= 60) ? (Math.floor(t * 60) / 5.0) : Math.floor(t * 12);
      if (window.RC_2D && window.RC_2D.setBoilTime) window.RC_2D.setBoilTime(t);
      const rms = getRmsAt(t);
      const talkOpen = clamp(rms * 1.6, 0, 1);

      let camFov = 48;
      let camRoll = 0;

      // Bright azure sky & crisp atmospheric haze — deepens to rich cobalt blue over the canyon abyss (ref_011, ref_017)
      const inAbyss = smoothstep(3.2, 4.4, t) * (1 - smoothstep(8.6, 9.5, t));
      const bgColor = new THREE.Color(
        lerp(0.36, 0.14, inAbyss),
        lerp(0.64, 0.36, inAbyss),
        lerp(0.95, 0.80, inAbyss)
      );
      scene.background = bgColor;
      scene.fog = new THREE.FogExp2(bgColor.getHex(), lerp(0.0022, 0.011, inAbyss));

      // Update Locomotive + Smoke + Sparks (skip off-screen character canvas redraws for locked 60fps!)
      if (t < 1.90) {
        world.loco.group.position.set(0, 0.24, lerp(-14.8, -11.4, t / 1.90));
        trackEngineer.root.position.set(-1.12, 0.02, 1.65);
        trackEngineer.root.rotation.y = 0.0;
        const expr = t < 0.65 ? 'focused' : (t < 1.25 ? 'happy_squint' : 'smirk');
        trackEngineer.drawPose('sawing_crouch', fAnim, expr, talkOpen);
      } else if (t < 3.55) {
        // Train approaches & rushes past on LEFT edge (+X = 0) while Engineer stands on RIGHT (-X = -1.42) — ref_007!
        const u = smoothstep(1.90, 3.55, t);
        world.loco.group.position.set(0, 0.24, lerp(-11.4, 2.8, u));
        trackEngineer.root.position.set(-1.42, 0.02, 4.6);
        trackEngineer.root.rotation.y = Math.PI;
        trackEngineer.drawPose('standing', fAnim, t > 2.75 ? 'annoyed_wince' : 'focused', talkOpen);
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

      if ((t >= 3.2 && t <= 9.2) || !beamWorker.lastKey) {
        beamWorker.drawPose('standing', fAnim, 'nervous');
      }
      if (t >= 8.4 || !rivalBoss.lastKey) {
        rivalBoss.drawPose('celebrate', fAnim, t > 10.6 ? 'wink_grin' : 'smug_grin', talkOpen);
      }
      if (t >= 11.2 || !crew1.lastKey) {
        crew1.drawPose('standing', fAnim, 'smug_grin');
        crew2.drawPose('standing', fAnim, 'focused');
        crew3.drawPose('standing', fAnim, 'happy_squint');
        crewEng.drawPose('beam_grin', fAnim, 'big_grin', talkOpen);
      }

      // =====================================================================
      // CONTINUOUS ZERO-CUT CAMERA FLIGHT THROUGH ONE UNIFIED WORLD (0 - 12s)
      // =====================================================================
      if (t < 1.90) {
        // S1 (ref_001 - ref_004): Low trackside dolly on Engineer sawing gap + glowing headlight train in tunnel
        const u = smoothstep(0.0, 1.90, t);
        camPos.set(lerp(-0.82, -0.64, u), lerp(1.18, 1.12, u), lerp(5.9, 5.0, u));
        camTarget.set(-0.52, 1.05, -2.5);
        camFov = lerp(47, 44, u);
      } else if (t < 3.55) {
        // S2 (ref_005 - ref_007): Whip-orbit around Engineer to look down track (+Z) with cliff on RIGHT, open sky & train passing on LEFT edge!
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
        // S3 (ref_008 - ref_014): Soar high & wide over the vast cobalt canyon & BOTH twin curved-arch steel trestle bridges!
        const u = easeInOutCubic(clamp((t - 3.55) / (6.75 - 3.55), 0, 1));
        const path = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-1.60, 1.97, 1.0),
          new THREE.Vector3(-1.2, 6.4, 15.5),
          new THREE.Vector3(-0.8, 7.2, 23.0),
          new THREE.Vector3(-1.2, 5.8, 29.0),
          new THREE.Vector3(-2.6, 3.2, 33.5)
        ]);
        const lookPath = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.8, 1.2, 22.0),
          new THREE.Vector3(0.0, 0.8, 56.0),
          new THREE.Vector3(0.6, 0.2, 56.0),
          new THREE.Vector3(1.2, -0.4, 56.0),
          new THREE.Vector3(-0.2, -1.2, 40.0)
        ]);
        camPos.copy(path.getPoint(u));
        camTarget.copy(lookPath.getPoint(u));
        camFov = lerp(50, 52, u);
      } else if (t < 8.85) {
        // S4 (ref_015 - ref_018): Steep dizzying top-down orbit over narrow plank beam & cobalt abyss, then tilt up to cliff rim!
        const u = easeInOutCubic(clamp((t - 6.75) / (8.85 - 6.75), 0, 1));
        const tiltUp = smoothstep(0.75, 1.0, u);
        const ang = lerp(-0.65, 0.06, u);
        const dist = lerp(5.2, 8.0, u);
        camPos.set(
          -0.2 + Math.sin(ang) * dist,
          lerp(2.0, 5.2, u),
          38.6 - Math.cos(ang) * dist * 0.72
        );
        camTarget.set(-0.2, lerp(-1.5, -2.0, u) + tiltUp * 5.0, lerp(38.6, 54.0, tiltUp));
        camFov = lerp(50, 56, u);
      } else if (t < 10.35) {
        // S4 -> S5A ZERO-CUT FLIGHT (ref_019 - ref_021): Lift over far rim -> skim fast across golden desert (9.5s!) -> enter Union Station!
        const u = easeInOutCubic(clamp((t - 8.85) / (10.35 - 8.85), 0, 1));
        const flyPath = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.28, 5.2, 32.8),
          new THREE.Vector3(0.1, 5.8, 72.0),
          new THREE.Vector3(0.0, 2.2, 95.0),
          new THREE.Vector3(0.0, 2.2, 114.0),
          new THREE.Vector3(0.0, 2.2, 127.0)
        ]);
        const lookFly = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.0, 3.0, 56.0),
          new THREE.Vector3(0.0, 1.8, 108.0),
          new THREE.Vector3(0.0, 1.6, 126.0),
          new THREE.Vector3(0.0, 1.8, 138.0),
          new THREE.Vector3(0.0, 2.0, 141.5)
        ]);
        camPos.copy(flyPath.getPoint(u));
        camTarget.copy(lookFly.getPoint(u));
        camFov = lerp(56, 52, u);
      } else if (t < 11.65) {
        // S5A (ref_022 - ref_023): Smooth dolly down red carpet toward Rival Boss, "$" pedestal, Gold Pyramid & full banner!
        const u = easeInOutCubic(clamp((t - 10.35) / (11.65 - 10.35), 0, 1));
        camPos.set(0.0, lerp(2.2, 1.85, u), lerp(127.0, 134.8, u));
        camTarget.set(0.0, lerp(2.0, 1.85, u), 141.5);
        camFov = lerp(52, 48, u);
      } else {
        // S5A -> S5B ZERO-CUT FLY-THROUGH (ref_024): Sweep out right-rear open station arch onto Crew Lunch Beam!
        const u = easeInOutCubic(clamp((t - 11.65) / (12.00 - 11.65), 0, 1));
        const outPath = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.0, 1.85, 134.8),
          new THREE.Vector3(11.0, 2.1, 146.5),
          new THREE.Vector3(24.0, 1.9, 151.0),
          new THREE.Vector3(27.6, 1.75, 152.5)
        ]);
        const outLook = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.0, 1.85, 141.5),
          new THREE.Vector3(16.0, 1.4, 154.0),
          new THREE.Vector3(27.6, 1.25, 162.2),
          new THREE.Vector3(27.6, 1.15, 162.2)
        ]);
        camPos.copy(outPath.getPoint(u));
        camTarget.copy(outLook.getPoint(u));
        camFov = 48;
      }

      // Move real-time shadow frustum to track active focus zone!
      world.updateSunForTarget(camTarget);

      if (!useOrbitOverride) {
        camera.fov = camFov;
        camera.updateProjectionMatrix();
        camera.position.copy(camPos);
        camera.lookAt(camTarget);
        if (camRoll !== 0) camera.rotation.z += camRoll;
      }

      return {
        dissolveAlpha: 0,
        caption: getCaptionAt(t),
        rms,
        shot: SHOTS.find(s => t >= s.start && t <= s.end) || SHOTS[SHOTS.length - 1],
        camPos: camPos.clone(),
        camTarget: camTarget.clone()
      };
    }

    return { evaluate, setCharFps, SHOTS, CAPTIONS };
  }

  window.RC_DIRECTOR = { createDirector, SHOTS, CAPTIONS };
})();
