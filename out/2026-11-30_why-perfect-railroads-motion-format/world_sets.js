// RicksClips3000 2.5D Hybrid — Sculpted Zero-Cut 3D World with Real Directional Shadows & Gradients
// Matched frame-by-frame to ref_001.png - ref_024.png ("Why Perfect Railroads Don't Work")

(function () {
  const {
    pbrMat, makeCanvasTex,
    createCanyonStrataTex, createCanyonBumpTex,
    createBallastTex, createBallastBumpTex,
    createWoodTex, createSteelTex,
    createCheckerTileTex, createBrickTex, createSkylightTex,
    createDesertTex, createBannerTex,
    buildSteamLocomotive, buildGoldCoinSack, buildGoldBullionPyramid
  } = window.RC;

  function createGlowTex(innerRGBA, midRGBA, outerRGBA) {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, 124);
      g.addColorStop(0.0, innerRGBA);
      g.addColorStop(0.45, midRGBA);
      g.addColorStop(1.0, outerRGBA);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
  }

  // Bright sunlit sky dome with soft painted clouds & horizon gradient (ref_007, ref_011, ref_020)
  function createDaySkyTex() {
    return makeCanvasTex(1024, 1024, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0.0, '#2B72D6');
      g.addColorStop(0.42, '#62A8F2');
      g.addColorStop(0.74, '#A8D4FC');
      g.addColorStop(1.0, '#D4ECFF');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      const clouds = [
        [180, 190, 270, 60, 0.62], [690, 150, 320, 68, 0.66],
        [450, 310, 350, 56, 0.52], [830, 370, 260, 52, 0.56],
        [160, 440, 250, 50, 0.48], [580, 460, 300, 46, 0.44]
      ];
      clouds.forEach(([cx, cy, rx, ry, a]) => {
        const cg = ctx.createRadialGradient(cx, cy, 12, cx, cy, rx);
        cg.addColorStop(0, `rgba(255, 254, 252, ${a})`);
        cg.addColorStop(0.6, `rgba(246, 251, 255, ${a * 0.48})`);
        cg.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      });
    });
  }

  function createCactusTex() {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#3C7A7C';
      ctx.strokeStyle = '#1B383B';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.roundRect(112, 48, 32, 190, 16); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(62, 102, 54, 24, 12); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(62, 62, 24, 62, 12); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(140, 122, 52, 24, 12); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(168, 80, 24, 64, 12); ctx.fill(); ctx.stroke();
    });
  }

  // Sculpted, vertex-displaced curved canyon cliff (replaces flat blocky boxes!)
  function buildSculptedCliff(length, height, material, curveBow = 2.8, ledgeDepth = 1.15) {
    const geo = new THREE.PlaneGeometry(length, height, 36, 18);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) / (length * 0.5); // -1..1 along length
      const v = pos.getY(i) / (height * 0.5); // -1..1 bottom..top
      // Natural curved canyon sweep + stepped horizontal rock strata ledges!
      const curve = (1 - u * u) * curveBow;
      const ledge = Math.sin(v * Math.PI * 4.5) * ledgeDepth * 0.55 + Math.cos(u * 5.0 + v * 3.0) * 0.45;
      const slope = -v * 1.6; // slightly wider at bottom
      pos.setZ(i, curve + ledge + slope);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function buildLatticeTower(height = 30, width = 2.4) {
    const g = new THREE.Group();
    const steelMat = pbrMat(0x5E6A7C, { roughness: 0.46, metalness: 0.65 });
    const legGeo = new THREE.BoxGeometry(0.15, height, 0.15);
    const hw = width * 0.5;
    for (const [lx, lz] of [[-hw, -hw], [hw, -hw], [-hw, hw], [hw, hw]]) {
      const leg = new THREE.Mesh(legGeo, steelMat);
      leg.position.set(lx, -height * 0.5, lz);
      leg.castShadow = true;
      g.add(leg);
    }
    const levels = Math.floor(height / 2.6);
    const barGeoX = new THREE.BoxGeometry(width, 0.11, 0.11);
    const barGeoZ = new THREE.BoxGeometry(0.11, 0.11, width);
    for (let i = 0; i <= levels; i++) {
      const y = -i * 2.6;
      const b1 = new THREE.Mesh(barGeoX, steelMat); b1.position.set(0, y, hw);
      const b2 = new THREE.Mesh(barGeoX, steelMat); b2.position.set(0, y, -hw);
      const b3 = new THREE.Mesh(barGeoZ, steelMat); b3.position.set(hw, y, 0);
      const b4 = new THREE.Mesh(barGeoZ, steelMat); b4.position.set(-hw, y, 0);
      g.add(b1, b2, b3, b4);
    }
    return g;
  }

  // Curved-underside steel arch trestle bridge half (matching ref_011!)
  function buildArchTrestleHalf(span = 22, dir = 1) {
    const g = new THREE.Group();
    const steelMat = pbrMat(0x4E5B6E, { roughness: 0.45, metalness: 0.68 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(span, 0.45, 2.6), steelMat);
    deck.position.set(-dir * span * 0.5, 0, 0);
    deck.castShadow = true;
    deck.receiveShadow = true;
    g.add(deck);

    // Curved arch underside + vertical spandrel columns
    const segs = 9;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const x = -dir * (u * span);
      const drop = 1.2 + u * u * 11.5;
      for (const zOff of [-1.1, 1.1]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.16, drop, 0.16), steelMat);
        col.position.set(x, -drop * 0.5, zOff);
        g.add(col);
      }
      if (i < segs) {
        const u2 = (i + 1) / segs;
        const x2 = -dir * (u2 * span);
        const drop2 = 1.2 + u2 * u2 * 11.5;
        const dx = x2 - x, dy = -(drop2 - drop);
        const len = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        for (const zOff of [-1.1, 1.1]) {
          const chord = new THREE.Mesh(new THREE.BoxGeometry(len, 0.22, 0.22), steelMat);
          chord.position.set((x + x2) * 0.5, -(drop + drop2) * 0.5, zOff);
          chord.rotation.z = ang;
          g.add(chord);
        }
      }
    }

    // Construction crane at tip (x = 0)
    const craneMat = pbrMat(0xDDA030, { roughness: 0.42, metalness: 0.5 });
    const boom = new THREE.Mesh(new THREE.BoxGeometry(0.20, 6.2, 0.20), craneMat);
    boom.position.set(dir * 1.0, 2.8, 0);
    boom.rotation.z = -dir * 0.36;
    boom.castShadow = true;
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.0, 6), pbrMat(0x282C34));
    cable.position.set(dir * 2.0, 3.8, 0);
    g.add(boom, cable);

    return g;
  }

  function buildUnifiedWorld() {
    const group = new THREE.Group();
    group.name = 'UnifiedZeroCutRailroadWorld';

    // Bright daylight sun + real 2048x2048 PCFSoftShadowMap that tracks active camera zone!
    const hemi = new THREE.HemisphereLight(0xC6E4FF, 0xE88850, 1.15);
    const sun = new THREE.DirectionalLight(0xFFF6E2, 1.85);
    sun.position.set(-18, 28, 18);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.02;
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 130;
    sun.shadow.camera.left = -26;
    sun.shadow.camera.right = 26;
    sun.shadow.camera.top = 26;
    sun.shadow.camera.bottom = -26;
    const sunTarget = new THREE.Object3D();
    sun.target = sunTarget;
    const fillSun = new THREE.DirectionalLight(0xB8D6FF, 0.42);
    fillSun.position.set(22, 16, -14);
    group.add(hemi, sun, sunTarget, fillSun);

    function updateSunForTarget(targetVec) {
      sunTarget.position.set(targetVec.x, Math.max(-4, targetVec.y), targetVec.z);
      sun.position.set(targetVec.x - 18, Math.max(-4, targetVec.y) + 26, targetVec.z + 14);
      sunTarget.updateMatrixWorld();
    }

    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(280, 28, 18),
      new THREE.MeshBasicMaterial({ map: createDaySkyTex(), side: THREE.BackSide, fog: false })
    );
    skyDome.position.set(0, 0, 80);
    group.add(skyDome);

    const strataMat = pbrMat(0xFFFFFF, {
      map: createCanyonStrataTex(3, 1, false),
      bumpMap: createCanyonBumpTex(3, 1),
      bumpScale: 0.35,
      roughness: 0.88,
      side: THREE.DoubleSide
    });
    const abyssStrataMat = pbrMat(0xFFFFFF, {
      map: createCanyonStrataTex(3, 1, true),
      bumpMap: createCanyonBumpTex(3, 1),
      bumpScale: 0.30,
      roughness: 0.88,
      side: THREE.DoubleSide
    });
    const ballastMat = pbrMat(0xFFFFFF, {
      map: createBallastTex(2, 16),
      bumpMap: createBallastBumpTex(2, 16),
      bumpScale: 0.14,
      roughness: 0.92
    });
    const tieWoodMat = pbrMat(0xFFFFFF, {
      map: createWoodTex('#A88A6E', '#785E48', 1, 1),
      roughness: 0.84
    });
    const steelMat = pbrMat(0xFFFFFF, {
      map: createSteelTex(1, 10),
      roughness: 0.28,
      metalness: 0.75
    });

    // =======================================================================
    // ZONE 1 (z = -24 .. +14): SCULPTED CANYON TRACK & TUNNEL (ref_001 - ref_007)
    // =======================================================================
    const ballastBed = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.45, 38), ballastMat);
    ballastBed.position.set(0, -0.22, -5);
    ballastBed.receiveShadow = true;
    group.add(ballastBed);

    // Warm orange canyon dirt shoulder on left/right (matching ref_001 & ref_007!)
    const shoulderMat = pbrMat(0xE2793E, { roughness: 0.90 });
    const shoulder = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.55, 38), shoulderMat);
    shoulder.position.set(0, -0.32, -5);
    shoulder.receiveShadow = true;
    group.add(shoulder);

    // Wooden railroad ties casting crisp shadows onto the ballast!
    const tieGeo = new THREE.BoxGeometry(2.35, 0.14, 0.24);
    for (let z = -22; z <= 13.5; z += 0.56) {
      const tie = new THREE.Mesh(tieGeo, tieWoodMat);
      tie.position.set(0, 0.05, z);
      tie.castShadow = true;
      tie.receiveShadow = true;
      group.add(tie);
    }

    // Twin Steel Rails (finger-wide 39-ft expansion gap at z = 1.8)
    const railR = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 38), steelMat);
    railR.position.set(0.76, 0.19, -5);
    railR.castShadow = true; railR.receiveShadow = true;
    const railLBack = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 25.6), steelMat);
    railLBack.position.set(-0.76, 0.19, -11.2);
    railLBack.castShadow = true; railLBack.receiveShadow = true;
    const railLFront = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 11.8), steelMat);
    railLFront.position.set(-0.76, 0.19, 7.8);
    railLFront.castShadow = true; railLFront.receiveShadow = true;
    group.add(railR, railLBack, railLFront);

    // Sculpted -X Canyon Wall (LEFT in S1 looking -Z, becomes tall sunlit orange RIGHT cliff in S2 looking +Z — matches ref_001 & ref_007!)
    const leftCliffZ1 = buildSculptedCliff(42, 20, strataMat, 2.2, 1.45);
    leftCliffZ1.rotation.y = Math.PI / 2;
    leftCliffZ1.position.set(-5.6, 8.6, -1);
    group.add(leftCliffZ1);

    // Sculpted +X Canyon Wall (RIGHT in S1 looking -Z, stops at z = 0 so S2 opens to bright blue sky on LEFT — matches ref_007!)
    const rightCliffZ1 = buildSculptedCliff(22, 16, strataMat, 1.8, 1.1);
    rightCliffZ1.rotation.y = -Math.PI / 2;
    rightCliffZ1.position.set(5.4, 6.8, -10);
    group.add(rightCliffZ1);

    // Overhead shadow-caster ridge at z = -9 so mid-track behind Engineer gets the authentic blue shadow band (ref_001!)
    const shadowLedge = new THREE.Mesh(new THREE.BoxGeometry(10, 1.5, 11), strataMat);
    shadowLedge.position.set(-6.5, 11.2, -9.5);
    shadowLedge.castShadow = true;
    group.add(shadowLedge);

    // Tunnel Portal at z = -19
    const tunnelFace = new THREE.Mesh(new THREE.BoxGeometry(20, 14, 3.5), strataMat);
    tunnelFace.position.set(0, 6.2, -20.8);
    tunnelFace.receiveShadow = true;
    group.add(tunnelFace);

    const tunnelVoid = new THREE.Mesh(
      new THREE.CylinderGeometry(2.15, 2.15, 4.4, 18, 1, false, 0, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0x100C10 })
    );
    tunnelVoid.rotation.z = Math.PI / 2;
    tunnelVoid.rotation.y = Math.PI / 2;
    tunnelVoid.position.set(0, 2.0, -19.2);
    group.add(tunnelVoid);

    const tunnelArch = new THREE.Mesh(
      new THREE.TorusGeometry(2.30, 0.34, 10, 20, Math.PI),
      pbrMat(0x745044, { roughness: 0.85 })
    );
    tunnelArch.position.set(0, 2.0, -18.9);
    tunnelArch.castShadow = true;
    group.add(tunnelArch);

    // Telegraph poles casting real shadows onto the orange dirt shoulder (ref_001 & ref_007!)
    const poleMat = pbrMat(0x4E382C, { roughness: 0.86 });
    for (const [px, pz] of [[-2.8, -15], [-2.8, -8], [2.9, 5], [2.9, 11]]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 5.2, 8), poleMat);
      pole.position.set(px, 2.5, pz);
      pole.castShadow = true;
      const cross = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.08), poleMat);
      cross.position.set(px, 4.6, pz);
      cross.castShadow = true;
      group.add(pole, cross);
    }

    const cactusMat = new THREE.MeshBasicMaterial({ map: createCactusTex(), transparent: true, alphaTest: 0.25, side: THREE.DoubleSide });
    [[-3.6, 1.35, -9], [-3.8, 1.45, -4], [3.5, 1.35, 7]].forEach(([x, y, z]) => {
      const c = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.2), cactusMat);
      c.position.set(x, y, z);
      group.add(c);
    });

    const loco = buildSteamLocomotive();
    loco.group.position.set(0, 0.24, -14.5);
    group.add(loco.group);

    const glowTex = createGlowTex('rgba(255,248,195,0.98)', 'rgba(255,205,95,0.42)', 'rgba(255,180,60,0.0)');
    const headlightGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false
    }));
    headlightGlow.scale.set(3.4, 3.4, 1);
    headlightGlow.position.set(0, 2.05, 1.65);
    loco.group.add(headlightGlow);

    const smokeTex = createGlowTex('rgba(36,32,38,0.82)', 'rgba(26,22,28,0.42)', 'rgba(18,16,22,0)');
    const smokePuffs = [];
    for (let i = 0; i < 14; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false }));
      group.add(sp);
      smokePuffs.push(sp);
    }

    const sparkTex = createGlowTex('rgba(255,250,185,1.0)', 'rgba(255,165,45,0.82)', 'rgba(255,100,0,0)');
    const sparks = [];
    for (let i = 0; i < 12; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({
        map: sparkTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false
      }));
      sp.scale.set(0.24, 0.24, 1);
      group.add(sp);
      sparks.push(sp);
    }

    // =======================================================================
    // ZONE 2 (z = +14 .. +80): DEEP COBALT CANYON ABYSS & TWIN ARCH TRESTLES (ref_011, ref_017)
    // =======================================================================
    const abyssFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(280, 280),
      new THREE.MeshBasicMaterial({ color: 0x1644AE })
    );
    abyssFloor.rotation.x = -Math.PI / 2;
    abyssFloor.position.set(0, -36, 65);
    group.add(abyssFloor);

    // Curved sculpted canyon gorge walls framing the twin bridges dramatically (ref_011..ref_016!)
    const leftGorgeWall = buildSculptedCliff(136, 56, abyssStrataMat, 5.5, 1.8);
    leftGorgeWall.rotation.y = Math.PI / 2 - 0.08;
    leftGorgeWall.position.set(-20, -13, 76);
    const rightGorgeWall = buildSculptedCliff(136, 56, abyssStrataMat, 5.5, 1.8);
    rightGorgeWall.rotation.y = -Math.PI / 2 + 0.08;
    rightGorgeWall.position.set(19, -13, 76);
    const farGorgeWall = buildSculptedCliff(120, 48, abyssStrataMat, 6.0, 1.4);
    farGorgeWall.rotation.y = Math.PI + 0.22;
    farGorgeWall.position.set(-2, -16, 134);
    group.add(leftGorgeWall, rightGorgeWall, farGorgeWall);

    // Translucent deep cobalt canyon mist HORIZONTAL layers in the gorge bottom (z = 20..125)
    const mistTex = createGlowTex('rgba(24,76,196,0.92)', 'rgba(34,94,218,0.68)', 'rgba(42,110,232,0.0)');
    for (const [mz, my, sx, sz] of [[56, -12, 130, 108], [72, -22, 150, 118]]) {
      const mp = new THREE.Mesh(
        new THREE.PlaneGeometry(sx, sz),
        new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, depthWrite: false, side: THREE.DoubleSide })
      );
      mp.rotation.x = -Math.PI / 2;
      mp.position.set(0, my, mz);
      mp.userData.skipOutline = true;
      group.add(mp);
    }

    // Twin Curved-Arch Steel Trestle Bridges spanning upper canyon skyline (ref_011 - ref_014!)
    const leftBridge = buildArchTrestleHalf(28, 1);
    leftBridge.position.set(-4.2, 4.4, 64);
    const rightBridge = buildArchTrestleHalf(28, -1);
    rightBridge.position.set(4.2, 4.4, 64);
    group.add(leftBridge, rightBridge);

    // Foreground steel lattice trestle tower + crane on right side (ref_011!)
    const fgTower = buildLatticeTower(34, 2.8);
    fgTower.position.set(6.2, -1.6, 44);
    const fgDeck = new THREE.Mesh(new THREE.BoxGeometry(10, 0.4, 2.2), pbrMat(0x5B6778, { roughness: 0.46, metalness: 0.65 }));
    fgDeck.position.set(10.2, -1.4, 44);
    fgDeck.castShadow = true;
    const fgCrane = new THREE.Mesh(new THREE.BoxGeometry(0.18, 5.2, 0.18), pbrMat(0xD89A2C));
    fgCrane.position.set(4.8, 1.0, 44);
    fgCrane.rotation.z = 0.36;
    group.add(fgTower, fgDeck, fgCrane);

    // Narrow Sunlit Tan Plank Beam jutting over the cobalt abyss with 3D bolt heads (ref_017!)
    const plankBeam = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 10.5), tieWoodMat);
    plankBeam.position.set(-0.2, -1.8, 34);
    plankBeam.castShadow = true;
    plankBeam.receiveShadow = true;
    group.add(plankBeam);

    const boltMat = pbrMat(0xBCC6D4, { roughness: 0.35, metalness: 0.8 });
    for (const bz of [31.5, 35.0, 37.2]) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 12), boltMat);
      bolt.position.set(-0.2, -1.60, bz);
      bolt.castShadow = true;
      group.add(bolt);
    }

    // =======================================================================
    // ZONE 3 & 4 (Curved past canyon bend so zero station peeks through bridge gap!)
    // =======================================================================
    const farZonesGroup = new THREE.Group();
    farZonesGroup.position.set(-55, 0, 62);
    farZonesGroup.rotation.y = -0.45;
    group.add(farZonesGroup);

    const desertFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(110, 52),
      pbrMat(0xFFFFFF, { map: createDesertTex(4, 4), roughness: 0.90 })
    );
    desertFloor.rotation.x = -Math.PI / 2;
    desertFloor.position.set(0, 0.0, 103);
    desertFloor.receiveShadow = true;
    farZonesGroup.add(desertFloor);

    // Distant flat-topped mesas & small railroad town silhouettes (ref_020!)
    const mesaMat = pbrMat(0xCC7256, { roughness: 0.92 });
    [[-34, 4.5, 118, 18, 9, 10], [34, 4.0, 116, 20, 8, 10]].forEach(([x, y, z, w, h, d]) => {
      const mesa = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mesaMat);
      mesa.position.set(x, y, z);
      farZonesGroup.add(mesa);
    });
    const townMat = pbrMat(0x6E5650, { roughness: 0.85 });
    for (const [bx, bz, bh] of [[-5.5, 114, 2.4], [5.5, 114, 2.2], [-7.2, 118, 3.0], [7.0, 118, 2.8]]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(2.6, bh, 3.6), townMat);
      b.position.set(bx, bh * 0.5, bz);
      b.castShadow = true; b.receiveShadow = true;
      farZonesGroup.add(b);
    }

    // Desert railroad tracks leading directly into Union Station
    const desertRailL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 48), steelMat);
    desertRailL.position.set(-0.76, 0.12, 103);
    const desertRailR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 48), steelMat);
    desertRailR.position.set(0.76, 0.12, 103);
    farZonesGroup.add(desertRailL, desertRailR);
    for (let z = 81; z <= 125; z += 0.95) {
      const tie = new THREE.Mesh(tieGeo, tieWoodMat);
      tie.position.set(0, 0.04, z);
      tie.castShadow = true; tie.receiveShadow = true;
      farZonesGroup.add(tie);
    }

    // =======================================================================
    // ZONE 4: GRAND UNION STATION + GOLD PYRAMID
    // =======================================================================
    const stationFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 34),
      pbrMat(0xFFFFFF, { map: createCheckerTileTex(8, 11), roughness: 0.42 })
    );
    stationFloor.rotation.x = -Math.PI / 2;
    stationFloor.position.set(0, 0.01, 141);
    stationFloor.receiveShadow = true;
    farZonesGroup.add(stationFloor);

    const carpet = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.04, 32),
      pbrMat(0xD4262A, { roughness: 0.78 })
    );
    carpet.position.set(0, 0.03, 141);
    carpet.receiveShadow = true;
    farZonesGroup.add(carpet);

    const brickMat = pbrMat(0xFFFFFF, { map: createBrickTex(5, 3), roughness: 0.85 });
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(1.0, 7.2, 32), brickMat);
    leftWall.position.set(-9.2, 3.6, 141);
    leftWall.castShadow = true; leftWall.receiveShadow = true;
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(1.0, 7.2, 18), brickMat);
    rightWall.position.set(9.2, 3.6, 134);
    rightWall.castShadow = true; rightWall.receiveShadow = true;
    farZonesGroup.add(leftWall, rightWall);

    const skylight = new THREE.Mesh(
      new THREE.CylinderGeometry(9.2, 9.2, 30, 24, 1, true, 0, Math.PI),
      new THREE.MeshBasicMaterial({ map: createSkylightTex(), transparent: true, side: THREE.DoubleSide })
    );
    skylight.rotation.z = Math.PI / 2;
    skylight.rotation.y = Math.PI / 2;
    skylight.position.set(0, 6.2, 141);
    farZonesGroup.add(skylight);

    const archMat = pbrMat(0x2F3B52, { roughness: 0.45, metalness: 0.65 });
    for (let z = 127; z <= 155; z += 4.6) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(9.1, 0.22, 8, 28, Math.PI), archMat);
      rib.position.set(0, 6.2, z);
      rib.castShadow = true;
      farZonesGroup.add(rib);
    }

    const towerBase = new THREE.Mesh(new THREE.BoxGeometry(7.2, 6.5, 2.2), brickMat);
    towerBase.position.set(0, 3.25, 155.5);
    const towerDome = new THREE.Mesh(new THREE.SphereGeometry(2.2, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), pbrMat(0x4E8E6E, { roughness: 0.45, metalness: 0.4 }));
    towerDome.position.set(0, 6.5, 155.5);
    const clockFace = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.14, 16), new THREE.MeshBasicMaterial({ color: 0xFAF8F0 }));
    clockFace.rotation.x = Math.PI / 2;
    clockFace.position.set(0, 5.2, 154.35);
    farZonesGroup.add(towerBase, towerDome, clockFace);

    const banner = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 1.65, 0.16),
      new THREE.MeshBasicMaterial({ map: createBannerTex() })
    );
    banner.position.set(0, 3.65, 138.8);
    farZonesGroup.add(banner);

    const goldPyramid = buildGoldBullionPyramid();
    goldPyramid.position.set(0, 0.05, 143.2);
    farZonesGroup.add(goldPyramid);

    const frontPedestal = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.85, 1.05), pbrMat(0x3B2A22, { roughness: 0.72 }));
    frontPedestal.position.set(0.76, 0.45, 139.6);
    frontPedestal.castShadow = true; frontPedestal.receiveShadow = true;
    const pedRim = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.10, 1.12), pbrMat(0xD87630));
    pedRim.position.set(0.76, 0.88, 139.6);
    farZonesGroup.add(frontPedestal, pedRim);

    const sackFront = buildGoldCoinSack(0.88); sackFront.position.set(0.76, 0.92, 139.6); sackFront.rotation.y = Math.PI * 0.5;
    const sackTopL = buildGoldCoinSack(0.76); sackTopL.position.set(0.68, 2.20, 143.0); sackTopL.rotation.y = Math.PI * 0.5;
    const sackTopR = buildGoldCoinSack(0.76); sackTopR.position.set(-0.18, 2.20, 143.2); sackTopR.rotation.y = Math.PI * 0.5;
    farZonesGroup.add(sackFront, sackTopL, sackTopR);

    // =======================================================================
    // ZONE 5 (x = +28, z = +162): SCULPTED CANYON RIM & CREW LUNCH BEAM (ref_024!)
    // =======================================================================
    const rearAbyssFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(180, 140),
      new THREE.MeshBasicMaterial({ color: 0x1E54BE })
    );
    rearAbyssFloor.rotation.x = -Math.PI / 2;
    rearAbyssFloor.position.set(36, -34, 180);
    group.add(rearAbyssFloor);

    // Sculpted curving sunlit orange-red canyon cliff sweeping back on the LEFT (viewer's left when looking +Z!)
    const rearCliff = buildSculptedCliff(48, 26, abyssStrataMat, 4.5, 1.35);
    rearCliff.rotation.y = -Math.PI / 2 + 0.32;
    rearCliff.position.set(36.5, -1.5, 174);
    group.add(rearCliff);

    // Sunlit wooden Lunch Beam spanning diagonally over the abyss + steel truss below
    const lunchBeam = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.42, 0.65), tieWoodMat);
    lunchBeam.position.set(28, 0.9, 162);
    lunchBeam.castShadow = true; lunchBeam.receiveShadow = true;
    const lunchTruss = buildLatticeTower(22, 1.8);
    lunchTruss.position.set(32.2, 0.7, 162);
    group.add(lunchBeam, lunchTruss);

    return { group, loco, smokePuffs, sparks, plankBeam, lunchBeam, updateSunForTarget };
  }

  window.RC_WORLDS = { buildUnifiedWorld };
})();
