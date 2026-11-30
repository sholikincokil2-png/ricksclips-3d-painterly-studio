// RicksClips3000 Three.js Replica — Deterministic 0.00s - 12.00s Choreography & Captions
// Every object, pose, expression, camera move, and prop is a pure function of time `t` so scrubbing is 100% exact!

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

  // Exact word-by-word captions measured from @RicksClips3000 5fps storyboard (ref_sheet_5fps.jpg)
  const CAPTIONS = [
    [0.00, 0.18, 'He'],
    [0.18, 0.38, 'dug a'],
    [0.38, 0.92, 'tunnel'],
    [0.92, 1.18, 'under'],
    [1.18, 1.74, 'prison'],
    [1.74, 2.16, 'cell,'],
    [2.16, 2.38, 'yet'],
    [2.38, 2.74, "it didn't"],
    [2.74, 2.98, 'lead'],
    [2.98, 3.36, 'out to'],
    [3.36, 3.74, 'freedom.'],
    [3.74, 3.98, 'It'],
    [3.98, 4.36, 'came up'],
    [4.36, 4.74, 'right'],
    [4.74, 5.16, 'inside'],
    [5.16, 5.56, 'the vault'],
    [5.56, 5.78, 'of the'],
    [5.78, 6.16, 'bank'],
    [6.16, 6.38, 'across'],
    [6.38, 6.96, 'the street.'],
    [6.96, 7.18, 'But'],
    [7.18, 7.76, 'why?'],
    [7.76, 8.16, 'Even if'],
    [8.16, 8.76, 'he robs'],
    [8.76, 8.98, 'it,'],
    [8.98, 9.18, "he's"],
    [9.18, 9.56, 'still'],
    [9.56, 9.78, 'locked'],
    [9.78, 9.98, 'in'],
    [9.98, 10.38, 'the vault'],
    [10.38, 10.76, 'with a'],
    [10.76, 11.18, 'tunnel'],
    [11.18, 11.56, 'only'],
    [11.56, 11.78, 'leads'],
    [11.78, 12.20, 'back']
  ];

  const SHOTS = [
    { start: 0.00, end: 2.50, name: 'S1: Cell Dig', color: '#E86A42' },
    { start: 2.50, end: 4.18, name: 'S2: Tunnel Crawl', color: '#D99B38' },
    { start: 4.18, end: 5.65, name: 'S3a: Vault Pop', color: '#45A872' },
    { start: 5.65, end: 7.58, name: 'S3b: Pull-Out Reveal', color: '#4A8FE8' },
    { start: 7.58, end: 11.18, name: 'S4: Heist & Trapped', color: '#9E68E6' },
    { start: 11.18, end: 12.00, name: 'S5: Return Tunnel', color: '#E65A7E' }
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

  // Helper to reset rig transforms cleanly every frame
  function resetRigPose(rig) {
    rig.root.visible = true;
    rig.root.scale.setScalar(1);
    rig.root.rotation.set(0, 0, 0);
    rig.squashGroup.scale.set(1, 1, 1);
    rig.squashGroup.position.set(0, 0, 0);
    rig.bodyGroup.position.set(0, 0.62, 0);
    rig.bodyGroup.rotation.set(0, 0, 0);
    rig.headGroup.position.set(0, 1.08, 0);
    rig.headGroup.rotation.set(0, 0, 0);
    rig.headGroup.scale.set(1, 1, 1);
    rig.armL.root.rotation.set(0, 0, 0);
    rig.armL.elbow.rotation.set(0, 0, 0);
    rig.armR.root.rotation.set(0, 0, 0);
    rig.armR.elbow.rotation.set(0, 0, 0);
    rig.legL.root.rotation.set(0, 0, 0);
    rig.legL.elbow.rotation.set(0, 0, 0);
    rig.legR.root.rotation.set(0, 0, 0);
    rig.legR.elbow.rotation.set(0, 0, 0);
    rig.shovel.visible = false;
  }

  // Impact impulse helper (decays quickly over ~0.16s)
  function impactShake(t, hitTime, mag = 0.08) {
    const dt = t - hitTime;
    if (dt < 0 || dt > 0.22) return { x: 0, y: 0, roll: 0 };
    const env = Math.exp(-dt * 20) * Math.sin(dt * 72);
    return { x: env * mag * 0.5, y: env * mag, roll: env * mag * 0.35 };
  }

  function createDirector(scene, camera) {
    const cellWorld = window.RC_WORLDS.buildPrisonCellWorld();
    const dioramaWorld = window.RC_WORLDS.buildDioramaAndVaultWorld();
    scene.add(cellWorld.group);
    scene.add(dioramaWorld.group);

    // 3 character instances in their respective zones
    const cellPrisoner = window.RC.buildPrisonerRig();
    cellWorld.group.add(cellPrisoner.root);

    const tunnelPrisoner = window.RC.buildPrisonerRig();
    tunnelPrisoner.root.scale.setScalar(0.36);
    dioramaWorld.group.add(tunnelPrisoner.root);

    const vaultPrisoner = window.RC.buildPrisonerRig();
    dioramaWorld.vault.add(vaultPrisoner.root);

    // Reusable camera target vector
    const camPos = new THREE.Vector3();
    const camTarget = new THREE.Vector3();

    function evaluate(t, useOrbitOverride = false) {
      t = clamp(t, 0, 12.0);
      const rms = getRmsAt(t);

      // Compute brief cross-dissolve alpha (0 = transparent, 1 = opaque) for smooth RicksClips shot cuts
      let dissolveAlpha = 0;
      const cuts = [2.48, 4.18, 7.58, 11.18];
      for (const ct of cuts) {
        const dist = Math.abs(t - ct);
        if (dist < 0.08) {
          dissolveAlpha = Math.max(dissolveAlpha, (1 - dist / 0.08) * 0.65);
        }
      }

      const inCell = (t < 2.48);
      cellWorld.group.visible = inCell;
      dioramaWorld.group.visible = !inCell;

      let camFov = 45;
      let camRoll = 0;

      // =====================================================================
      // SHOT 1: PRISON CELL DIGGING & PLUNGE (0.00s - 2.48s)
      // =====================================================================
      if (inCell) {
        scene.background = new THREE.Color(0xD8D6CE);
        resetRigPose(cellPrisoner);
        cellPrisoner.shovel.visible = true;

        // Subtle volumetric beam pulse
        cellWorld.sunBeam.material.opacity = 0.88 + Math.sin(t * 2.5) * 0.08;

        // Taped X vs Smashed Dirt Hole switch at 0.78s
        const holeOpen = (t >= 0.78);
        cellWorld.xTapeGroup.visible = !holeOpen;
        cellWorld.holeGroup.visible = holeOpen;
        if (holeOpen) {
          const pop = easeOutBack((t - 0.78) / 0.24);
          cellWorld.holeGroup.scale.setScalar(clamp(pop, 0.01, 1.12));
        }

        // Flying 3D rubble & dust particles on impacts (0.22s, 0.62s, 0.78s, 1.35s)
        let activeBurstStart = -1;
        if (t >= 0.20 && t < 0.58) activeBurstStart = 0.20;
        else if (t >= 0.60 && t < 0.78) activeBurstStart = 0.60;
        else if (t >= 0.78 && t < 1.35) activeBurstStart = 0.78;
        else if (t >= 1.35 && t < 1.80) activeBurstStart = 1.35;

        cellWorld.debris.forEach((d, idx) => {
          if (activeBurstStart < 0) {
            d.mesh.visible = false;
            return;
          }
          const dt = t - activeBurstStart;
          const big = (activeBurstStart === 0.78);
          if (!big && idx % 2 === 1) { d.mesh.visible = false; return; }
          const life = big ? 0.55 : 0.34;
          if (dt < 0 || dt > life) { d.mesh.visible = false; return; }
          d.mesh.visible = true;
          const mult = big ? 1.0 : 0.55;
          d.mesh.position.set(
            0.22 + d.vx * dt * mult,
            0.08 + d.vy * dt * mult - 4.4 * dt * dt,
            0.38 + d.vz * dt * mult
          );
          if (d.mesh.position.y < 0.04) d.mesh.position.y = 0.04;
          d.mesh.rotation.set(dt * d.rotSpd, dt * d.rotSpd * 0.7, 0);
          if (d.isDust) {
            const s = 0.6 + dt * 3.0;
            d.mesh.scale.setScalar(s);
            d.mesh.material.opacity = clamp((1 - dt / life) * 0.78, 0, 0.8);
          }
        });

        // Prisoner acting choreography in Cell
        cellPrisoner.root.position.set(-0.28, 0.0, -0.45);
        cellPrisoner.root.rotation.y = 0.25;

        // Default two-handed shovel grip
        cellPrisoner.shovel.position.set(0.36, 0.48, 0.30);
        cellPrisoner.shovel.rotation.set(0.15, 0, -0.22);

        if (t < 0.18) {
          // Beat 0: Holding shovel BLADE UP just like original frame_0001.jpg! ("He")
          cellPrisoner.setExpression('angry_grit');
          cellPrisoner.squashGroup.scale.set(0.96, 1.04, 1.0);
          cellPrisoner.armL.root.rotation.set(-0.95, 0.45, 0.52);
          cellPrisoner.armL.elbow.rotation.set(-0.65, 0, 0.45);
          cellPrisoner.armR.root.rotation.set(-0.78, -0.25, -0.22);
          cellPrisoner.armR.elbow.rotation.set(-0.85, 0, 0.20);
          cellPrisoner.shovel.position.set(0.46, 0.85, 0.26);
          cellPrisoner.shovel.rotation.set(0.08, 0, Math.PI - 0.10); // Blade UP!
          cellPrisoner.headGroup.rotation.z = 0.04;
        } else if (t < 0.36) {
          // Beat 1: SMASH DOWN #1 onto taped X! ("dug a")
          const u = smoothstep(0.18, 0.24, t);
          cellPrisoner.setExpression('angry_grit');
          cellPrisoner.squashGroup.scale.set(lerp(1.0, 1.22, u), lerp(1.0, 0.74, u), 1.0);
          cellPrisoner.bodyGroup.rotation.x = lerp(0.0, 0.36, u);
          cellPrisoner.armL.root.rotation.set(-0.85, 0.40, 0.45);
          cellPrisoner.armL.elbow.rotation.set(-0.45, 0, 0.3);
          cellPrisoner.armR.root.rotation.set(-0.85, -0.25, -0.22);
          cellPrisoner.armR.elbow.rotation.set(-0.45, 0, 0);
          cellPrisoner.shovel.position.set(0.28, 0.16, 0.48);
          cellPrisoner.shovel.rotation.set(0.62, 0, 0.10);
        } else if (t < 0.56) {
          // Beat 2: Lift shovel back up BLADE UP ("tunnel")
          const u = smoothstep(0.36, 0.48, t);
          cellPrisoner.setExpression('angry_grit');
          cellPrisoner.squashGroup.scale.set(lerp(1.12, 0.95, u), lerp(0.86, 1.07, u), 1.0);
          cellPrisoner.bodyGroup.rotation.x = lerp(0.25, -0.06, u);
          cellPrisoner.armL.root.rotation.set(-0.95, 0.45, 0.50);
          cellPrisoner.armL.elbow.rotation.set(-0.65, 0, 0.45);
          cellPrisoner.armR.root.rotation.set(-0.82, -0.25, -0.20);
          cellPrisoner.armR.elbow.rotation.set(-0.85, 0, 0.20);
          cellPrisoner.shovel.position.set(0.46, 0.90, 0.26);
          cellPrisoner.shovel.rotation.set(0.06, 0, Math.PI - 0.14);
        } else if (t < 0.78) {
          // Beat 3: SMASH DOWN #2!
          const u = smoothstep(0.56, 0.64, t);
          cellPrisoner.setExpression('angry_grit');
          cellPrisoner.squashGroup.scale.set(lerp(1.0, 1.26, u), lerp(1.0, 0.70, u), 1.0);
          cellPrisoner.bodyGroup.rotation.x = lerp(0.0, 0.42, u);
          cellPrisoner.armL.root.rotation.set(-0.82, 0.42, 0.46);
          cellPrisoner.armR.root.rotation.set(-0.82, -0.22, -0.20);
          cellPrisoner.shovel.position.set(0.26, 0.12, 0.50);
          cellPrisoner.shovel.rotation.set(0.68, 0, 0.10);
        } else if (t < 0.96) {
          // Beat 4: FLOOR BREAKS OPEN! Surprised jump-back ("tunnel")
          const u = smoothstep(0.78, 0.88, t);
          cellPrisoner.setExpression('wide_shock');
          cellPrisoner.squashGroup.position.y = Math.sin(u * Math.PI) * 0.24;
          cellPrisoner.squashGroup.scale.set(0.92, 1.10, 1.0);
          cellPrisoner.armL.root.rotation.set(-0.85, 0.38, 0.42);
          cellPrisoner.armR.root.rotation.set(-0.90, -0.22, -0.18);
          cellPrisoner.shovel.position.set(0.32, 0.40, 0.36);
          cellPrisoner.shovel.rotation.set(0.35, 0, -0.12);
        } else if (t < 1.22) {
          // Beat 5: Fierce digging into the hole ("under")
          const dig = Math.sin((t - 0.96) * 24);
          cellPrisoner.setExpression('grit_wide');
          cellPrisoner.squashGroup.scale.set(1.0 + dig * 0.08, 1.0 - dig * 0.08, 1.0);
          cellPrisoner.bodyGroup.rotation.x = 0.20 + dig * 0.12;
          cellPrisoner.armL.root.rotation.set(-0.82, 0.42, 0.46);
          cellPrisoner.armR.root.rotation.set(-0.88, -0.25, -0.22);
          cellPrisoner.shovel.position.set(0.28, 0.22 + dig * 0.14, 0.44);
          cellPrisoner.shovel.rotation.set(0.52 + dig * 0.12, 0, 0.08);
        } else if (t < 1.72) {
          // Beat 6: Confident smirk leaning on shovel & scooping ("prison")
          const dig = Math.sin((t - 1.22) * 14);
          cellPrisoner.setExpression('smirk');
          cellPrisoner.bodyGroup.rotation.x = 0.15 + dig * 0.09;
          cellPrisoner.headGroup.rotation.z = Math.sin(t * 7) * 0.08;
          cellPrisoner.armL.root.rotation.set(-0.80, 0.40, 0.44);
          cellPrisoner.armR.root.rotation.set(-0.86, -0.22, -0.20);
          cellPrisoner.shovel.position.set(0.26, 0.24 + dig * 0.12, 0.44);
          cellPrisoner.shovel.rotation.set(0.48, 0, 0.08);
        } else if (t < 2.12) {
          // Beat 7: PUFFED CHEEKS STRAINING! (exact frame_0005.jpg!) ("cell,")
          cellPrisoner.setExpression('puffed_strain');
          const puff = smoothstep(1.72, 1.84, t);
          const shake = Math.sin(t * 55) * 0.022;
          cellPrisoner.headGroup.scale.set(1 + puff * 0.14, 1 - puff * 0.05, 1 + puff * 0.06);
          cellPrisoner.cheekL.scale.setScalar(0.55 + puff * 0.58);
          cellPrisoner.cheekR.scale.setScalar(0.55 + puff * 0.58);
          cellPrisoner.bodyGroup.rotation.x = 0.24;
          cellPrisoner.root.position.x += shake;
          cellPrisoner.armL.root.rotation.set(-0.85, 0.42, 0.46);
          cellPrisoner.armL.elbow.rotation.set(-0.55, 0, 0.35);
          cellPrisoner.armR.root.rotation.set(-0.85, -0.30, -0.26);
          cellPrisoner.armR.elbow.rotation.set(-0.55, 0, -0.35);
          cellPrisoner.shovel.position.set(0.22, 0.22, 0.45);
          cellPrisoner.shovel.rotation.set(0.52, 0, 0.14);
        } else {
          // Beat 8: BIG JUMP HIGH + PLUNGE INTO THE HOLE! (frame 2.20s - 2.45s "yet it didn't")
          const u = clamp((t - 2.12) / 0.34, 0, 1);
          cellPrisoner.setExpression('wide_shock');
          cellPrisoner.root.position.x = lerp(-0.28, 0.25, u);
          cellPrisoner.root.position.z = lerp(-0.45, 0.42, u);
          const yArc = (u < 0.45)
            ? lerp(0.0, 1.15, smoothstep(0, 0.45, u))
            : lerp(1.15, -1.75, Math.pow((u - 0.45) / 0.55, 1.7));
          cellPrisoner.root.position.y = yArc;
          cellPrisoner.squashGroup.scale.set(0.84, 1.24, 0.92);
          cellPrisoner.bodyGroup.rotation.x = lerp(-0.15, 0.45, u);
          cellPrisoner.legL.root.rotation.x = 0.55;
          cellPrisoner.legR.root.rotation.x = -0.45;
          cellPrisoner.armL.root.rotation.set(-1.1, 0.35, 0.4);
          cellPrisoner.armR.root.rotation.set(-1.2, -0.25, -0.2);
          cellPrisoner.shovel.position.set(0.32, 0.35, 0.38);
          cellPrisoner.shovel.rotation.set(0.35, 0, -0.1);
        }

        // Camera Shot 1: Matches exact reference framing (shows left bunk bed, right tall window + sunbeam, vent, full prisoner + X!)
        const pushU = easeInOutCubic(clamp((t - 0.65) / 1.65, 0, 1));
        camPos.set(lerp(1.48, 1.02, pushU), lerp(2.58, 2.38, pushU), lerp(5.15, 3.85, pushU));
        camTarget.set(lerp(0.05, 0.08, pushU), lerp(1.62, 1.18, pushU), lerp(-0.35, 0.10, pushU));
        camFov = lerp(47, 43, pushU);

        // Sum camera impact shakes on shovel strikes
        for (const [ht, mag] of [[0.22, 0.06], [0.62, 0.08], [0.78, 0.14]]) {
          const sh = impactShake(t, ht, mag);
          camPos.x += sh.x; camPos.y += sh.y; camRoll += sh.roll;
        }
      }

      // =====================================================================
      // SHOT 2: UNDERGROUND GEOLOGICAL CUTAWAY CRAWL (2.48s - 4.18s)
      // =====================================================================
      else if (t < 4.18) {
        scene.background = new THREE.Color(0x6EB3EE);
        resetRigPose(tunnelPrisoner);
        vaultPrisoner.root.visible = false;
        dioramaWorld.moneySack.group.visible = false;
        dioramaWorld.flyingCash.visible = false;
        dioramaWorld.pulseDots.forEach(d => d.visible = false);

        const u = clamp((t - 2.48) / (4.18 - 2.48), 0, 1);
        // Clearly readable crawling prisoner moving rightward along tunnel past brick manhole shaft!
        const cx = lerp(-3.6, 1.65, u);
        tunnelPrisoner.root.scale.setScalar(0.56);
        tunnelPrisoner.root.position.set(cx, -3.45, 1.98);
        tunnelPrisoner.root.rotation.set(0, Math.PI / 2, -Math.PI / 2 + 0.18); // horizontal crawling rightward!
        tunnelPrisoner.headGroup.rotation.x = -0.95; // look forward ahead along tunnel
        tunnelPrisoner.setExpression(u < 0.55 ? 'smirk' : 'grit_wide');

        // Energetic crawling arms & legs cycle
        const cyc = t * 18;
        tunnelPrisoner.armL.root.rotation.x = -0.8 + Math.sin(cyc) * 0.7;
        tunnelPrisoner.armR.root.rotation.x = -0.8 - Math.sin(cyc) * 0.7;
        tunnelPrisoner.legL.root.rotation.x = 0.5 - Math.sin(cyc) * 0.65;
        tunnelPrisoner.legL.elbow.rotation.x = 0.8;
        tunnelPrisoner.legR.root.rotation.x = 0.5 + Math.sin(cyc) * 0.65;
        tunnelPrisoner.legR.elbow.rotation.x = 0.8;
        tunnelPrisoner.root.position.y += Math.abs(Math.sin(cyc)) * 0.06;

        // Wider Shot 2 camera showing sky + church steeple + townhouses ABOVE and geological strata + brick shaft + tunnel BELOW!
        camPos.set(lerp(-1.45, -0.05, u), lerp(-0.75, -1.05, u), lerp(14.8, 13.4, u));
        camTarget.set(lerp(-1.35, -0.05, u), lerp(-0.95, -1.20, u), 1.45);
        camFov = 46;
      }

      // =====================================================================
      // SHOT 3: BANK VAULT POP-UP -> CONTINUOUS 3D CAMERA PULL-OUT (4.18s - 7.58s)
      // =====================================================================
      else if (t < 7.58) {
        scene.background = new THREE.Color(0x6EB3EE);
        tunnelPrisoner.root.visible = false;
        dioramaWorld.moneySack.group.visible = false;
        dioramaWorld.flyingCash.visible = false;
        dioramaWorld.pulseDots.forEach(d => d.visible = false);
        resetRigPose(vaultPrisoner);

        const hp = dioramaWorld.hatchPos;
        vaultPrisoner.root.position.set(hp.x, 0, hp.z);

        if (t < 4.34) {
          // Pre-burst rattle of golden floor manhole lid ("came up")
          vaultPrisoner.root.position.y = -1.65;
          dioramaWorld.vaultLid.position.set(hp.x, 0.08 + Math.abs(Math.sin(t * 50)) * 0.06, hp.z);
          dioramaWorld.vaultLid.rotation.set(Math.sin(t * 60) * 0.06, 0, Math.cos(t * 50) * 0.06);
        } else if (t < 4.76) {
          // BOOM! Golden lid launches up & spins while happy wide-eyed head peeks out! ("right")
          const u = clamp((t - 4.34) / 0.42, 0, 1);
          vaultPrisoner.setExpression('wide_happy');
          vaultPrisoner.root.position.y = lerp(-1.55, -0.92, easeOutBack(u));
          // Lid parabolic launch
          const lidY = 0.08 + Math.sin(u * Math.PI) * 2.15 + u * 1.38;
          dioramaWorld.vaultLid.position.set(hp.x, lidY, hp.z);
          dioramaWorld.vaultLid.rotation.set(Math.sin(u * Math.PI) * 0.72, u * 1.4, -0.18 * u);
        } else if (t < 5.18) {
          // Heavy golden lid lands RIGHT ON HIS HEAD! Clenched teeth straining ("inside")
          const u = clamp((t - 4.76) / 0.42, 0, 1);
          vaultPrisoner.setExpression('grit_strain');
          const rise = easeOutBack(u);
          vaultPrisoner.root.position.y = lerp(-0.92, -0.32, rise);
          // Squash impact right when lid lands
          const sq = Math.exp(-u * 6) * 0.16;
          vaultPrisoner.squashGroup.scale.set(1 + sq, 1 - sq, 1 + sq * 0.5);
          // Arms bracing rim of golden manhole!
          vaultPrisoner.armL.root.rotation.set(0.1, 0, 0.68);
          vaultPrisoner.armL.elbow.rotation.set(0, 0, -0.45);
          vaultPrisoner.armR.root.rotation.set(0.1, 0, -0.68);
          vaultPrisoner.armR.elbow.rotation.set(0, 0, 0.45);
          // Lid balanced cleanly ABOVE his hair tuft (zero clipping!)
          dioramaWorld.vaultLid.position.set(hp.x, vaultPrisoner.root.position.y + 2.40 - sq * 0.4, hp.z);
          dioramaWorld.vaultLid.rotation.set(0.10, 0.2, 0.13);
        } else if (t < 5.85) {
          // Big proud grin with lid balanced on his head! ("the vault of the")
          vaultPrisoner.setExpression('big_grin');
          const bob = Math.sin(t * 14) * 0.035;
          vaultPrisoner.root.position.y = -0.30 + bob;
          vaultPrisoner.armL.root.rotation.set(0.1, 0, 0.72);
          vaultPrisoner.armL.elbow.rotation.set(0, 0, -0.45);
          vaultPrisoner.armR.root.rotation.set(0.1, 0, -0.72);
          vaultPrisoner.armR.elbow.rotation.set(0, 0, 0.45);
          dioramaWorld.vaultLid.position.set(hp.x, vaultPrisoner.root.position.y + 2.42, hp.z);
          dioramaWorld.vaultLid.rotation.set(0.10, 0.2, 0.11 + bob * 0.5);
        } else {
          // During pull-out: lid slides off to left side of hole, prisoner hops out smiling!
          const u = smoothstep(5.85, 6.25, t);
          vaultPrisoner.setExpression('big_grin');
          vaultPrisoner.root.position.set(lerp(hp.x, hp.x + 0.3, u), lerp(-0.30, 0.0, u), hp.z);
          dioramaWorld.vaultLid.position.set(lerp(hp.x, hp.x - 1.15, u), lerp(2.12, 0.14, u), hp.z);
          dioramaWorld.vaultLid.rotation.set(0.05, 0, lerp(0.11, 0.28, u));
        }

        // --- CAMERA SHOT 3: CLOSE-UP INSIDE VAULT -> EPIC CONTINUOUS 3D PULL-OUT! ---
        if (t < 5.65) {
          const u = smoothstep(4.18, 5.65, t);
          camPos.set(8.8, lerp(-3.05, -2.85, u), lerp(3.45, 3.15, u));
          camTarget.set(8.8, lerp(-3.25, -3.12, u), -4.8);
          camFov = lerp(50, 48, u);
          const sh = impactShake(t, 4.35, 0.10);
          const sh2 = impactShake(t, 4.77, 0.07);
          camPos.x += sh.x + sh2.x;
          camPos.y += sh.y + sh2.y;
          camRoll += sh.roll + sh2.roll;
        } else {
          // 100% REAL CONTINUOUS 3D CAMERA PULL-OUT from Vault -> Full Town (Prison + Street + Bank + Tunnel!)
          const u = easeInOutCubic(clamp((t - 5.65) / 1.35, 0, 1));
          const drift = clamp((t - 7.00) / 0.58, 0, 1);
          camPos.set(
            lerp(8.8, 0.6, u) - drift * 0.3,
            lerp(-2.85, 0.45, u),
            lerp(3.15, 34.5, u) + drift * 0.8
          );
          camTarget.set(
            lerp(8.8, 0.6, u) - drift * 0.25,
            lerp(-3.12, -1.65, u),
            lerp(-4.8, -1.5, u)
          );
          camFov = lerp(48, 49, u);
        }
      }

      // =====================================================================
      // SHOT 4: ROBBING THE VAULT & REALIZING HE'S TRAPPED (7.58s - 11.18s)
      // =====================================================================
      else if (t < 11.18) {
        scene.background = new THREE.Color(0x142648);
        tunnelPrisoner.root.visible = false;
        dioramaWorld.pulseDots.forEach(d => d.visible = false);
        resetRigPose(vaultPrisoner);

        const hp = dioramaWorld.hatchPos;
        // Golden manhole lid sits propped beside open floor hole on the left
        dioramaWorld.vaultLid.position.set(hp.x - 1.12, 0.15, hp.z + 0.08);
        dioramaWorld.vaultLid.rotation.set(0.05, 0, 0.26);

        const sack = dioramaWorld.moneySack;
        sack.group.visible = true;
        sack.group.rotation.set(0, 0, 0);
        sack.group.scale.set(1, 1, 1);

        if (t < 8.18) {
          // Beat 4A: Smug grin stuffing yellow-banded cash bundles into open "$ No. 7" sack! ("Even if")
          const u = clamp((t - 7.58) / 0.60, 0, 1);
          vaultPrisoner.setExpression('smug_grin');
          vaultPrisoner.root.position.set(0.55, 0.0, 0.48);
          vaultPrisoner.root.rotation.y = 0.05;

          // Open sack in foreground directly in front of prisoner!
          sack.group.position.set(0.55, 0.0, 1.32);
          sack.collar.scale.set(1.18, 1.0, 1.18);
          sack.innerHole.visible = true;

          // Rapid cash-stuffing cycle (2 stacks dropped in!)
          const cyc = (u * 2.2) % 1.0;
          dioramaWorld.flyingCash.visible = true;
          dioramaWorld.flyingCash.position.set(
            lerp(1.45, 0.55, smoothstep(0.0, 0.55, cyc)),
            lerp(1.15, 0.65, smoothstep(0.35, 1.0, cyc)) + Math.sin(cyc * Math.PI) * 0.32,
            lerp(0.55, 1.32, smoothstep(0.0, 0.65, cyc))
          );
          dioramaWorld.flyingCash.rotation.set(cyc * 0.6, 0.2, cyc * 0.4);

          // Sack bounces slightly as cash drops in
          const bounce = Math.sin(cyc * Math.PI) * 0.08;
          sack.group.scale.set(1 + bounce, 1 - bounce * 0.8, 1 + bounce);

          // Animated arms scooping & pushing cash into bag
          const armSwing = Math.sin(cyc * Math.PI * 2);
          vaultPrisoner.armL.root.rotation.set(-0.95 + armSwing * 0.25, 0, -0.25);
          vaultPrisoner.armR.root.rotation.set(-1.05 - armSwing * 0.35, 0, 0.35);
          vaultPrisoner.bodyGroup.rotation.x = 0.14 + Math.abs(armSwing) * 0.08;
          vaultPrisoner.headGroup.rotation.z = armSwing * 0.07;

          camPos.set(9.20, -2.70, 3.25);
          camTarget.set(9.10, -3.55, -2.0);
          camFov = 48;
        } else if (t < 8.40) {
          // Beat 4B: Excited wide-eyed grin hefting the bulging sack! ("he robs")
          const u = clamp((t - 8.18) / 0.22, 0, 1);
          dioramaWorld.flyingCash.visible = false;
          vaultPrisoner.setExpression('excited_teeth');
          vaultPrisoner.root.position.set(0.55, 0.0, 0.48);
          vaultPrisoner.root.rotation.y = lerp(0.05, 0.65, u);
          vaultPrisoner.squashGroup.scale.set(1.06, 0.94, 1.04);
          vaultPrisoner.armL.root.rotation.set(-0.9, 0, -0.35);
          vaultPrisoner.armR.root.rotation.set(-0.9, 0, 0.35);
          // Sack tied shut & lifted!
          sack.collar.scale.set(0.62, 1.15, 0.62);
          sack.innerHole.visible = false;
          sack.group.position.set(lerp(0.55, 0.80, u), lerp(0.0, 0.65, u), lerp(1.32, 0.72, u));
          sack.group.scale.setScalar(0.92);

          camPos.set(9.15, -2.68, 3.18);
          camTarget.set(9.05, -3.45, -2.2);
          camFov = 48;
        } else if (t < 9.88) {
          // Beat 4C: TURNS 180° AWAY ("CFSP" on back!) & walks briskly to giant locked vault door carrying sack!
          const u = clamp((t - 8.40) / 1.48, 0, 1);
          dioramaWorld.flyingCash.visible = false;
          vaultPrisoner.setExpression('smug_grin');
          const px = lerp(0.55, 0.0, easeInOutCubic(u));
          const pz = lerp(0.48, -2.18, easeInOutCubic(u));
          const stride = u * Math.PI * 6.0;
          const bob = Math.abs(Math.sin(stride)) * 0.09;

          vaultPrisoner.root.position.set(px, bob, pz);
          vaultPrisoner.root.rotation.y = lerp(0.65, Math.PI, smoothstep(0.0, 0.16, u));
          vaultPrisoner.bodyGroup.rotation.z = Math.sin(stride) * 0.07;

          // Full walk leg stride + arms hugging sack in front
          vaultPrisoner.legL.root.rotation.x = Math.sin(stride) * 0.55;
          vaultPrisoner.legL.elbow.rotation.x = Math.max(0, -Math.sin(stride)) * 0.55;
          vaultPrisoner.legR.root.rotation.x = -Math.sin(stride) * 0.55;
          vaultPrisoner.legR.elbow.rotation.x = Math.max(0, Math.sin(stride)) * 0.55;
          vaultPrisoner.armL.root.rotation.set(-0.95, 0, -0.35);
          vaultPrisoner.armR.root.rotation.set(-0.95, 0, 0.35);

          // Sack carried in front of his chest (toward vault door)
          sack.collar.scale.set(0.62, 1.15, 0.62);
          sack.innerHole.visible = false;
          sack.group.scale.setScalar(0.90);
          const fwdX = Math.sin(vaultPrisoner.root.rotation.y);
          const fwdZ = Math.cos(vaultPrisoner.root.rotation.y);
          sack.group.position.set(px + fwdX * 0.45, 0.58 + bob * 1.2, pz + fwdZ * 0.45);
          sack.group.rotation.y = vaultPrisoner.root.rotation.y;

          // Smooth cinematic dolly-in behind him toward the massive circular vault door
          camPos.set(lerp(9.15, 8.80, u), lerp(-2.68, -2.60, u), lerp(3.18, 2.75, u));
          camTarget.set(lerp(9.05, 8.80, u), lerp(-3.45, -2.92, u), lerp(-2.2, -5.0, u));
          camFov = lerp(48, 47, u);
        } else if (t < 10.58) {
          // Beat 4D: Sets sack on floor & tries knocking/yanking the colossal locked vault door! ("the vault with a")
          const u = clamp((t - 9.88) / 0.70, 0, 1);
          dioramaWorld.flyingCash.visible = false;
          vaultPrisoner.root.position.set(0.0, 0.0, -2.18);
          vaultPrisoner.root.rotation.y = Math.PI; // back ("CFSP") visible to camera!

          // Money sack sits down on floor right beside him
          sack.collar.scale.set(0.62, 1.15, 0.62);
          sack.innerHole.visible = false;
          sack.group.scale.setScalar(0.90);
          sack.group.position.set(0.66, 0.0, -2.02);

          // Knocking & tugging motion on the vault door!
          const tug = Math.sin(u * Math.PI * 6);
          vaultPrisoner.armR.root.rotation.set(-1.65 + tug * 0.35, 0, 0.25);
          vaultPrisoner.armR.elbow.rotation.set(-0.6, 0, 0);
          vaultPrisoner.armL.root.rotation.set(-1.35 - tug * 0.25, 0, -0.25);
          vaultPrisoner.bodyGroup.rotation.x = 0.10 + Math.abs(tug) * 0.08;
          // Tiny frustrated rattle of the giant vault wheel (it won't open!)
          dioramaWorld.wheelGroup.rotation.z = tug * 0.035;

          camPos.set(8.80, -2.60, lerp(2.75, 2.45, u));
          camTarget.set(8.80, -2.92, -5.0);
          camFov = lerp(47, 45, u);
        } else {
          // Beat 4E: Turns around to face camera with deadpan annoyed frown! ("tunnel")
          const u = clamp((t - 10.58) / 0.60, 0, 1);
          dioramaWorld.flyingCash.visible = false;
          dioramaWorld.wheelGroup.rotation.z = 0;
          vaultPrisoner.setExpression('annoyed_frown');
          vaultPrisoner.root.position.set(0.0, 0.0, -2.18);
          vaultPrisoner.root.rotation.y = lerp(Math.PI, 0.0, easeOutBack(clamp(u * 2.2, 0, 1)));

          // One arm raised in helpless head-scratch / "seriously?" pose
          vaultPrisoner.armR.root.rotation.set(-1.45, 0, -0.45);
          vaultPrisoner.armR.elbow.rotation.set(0, 0, 1.45);
          vaultPrisoner.armL.root.rotation.set(0.05, 0, 0.28);
          vaultPrisoner.headGroup.rotation.z = -0.08 + Math.sin(t * 5) * 0.03;
          // Subtle VO reactive head micro-bounce
          vaultPrisoner.headGroup.position.y = 1.04 + rms * 0.035;

          sack.collar.scale.set(0.62, 1.15, 0.62);
          sack.innerHole.visible = false;
          sack.group.scale.setScalar(0.90);
          sack.group.position.set(0.66, 0.0, -2.02);

          camPos.set(8.80, -2.62, lerp(2.45, 2.25, u));
          camTarget.set(8.80, -2.95, -5.0);
          camFov = lerp(45, 44, u);
        }
      }

      // =====================================================================
      // SHOT 5: WIDE RETURN REVEAL — "ONLY LEADS BACK" (11.18s - 12.00s)
      // =====================================================================
      else {
        scene.background = new THREE.Color(0x6EB3EE);
        tunnelPrisoner.root.visible = false;
        vaultPrisoner.root.visible = true;
        vaultPrisoner.setExpression('annoyed_frown');
        vaultPrisoner.root.position.set(0.0, 0.0, -2.18);
        vaultPrisoner.root.rotation.y = 0;
        dioramaWorld.flyingCash.visible = false;
        dioramaWorld.moneySack.group.visible = true;
        dioramaWorld.moneySack.group.position.set(0.66, 0.0, -2.02);

        const u = clamp((t - 11.18) / 0.82, 0, 1);
        // Glowing yellow directional pulses racing BACKWARD from Bank Vault -> Prison Cell!
        dioramaWorld.pulseDots.forEach((dot, idx) => {
          dot.visible = true;
          const pu = (u * 1.35 + idx / dioramaWorld.pulseDots.length) % 1.0;
          const pt = dioramaWorld.tunnelCurve.getPoint(pu);
          dot.position.set(pt.x, pt.y, pt.z + 0.28);
          dot.scale.setScalar(0.8 + Math.sin(t * 14 + idx) * 0.25);
        });

        // Wide town panorama framing Prison (left) + Street & Church (center) + Bank & Vault (right) + Tunnel!
        camPos.set(lerp(0.8, -1.4, easeInOutCubic(u)), 0.45, lerp(34.5, 32.5, u));
        camTarget.set(lerp(0.6, -1.5, easeInOutCubic(u)), -1.65, -1.5);
        camFov = 49;
      }

      // Apply camera transform unless user enabled Free Orbit inspect mode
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
