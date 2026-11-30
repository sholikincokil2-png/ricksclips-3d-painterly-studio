// RicksClips3000 Opsi 1 (2.5D Hybrid) — "Why Samurai Feared The Flying Thunder" (0.00s - 12.00s)
// 60fps PBR 3D Worlds + Soft Shadows + Atmospheric Fog + 12fps Hand-Drawn 2D Flipbook Characters!

(function () {
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function smoothstep(a, b, x) {
    const u = clamp((x - a) / (b - a), 0, 1);
    return u * u * (3 - 2 * u);
  }
  function easeOutBack(x) {
    const u = clamp(x, 0, 1);
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
  }
  function easeInOutCubic(x) {
    const u = clamp(x, 0, 1);
    return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  }

  const CAPTIONS = [
    [0.00, 0.18, 'He'],
    [0.18, 0.38, 'rolled'],
    [0.38, 0.56, 'the'],
    [0.56, 0.96, 'bomb'],
    [0.96, 1.16, 'into the'],
    [1.16, 1.56, 'enemy'],
    [1.56, 1.96, 'camp'],
    [1.96, 2.16, 'but'],
    [2.16, 2.36, 'made'],
    [2.36, 2.76, 'sure'],
    [2.76, 3.16, "it wouldn't"],
    [3.16, 3.76, 'go off.'],
    [3.76, 3.96, 'You'],
    [3.96, 4.16, 'see,'],
    [4.16, 5.16, '10,000'],
    [5.16, 5.76, 'Samurai'],
    [5.76, 6.16, 'camped'],
    [6.16, 6.56, 'outside'],
    [6.56, 6.96, 'his city'],
    [6.96, 7.16, 'and'],
    [7.16, 7.76, 'they attack'],
    [7.76, 8.56, 'at sunrise.'],
    [8.56, 8.96, 'So'],
    [8.96, 9.36, 'he shows'],
    [9.36, 9.56, 'his'],
    [9.56, 9.96, 'captain'],
    [9.96, 10.36, 'the bomb'],
    [10.36, 10.76, 'he built.'],
    [10.76, 10.96, 'But the'],
    [10.96, 11.56, 'captain'],
    [11.56, 12.20, 'tosses']
  ];

  const SHOTS = [
    { start: 0.00, end: 0.78, name: 'S1: Night Roll (12fps 2D)', color: '#46AF7D' },
    { start: 0.78, end: 4.20, name: 'S2: Samurai Campfire', color: '#E88232' },
    { start: 4.20, end: 6.48, name: 'S3: 10,000 Fly-Over', color: '#4A8FE8' },
    { start: 6.48, end: 8.92, name: 'S4: City Wall & Moon', color: '#D9B84A' },
    { start: 8.92, end: 12.00, name: 'S5: Captain Panic Toss', color: '#B0427A' }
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

  function impactShake(t, hitTime, mag = 0.06) {
    const dt = t - hitTime;
    if (dt < 0 || dt > 0.22) return { x: 0, y: 0, roll: 0 };
    const env = Math.exp(-dt * 20) * Math.sin(dt * 72);
    return { x: env * mag * 0.5, y: env * mag, roll: env * mag * 0.3 };
  }

  function createDirector(scene, camera) {
    const nightWorld = window.RC_WORLDS.buildNightBattlefieldWorld();
    const tentWorld = window.RC_WORLDS.buildCommandTentWorld();
    scene.add(nightWorld.group);
    scene.add(tentWorld.group);

    const { buildFlyingThunderBomb } = window.RC;
    const { createHero2D, createSamurai2D, createCaptain2D } = window.RC_2D;

    // 2D Hand-Drawn Flipbook Characters (12fps "on twos" inside 60fps PBR 3D worlds!)
    const roadHero = createHero2D();
    roadHero.root.scale.setScalar(0.84);
    nightWorld.roadSet.add(roadHero.root);

    const roadReleasedBomb = buildFlyingThunderBomb(0.22);
    nightWorld.roadSet.add(roadReleasedBomb);

    const trackBomb = buildFlyingThunderBomb(0.24);
    nightWorld.group.add(trackBomb);

    const sam1 = createSamurai2D('red');
    const sam2 = createSamurai2D('teal');
    const sam3 = createSamurai2D('white');
    sam1.root.scale.setScalar(0.86);
    sam2.root.scale.setScalar(0.86);
    sam3.root.scale.setScalar(0.86);
    nightWorld.campGroup.add(sam1.root, sam2.root, sam3.root);

    // Roasting stick for Samurai 3 over the cauldron
    const roastStick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 1.45, 6),
      new THREE.MeshBasicMaterial({ color: 0x3A281A })
    );
    roastStick.rotation.z = -1.16;
    roastStick.position.set(0.80, 0.94, 0.42);
    nightWorld.campGroup.add(roastStick);

    const wallHero = createHero2D();
    wallHero.root.scale.setScalar(0.86);
    nightWorld.wallGroup.add(wallHero.root);

    const tentHero = createHero2D();
    tentHero.root.scale.setScalar(0.84);
    const tentCaptain = createCaptain2D();
    tentCaptain.root.scale.setScalar(0.96);
    const tentBomb = buildFlyingThunderBomb(0.23);
    tentWorld.group.add(tentHero.root, tentCaptain.root, tentBomb);

    const nightFog = new THREE.FogExp2(0x1C2942, 0.0115);
    const camPos = new THREE.Vector3();
    const camTarget = new THREE.Vector3();

    function evaluate(t, useOrbitOverride = false) {
      t = clamp(t, 0, 12.0);
      const rms = getRmsAt(t);
      const f12 = Math.floor(t * 12); // Quantized 12fps "on twos" cartoon frame index!

      let dissolveAlpha = 0;
      for (const ct of [0.78, 8.92]) {
        const dist = Math.abs(t - ct);
        if (dist < 0.07) dissolveAlpha = Math.max(dissolveAlpha, (1 - dist / 0.07) * 0.52);
      }

      const inTent = (t >= 8.92);
      nightWorld.group.visible = !inTent;
      tentWorld.group.visible = inTent;
      scene.fog = inTent ? null : nightFog;

      let camFov = 46;
      let camRoll = 0;

      // =====================================================================
      // NIGHT BATTLEFIELD WORLD (0.00s - 8.92s)
      // =====================================================================
      if (!inTent) {
        scene.background = new THREE.Color(0x152036);

        // Animate campfire flames, rising smoke column, and dancing glowing embers!
        const flick = Math.sin(t * 26) * 0.10 + Math.cos(t * 41) * 0.06;
        nightWorld.flameOuter.scale.set(1 + flick, 1 - flick * 1.4, 1 + flick);
        nightWorld.flameInner.scale.set(1 - flick, 1 + flick * 1.2, 1 - flick);
        nightWorld.fireHalo.scale.set(2.35 + flick * 0.5, 2.2 + flick * 0.6, 1);
        nightWorld.fireLight.intensity = 1.85 + flick * 1.8;
        nightWorld.lanternLight.intensity = 1.42 + Math.sin(t * 14) * 0.14;

        nightWorld.smokeSprites.forEach((sp, i) => {
          const su = (t * 0.35 + i / nightWorld.smokeSprites.length) % 1.0;
          sp.position.set(Math.sin(t * 1.6 + i) * 0.25 * su, 1.1 + su * 4.4, -0.05);
          const sc = 0.75 + su * 2.2;
          sp.scale.set(sc, sc * 1.15, 1);
          sp.material.opacity = Math.sin(su * Math.PI) * 0.42;
        });

        nightWorld.embers.forEach((em, i) => {
          const eu = (t * 0.72 + i / nightWorld.embers.length) % 1.0;
          const ang = i * 2.3 + t * 1.8;
          em.position.set(Math.cos(ang) * (0.28 + eu * 0.48), 0.35 + eu * 2.9, Math.sin(ang) * 0.28);
          em.scale.setScalar(clamp(1.2 - eu * 0.9, 0.2, 1.2));
        });

        // --- BEAT 1: DEDICATED ROAD & RIBBED LANTERN SET (0.00s - 0.78s, exact frame_0001.jpg!) ---
        if (t < 0.78) {
          nightWorld.roadSet.visible = true;
          nightWorld.bombTrack.visible = false;
          trackBomb.visible = false;
          wallHero.root.visible = false;

          const u = clamp(t / 0.78, 0, 1);
          roadHero.root.position.set(lerp(0.08, 0.32, u), 0, lerp(0.10, -0.45, u));

          if (u < 0.36) {
            roadHero.drawPose('road_windup', f12, 'determined_sneak', 0.9);
            roadReleasedBomb.visible = false;
          } else {
            const swingStep = Math.floor(((u - 0.36) / 0.64) * 6);
            roadHero.drawPose('road_swing', swingStep, 'squint_effort', 0.9);
            // Once swing passes release point, show rolling 3D iron bomb on dirt path!
            if (u > 0.68) {
              const ru = (u - 0.68) / 0.32;
              roadReleasedBomb.visible = true;
              roadReleasedBomb.position.set(roadHero.root.position.x + 0.65 + ru * 0.95, 0.22, roadHero.root.position.z + 0.25 - ru * 1.1);
              roadReleasedBomb.rotation.z -= ru * 5.0;
            } else {
              roadReleasedBomb.visible = false;
            }
          }

          // Camera aimed purely at RoadSet (-38, 0, 18) -> ZERO samurai banners or moon photobomb!
          camPos.set(-38 + lerp(-0.08, 0.12, u), lerp(1.62, 1.52, u), 18 + lerp(5.45, 4.95, u));
          camTarget.set(-38 + lerp(-0.05, 0.15, u), 1.48, 18 - 0.25);
          camFov = 46;
        }

        // --- BEATS 2, 3, 4: CONTINUOUS 3D VALLEY -> CAMPFIRE -> 10,000 SAMURAI -> VILLAGE -> FORTRESS WALL! ---
        else {
          nightWorld.roadSet.visible = false;
          const shocked = (t >= 2.36);

          // Update 3 Campfire Samurai 2D 12fps Flipbooks!
          sam1.root.position.set(-1.58, 0.04, 0.08);
          sam2.root.position.set(-0.68, 0.02, 0.08);
          sam3.root.position.set(0.28, 0.02, 0.08);
          sam1.drawPose(shocked, f12);
          sam2.drawPose(shocked, f12 + 1);
          sam3.drawPose(shocked, f12 + 2);
          roastStick.visible = !shocked;

          // Rolling Flying Thunder Iron Bomb along furrowed dirt track -> stops right at Samurai's feet at t=2.38s!
          const rollU = easeInOutCubic(clamp((t - 0.78) / 1.60, 0, 1));
          const bombZ = lerp(13.8, 3.92, rollU);
          trackBomb.visible = true;
          trackBomb.position.set(lerp(0.0, 0.12, rollU), 0.24, bombZ);
          trackBomb.rotation.set(-rollU * Math.PI * 10, 0, 0);

          const trackLen = Math.max(0.2, 15.0 - bombZ);
          nightWorld.bombTrack.visible = true;
          nightWorld.bombTrack.scale.set(1, trackLen, 1);
          nightWorld.bombTrack.position.set(0.06, 0.028, bombZ + trackLen / 2);

          // Hero standing on Stone City Wall (Z = -52, Y = +5.2)
          wallHero.root.visible = true;
          wallHero.root.position.set(-0.42, 5.20, -0.58);
          if (t < 7.82) {
            wallHero.drawPose('wall_idle', f12, 'worried_gaze', 0.65);
          } else {
            wallHero.drawPose('wall_idea', f12, 'proud_idea', 0.75);
          }

          if (t < 2.40) {
            // Beat 2A: Low-angle behind-the-bomb tracking glide into Samurai Camp (exact frame_0005.jpg!)
            const u = smoothstep(0.78, 2.40, t);
            camPos.set(lerp(0.0, -0.14, u), lerp(1.02, 1.84, u), lerp(16.0, 10.3, u));
            camTarget.set(lerp(0.0, -0.22, u), lerp(0.95, 1.44, u), 2.8);
            camFov = lerp(52, 47, u);
          } else if (t < 4.20) {
            // Beat 2B: Calm push-in onto 3 shocked Samurai + crackling campfire + cauldron + silent bomb + moon!
            const u = smoothstep(2.40, 4.20, t);
            camPos.set(lerp(-0.14, -0.20, u), lerp(1.84, 1.76, u), lerp(10.3, 9.3, u));
            camTarget.set(lerp(-0.22, -0.24, u), lerp(1.44, 1.38, u), 2.8);
            camFov = lerp(47, 45, u);
            const sh = impactShake(t, 2.38, 0.045);
            camPos.y += sh.y;
          } else if (t < 6.48) {
            // Beat 3: CONTINUOUS 3D CRANE-UP & FLY-OVER 10,000 SAMURAI (4.2-5.2s) -> REEDS & HANOK VILLAGE (5.2-6.2s, frame_0013.jpg!) -> STONE WALL (6.2-6.48s)!
            const u = easeInOutCubic(clamp((t - 4.20) / (6.48 - 4.20), 0, 1));
            const path = new THREE.CatmullRomCurve3([
              new THREE.Vector3(-0.20, 1.76, 9.3),    // u=0.00: Samurai campfire
              new THREE.Vector3(0.4, 10.5, 2.0),      // u=0.25: Rise high over 10,000 Samurai campfires & banners
              new THREE.Vector3(0.2, 7.2, -12.0),     // u=0.50: Valley of 10,000 Samurai
              new THREE.Vector3(0.1, 4.4, -22.5),     // u=0.75: Scenic frame_0013.jpg view over silver reeds & warm Hanok village!
              new THREE.Vector3(0.05, 7.22, -47.2)    // u=1.00: Arrive cleanly on the Joseon Stone Fortress Wall!
            ]);
            const lookPath = new THREE.CatmullRomCurve3([
              new THREE.Vector3(-0.24, 1.38, 2.8),
              new THREE.Vector3(0.0, 2.4, -20.0),
              new THREE.Vector3(0.4, 2.2, -34.0),
              new THREE.Vector3(1.2, 2.4, -36.5),     // Look across warm glowing Hanok windows & trees toward full moon!
              new THREE.Vector3(-0.10, 6.72, -52.8)
            ]);
            camPos.copy(path.getPoint(u));
            camTarget.copy(lookPath.getPoint(u));
            camFov = lerp(45, 48, Math.sin(u * Math.PI));
          } else {
            // Beat 4: Hero on Weathered Granite City Wall with Full Moon & Raised Bomb (6.48s - 8.92s, exact frame_0017.jpg!)
            const u = smoothstep(6.48, 8.92, t);
            const focusU = smoothstep(7.78, 8.45, t);
            camPos.set(lerp(0.05, -0.02, u), lerp(7.22, 7.05, focusU), lerp(-47.2, -47.95, focusU));
            camTarget.set(lerp(-0.10, -0.02, focusU), lerp(6.72, 6.78, focusU), -52.8);
            camFov = lerp(46, 43, focusU);
          }
        }
      }

      // =====================================================================
      // BEAT 5: MUSEUM-GRADE COMMANDER'S TENT & CAPTAIN PANIC TOSS (8.92s - 12.00s)
      // =====================================================================
      else {
        scene.background = new THREE.Color(0x282636);
        tentWorld.coalLight.intensity = 1.12 + Math.sin(t * 20) * 0.16;

        tentHero.root.position.set(-1.12, 0, -0.35);
        tentCaptain.root.position.set(0.95, 0, -0.22);

        if (t < 9.95) {
          // Beat 5A: Hero cheerfully shows the bomb ("he shows his captain") while tall Captain stands stoic!
          const walkU = smoothstep(8.92, 9.52, t);
          tentHero.root.position.x = lerp(-1.58, -1.12, walkU);
          tentHero.drawPose('tent_show', f12, 'happy_laugh', 0.7);
          tentCaptain.drawPose('stoic', f12, 'unimpressed');

          tentBomb.visible = true;
          tentBomb.position.set(tentHero.root.position.x + 0.62, 1.18 + (f12 % 2) * 0.03, -0.10);

          const panU = easeInOutCubic(clamp((t - 8.92) / 0.80, 0, 1));
          camPos.set(lerp(-0.45, 0.0, panU), lerp(1.98, 2.15, panU), lerp(5.45, 6.45, panU));
          camTarget.set(lerp(-0.55, 0.0, panU), lerp(1.52, 1.68, panU), -0.6);
          camFov = 48;
        } else if (t < 10.72) {
          // Beat 5B: Hero hands bomb to Captain ("the bomb he built.") -> Captain inspects curiously!
          const handU = easeInOutCubic(clamp((t - 9.95) / 0.45, 0, 1));
          tentHero.root.position.x = lerp(-1.12, -1.04, handU);
          tentHero.drawPose('tent_show', 0, 'happy_laugh', 0.7);
          tentCaptain.drawPose(handU > 0.35 ? 'inspect' : 'stoic', f12, handU > 0.55 ? 'curious_squint' : 'unimpressed');

          tentBomb.visible = true;
          tentBomb.position.set(
            lerp(-0.48, 0.42, handU),
            lerp(1.18, 1.24, handU) + Math.sin(handU * Math.PI) * 0.14,
            -0.02
          );

          camPos.set(0.0, 2.15, lerp(6.45, 6.15, handU));
          camTarget.set(0.0, 1.68, -0.6);
          camFov = 48;
        } else {
          // Beat 5C: COMEDY PANIC PAYOFF! ("But the captain tosses [it right back]", exact frame_0024.jpg!)
          const tossU = smoothstep(11.30, 11.98, t);
          tentHero.root.position.set(-1.10, 0, -0.35);
          tentHero.drawPose('tent_chill', f12, 'smug_chill', 0.7);

          if (tossU <= 0.01) {
            tentCaptain.drawPose('panic', f12, 'panic_sweat');
            tentBomb.visible = true;
            tentBomb.position.set(0.42 + ((f12 % 2 === 0 ? 1 : -1) * 0.03), 1.24, 0.02);
          } else {
            tentCaptain.drawPose('toss', f12, 'panic_sweat');
            tentBomb.visible = true;
            tentBomb.position.set(
              lerp(0.42, -0.58, tossU),
              lerp(1.24, 1.38, tossU) + Math.sin(tossU * Math.PI) * 0.68,
              lerp(0.02, -0.12, tossU)
            );
            tentBomb.rotation.z += tossU * 8.0;
          }

          const pIn = easeOutBack(clamp((t - 10.72) / 0.32, 0, 1));
          const sh = impactShake(t, 10.74, 0.075);
          const sh2 = impactShake(t, 11.32, 0.06);
          camPos.set(lerp(0.0, 0.08, pIn) + sh.x + sh2.x, 2.15 + sh.y + sh2.y, lerp(6.15, 5.75, pIn));
          camTarget.set(lerp(0.0, 0.05, pIn), 1.68, -0.6);
          camFov = lerp(48, 46, pIn);
          camRoll += sh.roll + sh2.roll;
        }
      }

      if (!useOrbitOverride) {
        camera.fov = camFov;
        camera.updateProjectionMatrix();
        camera.position.copy(camPos);
        camera.lookAt(camTarget);
        if (camRoll !== 0) camera.rotation.z += camRoll;
      }

      return {
        dissolveAlpha,
        caption: getCaptionAt(t),
        rms,
        shot: SHOTS.find(s => t >= s.start && t <= s.end) || SHOTS[SHOTS.length - 1],
        camPos: camPos.clone(),
        camTarget: camTarget.clone()
      };
    }

    return { evaluate, SHOTS, CAPTIONS };
  }

  window.RC_DIRECTOR = { createDirector, SHOTS, CAPTIONS };
})();
