// RicksClips3000 High-Fidelity Three.js Replica (v2) — "Why Samurai Feared The Flying Thunder"
// High-detail PBR + Soft-Shadow + Atmospheric-Fog 3D Worlds matching @RicksClips3000 frame-by-frame

(function () {
  const { pbrMat, charMat, addInkOutline, makeCanvasTex, INK_COLOR } = window.RC;

  // Shared soft radial glow texture for fire, moon, lantern, brazier, and ground pools
  function createGlowTex(innerRGBA, midRGBA, outerRGBA) {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, 8, w / 2, h / 2, 126);
      g.addColorStop(0.0, innerRGBA);
      g.addColorStop(0.42, midRGBA);
      g.addColorStop(1.0, outerRGBA);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
  }

  // Feathery alpha-masked moonlit meadow grass / silver-tipped pampas reeds texture (replaces blocky cones!)
  function createFeatheryGrassTex(silverTips = false) {
    return makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < 68; i++) {
        const bx = (i / 68) * w + ((i * 37) % 19 - 9);
        const bh = h * (0.48 + ((i * 53) % 48) / 100);
        const lean = ((i % 7) - 3) * 18;
        const g = ctx.createLinearGradient(bx, h, bx + lean, h - bh);
        g.addColorStop(0.0, '#1D2724');
        g.addColorStop(0.55, silverTips ? '#4B5B58' : '#4E6254');
        g.addColorStop(1.0, silverTips ? '#D4DDD8' : '#8EA08E');
        ctx.strokeStyle = g;
        ctx.lineWidth = 3.2 + (i % 3) * 1.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bx, h);
        ctx.quadraticCurveTo(bx + lean * 0.4, h - bh * 0.55, bx + lean, h - bh);
        ctx.stroke();

        // Feathery silver pampas plume heads for village meadow (frame_0013.jpg!)
        if (silverTips && i % 3 === 0) {
          ctx.fillStyle = 'rgba(220, 228, 222, 0.72)';
          ctx.beginPath();
          ctx.ellipse(bx + lean, h - bh + 12, 7, 26, lean * 0.004, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });
  }

  // =========================================================================
  // WORLD 1: NIGHT BATTLEFIELD (Road Set + Continuous Samurai Valley + Fortress Wall)
  // =========================================================================
  function buildNightBattlefieldWorld() {
    const group = new THREE.Group();
    group.name = 'NightBattlefieldWorld';

    // Atmospheric moonlit lighting with REAL PCFSoftShadowMap!
    const hemi = new THREE.HemisphereLight(0x7B9CD6, 0x2F2924, 0.58);
    const moonDir = new THREE.DirectionalLight(0xC2D9FF, 0.62);
    moonDir.position.set(8, 28, -36);
    moonDir.castShadow = true;
    moonDir.shadow.mapSize.set(1024, 1024);
    moonDir.shadow.camera.near = 2;
    moonDir.shadow.camera.far = 110;
    moonDir.shadow.camera.left = -28;
    moonDir.shadow.camera.right = 28;
    moonDir.shadow.camera.top = 28;
    moonDir.shadow.camera.bottom = -28;
    group.add(hemi, moonDir);

    // Rich nocturnal sky backdrop with streaky storm clouds & distant misty mountains (fog: false so sky stays crisp!)
    const skyTex = makeCanvasTex(1024, 1024, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0.0, '#10182C');
      g.addColorStop(0.32, '#1B2844');
      g.addColorStop(0.62, '#344768');
      g.addColorStop(0.84, '#4C5F7E');
      g.addColorStop(1.0, '#27354D');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // Streaky moonlit cloud bands (matching frame_0001 / frame_0005 / frame_0013!)
      const cloudBands = [
        [180, 140, 240, 24, 0.16], [680, 175, 290, 28, 0.18], [410, 250, 270, 22, 0.14],
        [810, 310, 240, 26, 0.22], [220, 355, 260, 20, 0.20], [560, 415, 310, 22, 0.16]
      ];
      cloudBands.forEach(([cx, cy, rx, ry, a]) => {
        const cg = ctx.createRadialGradient(cx, cy, 10, cx, cy, rx);
        cg.addColorStop(0, `rgba(195, 212, 238, ${a})`);
        cg.addColorStop(1, 'rgba(195, 212, 238, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, -0.05, 0, Math.PI * 2); ctx.fill();
      });

      // Layered misty mountain ridge silhouettes
      ctx.fillStyle = '#384B6E';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.64);
      ctx.quadraticCurveTo(w * 0.20, h * 0.49, w * 0.42, h * 0.61);
      ctx.quadraticCurveTo(w * 0.64, h * 0.47, w * 0.85, h * 0.59);
      ctx.lineTo(w, h * 0.56);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Closer darker mountain saddle with subtle glowing hillside fire cluster (frame_0013.jpg!)
      ctx.fillStyle = '#2B3B58';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.72);
      ctx.quadraticCurveTo(w * 0.30, h * 0.58, w * 0.54, h * 0.68);
      ctx.quadraticCurveTo(w * 0.76, h * 0.55, w, h * 0.69);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Twinkling distant campfires along far right mountain ridge (seen in frame_0013!)
      ctx.fillStyle = 'rgba(255, 195, 115, 0.72)';
      for (let i = 0; i < 48; i++) {
        const fx = w * 0.58 + (i * 29) % (w * 0.24);
        const fy = h * 0.60 + Math.sin(i * 1.4) * 28 + (i % 4) * 10;
        ctx.fillRect(fx, fy, 4, 3);
      }
    });
    const skyPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(290, 140),
      new THREE.MeshBasicMaterial({ map: skyTex, fog: false })
    );
    skyPlane.position.set(0, 30, -118);
    group.add(skyPlane);

    // Giant Luminous Full Moon with soft crater texture + atmospheric halo (fog: false!)
    const moonGroup = new THREE.Group();
    moonGroup.position.set(0, 15.2, -108);
    const moonDiscTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w * 0.45, h * 0.42, 10, w / 2, h / 2, 126);
      g.addColorStop(0, '#FFFDF2');
      g.addColorStop(0.85, '#F5EFE0');
      g.addColorStop(1, '#DDD6C4');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(180, 175, 165, 0.18)';
      ctx.beginPath(); ctx.arc(105, 115, 34, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(160, 145, 22, 0, Math.PI * 2); ctx.fill();
    });
    const moonDisc = new THREE.Mesh(
      new THREE.CircleGeometry(7.2, 48),
      new THREE.MeshBasicMaterial({ map: moonDiscTex, fog: false })
    );
    const moonHalo = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 30),
      new THREE.MeshBasicMaterial({
        map: createGlowTex('rgba(255,250,225,0.52)', 'rgba(195,218,255,0.18)', 'rgba(195,218,255,0)'),
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false
      })
    );
    moonHalo.position.z = -0.25;
    moonGroup.add(moonHalo, moonDisc);
    group.add(moonGroup);

    // High-res PBR Dirt Terrain with subtle Bump Map
    const groundTex = makeCanvasTex(1024, 1024, (ctx, w, h) => {
      ctx.fillStyle = '#4B443E';
      ctx.fillRect(0, 0, w, h);
      // Warm worn center dirt road
      const rg = ctx.createLinearGradient(w * 0.22, 0, w * 0.78, 0);
      rg.addColorStop(0.0, 'rgba(102, 76, 54, 0)');
      rg.addColorStop(0.32, 'rgba(120, 86, 58, 0.85)');
      rg.addColorStop(0.68, 'rgba(120, 86, 58, 0.85)');
      rg.addColorStop(1.0, 'rgba(102, 76, 54, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, w, h);
      // Painterly wheel scuffs, dust grain & pebbles
      for (let i = 0; i < 650; i++) {
        ctx.fillStyle = (i % 2 === 0) ? 'rgba(30, 24, 20, 0.22)' : 'rgba(155, 130, 105, 0.14)';
        ctx.fillRect((i * 97) % w, (i * 61) % h, 6 + (i % 5) * 6, 3 + (i % 3) * 2);
      }
    }, 2, 3);
    const groundBump = makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 1200; i++) {
        const v = 90 + (i * 43) % 75;
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect((i * 71) % w, (i * 53) % h, 6, 6);
      }
    }, 4, 6, true);
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(180, 160),
      pbrMat(0xffffff, { map: groundTex, bumpMap: groundBump, bumpScale: 0.08, roughness: 0.94 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, 0, -34);
    ground.receiveShadow = true;
    group.add(ground);

    const grassCardTex = createFeatheryGrassTex(false);
    const reedCardTex = createFeatheryGrassTex(true);
    const grassCardMat = new THREE.MeshStandardMaterial({
      map: grassCardTex, alphaTest: 0.25, transparent: true, side: THREE.DoubleSide, roughness: 0.92
    });
    const reedCardMat = new THREE.MeshStandardMaterial({
      map: reedCardTex, alphaTest: 0.25, transparent: true, side: THREE.DoubleSide, roughness: 0.88
    });

    function addGrassField(parent, cx, cz, count, spreadX, spreadZ, h, isReeds = false) {
      const mat = isReeds ? reedCardMat : grassCardMat;
      for (let i = 0; i < count; i++) {
        const card = new THREE.Mesh(new THREE.PlaneGeometry(h * 1.15, h), mat);
        const ox = (((i * 47) % 100) / 100 - 0.5) * spreadX;
        const oz = (((i * 73) % 100) / 100 - 0.5) * spreadZ;
        card.position.set(cx + ox, h * 0.45, cz + oz);
        card.rotation.y = ((i * 1.37) % Math.PI) - Math.PI / 2;
        parent.add(card);
      }
    }

    // =======================================================================
    // ZONE 1: DEDICATED CLEAN ROAD & PAPER LANTERN SET (X = -38, Z = +18)
    // Placed off-axis so ZERO samurai banners or moon photobomb Shot 1 (exact frame_0001.jpg!)
    // =======================================================================
    const roadSet = new THREE.Group();
    roadSet.position.set(-38, 0, 18);
    group.add(roadSet);

    // Dedicated moody storm-cloud backdrop behind Road Set (exact frame_0001.jpg palette!)
    const roadSkyTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0.0, '#141B2D');
      g.addColorStop(0.45, '#25334F');
      g.addColorStop(0.78, '#465877');
      g.addColorStop(1.0, '#303F58');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // Streaky horizontal moonlit storm clouds
      ctx.fillStyle = 'rgba(182, 198, 224, 0.22)';
      ctx.beginPath(); ctx.ellipse(w * 0.65, h * 0.34, 210, 26, -0.04, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(w * 0.72, h * 0.46, 185, 18, 0.03, 0, Math.PI * 2); ctx.fill();
      // Distant misty horizon treeline silhouettes
      ctx.fillStyle = '#33435C';
      ctx.fillRect(0, h * 0.68, w, h * 0.32);
    });
    const roadSky = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 20),
      new THREE.MeshBasicMaterial({ map: roadSkyTex, fog: false })
    );
    roadSky.position.set(1.2, 6.5, -14.5);
    roadSet.add(roadSky);

    // Smooth dark blue-slate sloped fortress embankment receding cleanly BEHIND left lantern & Hero (zero occlusion!)
    const embank = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 5.4, 7.0),
      pbrMat(0x414B5C, { roughness: 0.90 })
    );
    embank.position.set(-3.65, 2.15, -6.8);
    embank.rotation.set(0, 0.25, -0.58);
    roadSet.add(embank);

    // Slender Bamboo-Segmented Lantern Pole + Ribbed Golden Paper Lantern on FAR LEFT (exact frame_0001.jpg!)
    const lanternPole = new THREE.Group();
    lanternPole.position.set(-1.32, 0, 1.15);
    const poleMat = pbrMat(0x211E1D, { roughness: 0.55, metalness: 0.35 });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.046, 3.25, 12), poleMat);
    shaft.position.y = 1.625;
    shaft.castShadow = true;
    lanternPole.add(shaft);
    // Bamboo nodes along pole
    for (const ny of [0.8, 1.6, 2.4, 3.15]) {
      const node = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.012, 6, 12), poleMat);
      node.rotation.x = Math.PI / 2;
      node.position.y = ny;
      lanternPole.add(node);
    }
    const hookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 3.24, 0),
      new THREE.Vector3(0.20, 3.36, 0),
      new THREE.Vector3(0.42, 3.18, 0),
      new THREE.Vector3(0.42, 2.75, 0)
    ]);
    lanternPole.add(new THREE.Mesh(new THREE.TubeGeometry(hookCurve, 14, 0.022, 8, false), pbrMat(0xC99E42, { roughness: 0.4, metalness: 0.6 })));

    // Ribbed glowing golden Korean paper lantern texture!
    const lanternTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0.0, '#D8A840');
      g.addColorStop(0.48, '#FBE178');
      g.addColorStop(0.85, '#FFF5B2');
      g.addColorStop(1.0, '#E8A83A');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(65, 42, 12, 0.55)';
      ctx.lineWidth = 5;
      for (let x = 0; x < w; x += 28) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
    });
    const lanternMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 20, 16),
      new THREE.MeshBasicMaterial({ map: lanternTex })
    );
    lanternMesh.scale.set(0.92, 1.18, 0.92);
    lanternMesh.position.set(0.42, 2.48, 0);
    addInkOutline(lanternMesh, 1.06);
    lanternPole.add(lanternMesh);

    // Volumetric lantern glow sprite + warm golden light pool on dirt road below!
    const lanternHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: createGlowTex('rgba(255,228,130,0.65)', 'rgba(255,180,75,0.22)', 'rgba(255,160,60,0)'),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    lanternHalo.scale.set(2.1, 2.1, 1);
    lanternHalo.position.set(0.42, 2.45, 0.12);
    lanternPole.add(lanternHalo);

    const roadGlowPool = new THREE.Mesh(
      new THREE.PlaneGeometry(4.6, 4.2),
      new THREE.MeshBasicMaterial({
        map: createGlowTex('rgba(245,172,92,0.52)', 'rgba(215,132,62,0.22)', 'rgba(180,110,50,0)'),
        transparent: true, depthWrite: false
      })
    );
    roadGlowPool.rotation.x = -Math.PI / 2;
    roadGlowPool.position.set(-0.35, 0.025, 0.65);
    roadSet.add(roadGlowPool);

    const lanternLight = new THREE.PointLight(0xFFBA54, 1.45, 9.0);
    lanternLight.position.set(0.42, 2.30, 0.45);
    lanternLight.castShadow = true;
    lanternPole.add(lanternLight);
    roadSet.add(lanternPole);

    // Dense feathery moonlit meadow grass on right side of road (exact frame_0001.jpg!)
    addGrassField(roadSet, 1.85, -1.6, 18, 3.2, 4.4, 1.25, false);
    addGrassField(roadSet, 2.55, -5.2, 14, 4.2, 4.5, 1.15, true);

    // =======================================================================
    // ZONE 2: FURROWED BOMB TRACK & CINEMATIC 3-SAMURAI CAMPFIRE (Z = +3.0)
    // =======================================================================
    const trackTex = makeCanvasTex(128, 512, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0.0, 'rgba(30, 22, 16, 0.0)');
      g.addColorStop(0.18, 'rgba(72, 54, 40, 0.55)');
      g.addColorStop(0.32, 'rgba(22, 16, 12, 0.88)');
      g.addColorStop(0.68, 'rgba(22, 16, 12, 0.88)');
      g.addColorStop(0.82, 'rgba(72, 54, 40, 0.55)');
      g.addColorStop(1.0, 'rgba(30, 22, 16, 0.0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
    const bombTrack = new THREE.Mesh(
      new THREE.PlaneGeometry(0.46, 1.0),
      new THREE.MeshBasicMaterial({ map: trackTex, transparent: true, depthWrite: false })
    );
    bombTrack.rotation.x = -Math.PI / 2;
    bombTrack.position.set(0.0, 0.025, 10.0);
    bombTrack.visible = false;
    group.add(bombTrack);

    const campGroup = new THREE.Group();
    campGroup.position.set(0, 0, 3.0);
    group.add(campGroup);

    // Rustic weathered wood stool & bench
    const woodTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#744828';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(38, 20, 10, 0.45)';
      ctx.lineWidth = 4;
      for (let y = 10; y < h; y += 18) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.quadraticCurveTo(w / 2, y + 6, w, y - 4); ctx.stroke();
      }
    });
    const woodMat = pbrMat(0xffffff, { map: woodTex, roughness: 0.88 });

    const stool = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.52), woodMat);
    stool.position.set(-1.58, 0.52, 0.0);
    stool.castShadow = true;
    addInkOutline(stool, 1.05);
    campGroup.add(stool);
    for (const [lx, lz] of [[-0.22, -0.18], [0.22, -0.18], [-0.22, 0.18], [0.22, 0.18]]) {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.52, 8), woodMat);
      l.position.set(-1.58 + lx, 0.26, lz);
      campGroup.add(l);
    }

    const benchTop = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.10, 0.54), woodMat);
    benchTop.position.set(-0.20, 0.50, 0.0);
    benchTop.castShadow = true;
    addInkOutline(benchTop, 1.03);
    campGroup.add(benchTop);
    for (const bx of [-1.02, 0.62]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.50, 0.44), woodMat);
      leg.position.set(bx, 0.25, 0);
      campGroup.add(leg);
    }

    // Woven straw bales, wooden supply crates & barrels behind bench (exact frame_0009.jpg!)
    const baleTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#BA8D42';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(95, 62, 18, 0.42)';
      ctx.lineWidth = 4;
      for (let i = 0; i < 45; i++) {
        ctx.beginPath(); ctx.moveTo(0, (i * 19) % h); ctx.lineTo(w, (i * 19 + 8) % h); ctx.stroke();
      }
      // Tied straw ropes
      ctx.fillStyle = '#5E3D1C';
      ctx.fillRect(w * 0.26, 0, 12, h);
      ctx.fillRect(w * 0.72, 0, 12, h);
    });
    const baleMat = pbrMat(0xffffff, { map: baleTex, roughness: 0.94 });
    for (const [bx, by, bz] of [[-0.55, 0.44, -1.1], [0.58, 0.44, -1.25], [2.45, 0.44, -1.35], [-2.85, 0.44, -1.15]]) {
      const bale = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.84, 0.72), baleMat);
      bale.position.set(bx, by, bz);
      bale.castShadow = true;
      addInkOutline(bale, 1.03);
      campGroup.add(bale);
    }

    // Bamboo palisade stakes & feathery grass tufts along camp perimeter
    for (let x = -4.5; x <= 4.5; x += 0.45) {
      if (Math.abs(x) < 2.4) continue;
      const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 1.55, 6), woodMat);
      stake.position.set(x, 0.78, -1.9);
      campGroup.add(stake);
    }
    addGrassField(campGroup, -2.8, -0.6, 8, 2.2, 2.2, 0.95, false);
    addGrassField(campGroup, 3.0, -0.4, 8, 2.2, 2.2, 0.95, false);

    // Tall Japanese Nobori War Banners flanking the Samurai Camp!
    const bannerTex = makeCanvasTex(128, 512, (ctx, w, h) => {
      ctx.fillStyle = '#1B2028';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#ECE7D8';
      ctx.lineWidth = 6;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.strokeStyle = '#F2EFE2';
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(w / 2, 118, 36, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#F2EFE2';
      ctx.beginPath(); ctx.arc(w / 2, 118, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(w / 2 - 5, 195, 10, 235);
    });
    function addNoboriBanner(x, z, h = 4.9) {
      const bg = new THREE.Group();
      bg.position.set(x, 0, z);
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.048, h, 8), pbrMat(0x28211C));
      p.position.y = h / 2;
      bg.add(p);
      const cloth = new THREE.Mesh(
        new THREE.PlaneGeometry(0.66, h * 0.60),
        pbrMat(0xffffff, { map: bannerTex, side: THREE.DoubleSide, roughness: 0.85 })
      );
      cloth.position.set(0.35, h * 0.66, 0);
      bg.add(cloth);
      campGroup.add(bg);
    }
    addNoboriBanner(-3.4, -0.5, 5.1);
    addNoboriBanner(3.3, -0.6, 5.2);
    addNoboriBanner(1.15, -3.4, 4.5);
    addNoboriBanner(-2.4, -4.0, 4.3);

    // CINEMATIC CAMPFIRE: Stones + Logs + Tripod + Glowing Cauldron + Volumetric Fire + Smoke + Sparks!
    const fireGroup = new THREE.Group();
    fireGroup.position.set(1.32, 0, 0.88);
    campGroup.add(fireGroup);

    const stoneMat = pbrMat(0x5A544E, { roughness: 0.92, bumpMap: groundBump, bumpScale: 0.06 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), stoneMat);
      st.scale.set(1.12, 0.66, 1.0);
      st.position.set(Math.cos(a) * 0.56, 0.08, Math.sin(a) * 0.48);
      addInkOutline(st, 1.10);
      fireGroup.add(st);
    }
    for (const rot of [0.42, -0.45, 1.25]) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 0.92, 8), pbrMat(0x52311A));
      log.rotation.set(Math.PI / 2, 0, rot);
      log.position.y = 0.08;
      fireGroup.add(log);
    }
    // Iron cooking tripod & hanging steaming cauldron
    const ironRodMat = pbrMat(0x222226, { roughness: 0.5, metalness: 0.65 });
    const potBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.56, 6), ironRodMat);
    potBar.rotation.z = Math.PI / 2;
    potBar.position.y = 1.22;
    fireGroup.add(potBar);
    for (const px of [-0.76, 0.76]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.24, 6), ironRodMat);
      leg.position.set(px, 0.61, 0);
      fireGroup.add(leg);
    }
    const pot = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 18, 14, 0, Math.PI * 2, Math.PI * 0.25, Math.PI * 0.75),
      pbrMat(0x202226, { roughness: 0.42, metalness: 0.70 })
    );
    pot.position.y = 0.72;
    addInkOutline(pot, 1.06);
    fireGroup.add(pot);
    // Warm golden soup glow inside cauldron
    const soupGlow = new THREE.Mesh(new THREE.CircleGeometry(0.21, 14), new THREE.MeshBasicMaterial({ color: 0xFFE378 }));
    soupGlow.rotation.x = -Math.PI / 2;
    soupGlow.position.y = 0.88;
    fireGroup.add(soupGlow);

    // Animated layered flames + volumetric fire bloom halo + warm ground pool!
    const flameOuter = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 0.92, 12),
      new THREE.MeshBasicMaterial({ color: 0xFF7C1C, transparent: true, opacity: 0.92 })
    );
    flameOuter.position.y = 0.44;
    const flameInner = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.62, 12),
      new THREE.MeshBasicMaterial({ color: 0xFFF6A8 })
    );
    flameInner.position.y = 0.34;
    fireGroup.add(flameOuter, flameInner);

    const fireHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: createGlowTex('rgba(255,215,110,0.85)', 'rgba(255,120,30,0.32)', 'rgba(255,90,20,0)'),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    fireHalo.scale.set(2.4, 2.2, 1);
    fireHalo.position.set(0, 0.55, 0.15);
    fireGroup.add(fireHalo);

    const fireGroundPool = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 4.8),
      new THREE.MeshBasicMaterial({
        map: createGlowTex('rgba(255,148,54,0.58)', 'rgba(220,104,36,0.22)', 'rgba(180,80,25,0)'),
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
      })
    );
    fireGroundPool.rotation.x = -Math.PI / 2;
    fireGroundPool.position.set(0, 0.03, 0);
    fireGroup.add(fireGroundPool);

    // Rising translucent smoke column + dancing glowing orange embers!
    const smokeTex = createGlowTex('rgba(165,175,195,0.28)', 'rgba(130,145,170,0.12)', 'rgba(120,135,160,0)');
    const smokeSprites = [];
    for (let i = 0; i < 7; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false }));
      sp.position.set(0, 1.4 + i * 0.7, 0);
      fireGroup.add(sp);
      smokeSprites.push(sp);
    }
    const embers = [];
    const emberMat = new THREE.MeshBasicMaterial({ color: 0xFFC24C });
    for (let i = 0; i < 14; i++) {
      const em = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), emberMat);
      fireGroup.add(em);
      embers.push(em);
    }

    const fireLight = new THREE.PointLight(0xFF8C30, 1.95, 13.5);
    fireLight.position.set(0, 1.05, 0.45);
    fireLight.castShadow = true;
    fireGroup.add(fireLight);

    // Tall Yari Spear (Samurai 1 left)
    const yariPole = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 3.8, 8), pbrMat(0x36241A));
    yariPole.position.set(-1.12, 1.9, 0.20);
    campGroup.add(yariPole);
    const yariTip = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.40, 6), pbrMat(0xC2CEDC, { roughness: 0.3, metalness: 0.8 }));
    yariTip.position.set(-1.12, 3.92, 0.20);
    campGroup.add(yariTip);

    // =======================================================================
    // ZONE 3: 10,000 SAMURAI ENCAMPMENT VALLEY + KOREAN HANOK VILLAGE (Z = -4 to -44)
    // =======================================================================
    const tentMat = pbrMat(0x64625A, { roughness: 0.92 });
    const tinyFireSpriteMat = new THREE.SpriteMaterial({
      map: createGlowTex('rgba(255,220,120,0.95)', 'rgba(255,130,38,0.45)', 'rgba(255,100,20,0)'),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const tinyFlagMat = pbrMat(0x1D222B);

    for (let i = 0; i < 120; i++) {
      const row = Math.floor(i / 14);
      const col = i % 14;
      const tx = (col - 6.5) * 3.4 + Math.sin(i * 3.7) * 1.3;
      const tz = -4.5 - row * 3.1 + Math.cos(i * 2.1) * 1.1;
      if (tz < -25 && Math.abs(tx) < 10) continue; // Keep Korean village clearing clean
      const tMesh = new THREE.Mesh(new THREE.ConeGeometry(0.82, 1.05, 4), tentMat);
      tMesh.position.set(tx, 0.50, tz);
      tMesh.rotation.y = (i % 4) * 0.4;
      group.add(tMesh);
      if (i % 2 === 0) {
        const sp = new THREE.Sprite(tinyFireSpriteMat);
        sp.scale.set(0.95, 0.95, 1);
        sp.position.set(tx + 0.7, 0.35, tz + 0.5);
        group.add(sp);
      }
      if (i % 3 === 0) {
        const fl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.65, 0.04), tinyFlagMat);
        fl.position.set(tx - 0.7, 0.85, tz);
        group.add(fl);
      }
    }

    // AUTHENTIC MOONLIT KOREAN HANOK COURTYARD VILLAGE (exact frame_0013.jpg!)
    const hanokWinTex = makeCanvasTex(256, 128, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#FFF29C');
      g.addColorStop(1, '#FFD258');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#4A341C';
      ctx.lineWidth = 6;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      for (let x = 28; x < w; x += 28) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 28; y < h; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    });
    const hanokWinMat = new THREE.MeshBasicMaterial({ map: hanokWinTex });
    const villageHouses = [
      [1.1, -31.5, 4.8, 2.1, 3.2, 0xC6A25A, true],   // Foreground thatched choga house dead-center in fly-over!
      [2.4, -36.2, 5.4, 2.5, 3.6, 0x2B3749, false],  // Dark-tiled noble giwa hanok behind
      [-3.8, -34.5, 4.4, 2.0, 3.0, 0xB89652, true],
      [-7.2, -39.5, 4.8, 2.3, 3.4, 0x2B3749, false],
      [7.8, -36.0, 4.5, 2.1, 3.0, 0xB89652, true]
    ];
    villageHouses.forEach(([hx, hz, hw, hh, hd, roofCol, isThatch]) => {
      const hg = new THREE.Group();
      hg.position.set(hx, 0, hz);
      const wall = new THREE.Mesh(new THREE.BoxGeometry(hw, hh, hd), pbrMat(0x6E6054, { roughness: 0.94 }));
      wall.position.y = hh / 2;
      hg.add(wall);
      // Courtyard perimeter wall for main foreground hanok
      if (Math.abs(hx - 2.6) < 0.5) {
        const cWall = new THREE.Mesh(new THREE.BoxGeometry(hw + 2.4, 0.95, 0.25), pbrMat(0x6C5E52));
        cWall.position.set(0.3, 0.48, hd / 2 + 1.2);
        hg.add(cWall);
      }
      const roof = new THREE.Mesh(
        isThatch ? new THREE.SphereGeometry(hw * 0.62, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.48) : new THREE.ConeGeometry(hw * 0.78, 1.35, 4),
        pbrMat(roofCol, { roughness: 0.92 })
      );
      if (isThatch) {
        roof.scale.set(1.05, 0.48, 0.78);
        roof.position.y = hh - 0.15;
      } else {
        roof.position.y = hh + 0.62;
        roof.rotation.y = Math.PI / 4;
      }
      hg.add(roof);
      // Glowing warm Hanji lattice windows on BOTH front (+Z) & back (-Z)
      const win = new THREE.Mesh(new THREE.PlaneGeometry(hw * 0.72, hh * 0.44), hanokWinMat);
      win.position.set(0, hh * 0.52, hd / 2 + 0.04);
      hg.add(win);
      const winBack = win.clone();
      winBack.rotation.y = Math.PI;
      winBack.position.z = -hd / 2 - 0.04;
      hg.add(winBack);
      // Subtle warm glow sprite around windows
      const wGlow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: createGlowTex('rgba(255,222,120,0.45)', 'rgba(255,180,75,0.16)', 'rgba(255,160,60,0)'),
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
      }));
      wGlow.scale.set(hw * 1.1, hh * 0.9, 1);
      wGlow.position.set(0, hh * 0.52, hd / 2 + 0.25);
      hg.add(wGlow);
      group.add(hg);
    });

    // Organic multi-cluster Korean pine/zelkova trees (frame_0013.jpg!)
    function addKoreanTree(tx, tz, sc = 1.0) {
      const tg = new THREE.Group();
      tg.position.set(tx, 0, tz);
      const trMat = pbrMat(0x2E241E, { roughness: 0.95 });
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.10 * sc, 0.17 * sc, 2.7 * sc, 7), trMat);
      trunk.position.y = 1.35 * sc;
      tg.add(trunk);
      const leafMat = pbrMat(0x364E38, { roughness: 0.92 });
      const puffs = [[0, 2.9, 0, 1.25, 0.62], [-0.8, 2.55, 0.2, 0.92, 0.52], [0.85, 2.65, -0.2, 0.95, 0.52], [0.1, 3.25, -0.3, 0.85, 0.48]];
      puffs.forEach(([px, py, pz, r, sy]) => {
        const c = new THREE.Mesh(new THREE.SphereGeometry(r * sc, 12, 10), leafMat);
        c.scale.set(1.15, sy, 1.05);
        c.position.set(px * sc, py * sc, pz * sc);
        tg.add(c);
      });
      group.add(tg);
    }
    addKoreanTree(-2.1, -31.5, 1.22);
    addKoreanTree(-5.4, -30.5, 1.02);
    addKoreanTree(1.0, -31.8, 0.92);
    addKoreanTree(6.8, -33.2, 1.18);
    addKoreanTree(-0.5, -38.5, 1.08);

    // Dense silver-tipped moonlit pampas reeds field in front of the village (exact frame_0013.jpg!)
    addGrassField(group, 0.0, -27.5, 36, 12.0, 5.5, 1.45, true);
    addGrassField(group, 0.0, -45.5, 22, 10.0, 4.0, 1.25, true);

    // =======================================================================
    // ZONE 4: WEATHERED GRANITE JOSEON FORTRESS WALL & BATTLEMENT (Z = -52, Y = +5.2)
    // =======================================================================
    const wallGroup = new THREE.Group();
    wallGroup.position.set(0, 0, -52.0);
    group.add(wallGroup);

    // High-res weathered Korean granite block Albedo + BumpMap (exact frame_0017.jpg!)
    const stoneWallTex = makeCanvasTex(1024, 1024, (ctx, w, h) => {
      ctx.fillStyle = '#8F8478';
      ctx.fillRect(0, 0, w, h);
      const rows = 8;
      const rh = h / rows;
      for (let r = 0; r < rows; r++) {
        const y = r * rh;
        const off = (r % 2) * 110;
        for (let x = -128; x < w + 128; x += 220) {
          const shade = ((r * 7 + x) % 5) * 9 - 18;
          ctx.fillStyle = `rgb(${152 + shade}, ${142 + shade}, ${130 + shade})`;
          ctx.fillRect(x + off + 5, y + 5, 210, rh - 10);
          // Bevel highlight on top edge & shadow on bottom edge
          ctx.fillStyle = 'rgba(255, 250, 240, 0.14)';
          ctx.fillRect(x + off + 5, y + 5, 210, 8);
          ctx.fillStyle = 'rgba(30, 24, 20, 0.25)';
          ctx.fillRect(x + off + 5, y + rh - 12, 210, 8);
          ctx.strokeStyle = '#332C26';
          ctx.lineWidth = 6;
          ctx.strokeRect(x + off + 3, y + 3, 214, rh - 6);
        }
      }
      // Subtle weathered rain streaks & stone speckles
      for (let i = 0; i < 900; i++) {
        ctx.fillStyle = (i % 2 === 0) ? 'rgba(40,34,30,0.16)' : 'rgba(220,212,200,0.12)';
        ctx.fillRect((i * 89) % w, (i * 53) % h, 5, 5);
      }
    }, 2, 1);

    const stoneWallBump = makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#B0B0B0';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#202020';
      ctx.lineWidth = 8;
      const rh = h / 8;
      for (let r = 0; r < 8; r++) {
        const y = r * rh;
        const off = (r % 2) * 55;
        for (let x = -64; x < w + 64; x += 110) {
          ctx.strokeRect(x + off, y, 110, rh);
        }
      }
    }, 2, 1, true);

    const stoneWallMat = pbrMat(0xffffff, { map: stoneWallTex, bumpMap: stoneWallBump, bumpScale: 0.08, roughness: 0.90 });

    // Paved Flagstone Walkway Texture (exact frame_0017.jpg floor!)
    const flagstoneTex = makeCanvasTex(1024, 512, (ctx, w, h) => {
      ctx.fillStyle = '#9D9288';
      ctx.fillRect(0, 0, w, h);
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 8; c++) {
          const s = ((r * 3 + c * 5) % 4) * 8 - 12;
          ctx.fillStyle = `rgb(${164 + s}, ${154 + s}, ${144 + s})`;
          ctx.fillRect(c * 128 + 4, r * 128 + 4, 120, 120);
          ctx.strokeStyle = '#3B322C';
          ctx.lineWidth = 6;
          ctx.strokeRect(c * 128 + 3, r * 128 + 3, 122, 122);
        }
      }
    }, 4, 1);
    const flagstoneMat = pbrMat(0xffffff, { map: flagstoneTex, bumpMap: stoneWallBump, bumpScale: 0.05, roughness: 0.88 });

    // Fortress base + paved walkway top slab
    const wallBase = new THREE.Mesh(new THREE.BoxGeometry(28, 5.2, 4.4), stoneWallMat);
    wallBase.position.set(0, 2.6, 0);
    wallBase.receiveShadow = true;
    wallGroup.add(wallBase);

    const walkway = new THREE.Mesh(new THREE.PlaneGeometry(28, 4.4), flagstoneMat);
    walkway.rotation.x = -Math.PI / 2;
    walkway.position.set(0, 5.21, 0);
    walkway.receiveShadow = true;
    wallGroup.add(walkway);

    // Beveled Crenelated Merlons with top capstones (exact frame_0017.jpg!)
    for (const mx of [-2.85, 2.85]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(4.1, 1.50, 0.56), stoneWallMat);
      m.position.set(mx, 5.95, -1.78);
      m.castShadow = true; m.receiveShadow = true;
      wallGroup.add(m);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(4.24, 0.14, 0.66), pbrMat(0xABA094, { roughness: 0.85 }));
      cap.position.set(mx, 6.74, -1.78);
      wallGroup.add(cap);
    }
    const sill = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.62, 0.58), stoneWallMat);
    sill.position.set(0, 5.51, -1.78);
    wallGroup.add(sill);

    // Warm torchlight on left wall + cool moon fill on right (exact warm/cool split of frame_0017.jpg!)
    const wallTorch = new THREE.PointLight(0xFFB45A, 1.25, 8.5);
    wallTorch.position.set(-2.2, 6.9, 0.6);
    wallTorch.castShadow = true;
    wallGroup.add(wallTorch);

    return {
      group,
      roadSet,
      bombTrack,
      campGroup,
      fireLight,
      flameOuter,
      flameInner,
      fireHalo,
      smokeSprites,
      embers,
      lanternLight,
      wallGroup
    };
  }

  // =========================================================================
  // WORLD 2: MUSEUM-GRADE JOSEON COMMANDER'S TENT (8.92s - 12.00s)
  // =========================================================================
  function buildCommandTentWorld() {
    const group = new THREE.Group();
    group.name = 'CommandTentWorld';

    // Warm golden tent interior + cool moonlit doorway back-rim!
    const amb = new THREE.AmbientLight(0xF7EAD6, 0.44);
    const warmKey = new THREE.PointLight(0xFFC26E, 1.05, 16);
    warmKey.position.set(0, 3.8, 1.5);
    warmKey.castShadow = true;
    const coolDoor = new THREE.DirectionalLight(0x8EB6F0, 0.42);
    coolDoor.position.set(0, 2.6, -5.5);
    group.add(amb, warmKey, coolDoor);

    // High-Res Ornate Crimson & Navy Korean Lotus Medallion Carpet (exact frame_0021.jpg!)
    const carpetTex = makeCanvasTex(1024, 1024, (ctx, w, h) => {
      // Deep royal navy outer border
      ctx.fillStyle = '#202B46';
      ctx.fillRect(0, 0, w, h);
      // Botanical floral vine dots along navy outer border
      ctx.fillStyle = '#D9B45C';
      for (let i = 0; i < 28; i++) {
        const t = (i / 28) * w;
        ctx.beginPath(); ctx.arc(28, t, 6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(w - 28, t, 6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(t, 28, 6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(t, h - 28, 6, 0, Math.PI * 2); ctx.fill();
      }
      // Double gold frame
      ctx.strokeStyle = '#E6C266';
      ctx.lineWidth = 14;
      ctx.strokeRect(58, 58, w - 116, h - 116);
      // Rich crimson main carpet field with subtle warm vignette
      const cg = ctx.createRadialGradient(w / 2, h * 0.56, 40, w / 2, h * 0.56, 480);
      cg.addColorStop(0, '#A82A3E');
      cg.addColorStop(1, '#751B2A');
      ctx.fillStyle = cg;
      ctx.fillRect(76, 76, w - 152, h - 152);
      ctx.strokeStyle = '#DFBA60';
      ctx.lineWidth = 6;
      ctx.strokeRect(94, 94, w - 188, h - 188);

      // Tiny gold woven star-dots scattered across crimson field
      ctx.fillStyle = 'rgba(238, 206, 125, 0.55)';
      for (let i = 0; i < 160; i++) {
        ctx.beginPath();
        ctx.arc(110 + (i * 97) % (w - 220), 110 + (i * 61) % (h - 220), 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Iconic Scalloped Dark-Navy & Gold Lotus Medallion Center (exact frame_0021.jpg!)
      const cx = w / 2, cy = h * 0.56;
      ctx.fillStyle = '#212E4D';
      ctx.strokeStyle = '#ECD076';
      ctx.lineWidth = 11;
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        const r = 195 + Math.sin(i * 6) * 24;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#A62B38';
      ctx.beginPath(); ctx.arc(cx, cy, 82, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#F0C452';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * 32, cy + Math.sin(a) * 32, 23, 10, a, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    const carpetBump = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 4) {
        ctx.fillStyle = (y % 8 === 0) ? '#989898' : '#6C6C6C';
        ctx.fillRect(0, y, w, 2);
      }
    }, 8, 8, true);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 8.2),
      pbrMat(0xffffff, { map: carpetTex, bumpMap: carpetBump, bumpScale: 0.025, roughness: 0.92 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    group.add(floor);

    // Vaulted Cream Canvas Tent Ceiling with Painterly Warm-to-Cool Gradient + Radiating Golden Bamboo Rafters!
    const roofTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0.0, '#C7BDAB');
      g.addColorStop(0.5, '#E4DAC8');
      g.addColorStop(1.0, '#AEA8B5');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // Subtle canvas seam stripes
      ctx.strokeStyle = 'rgba(120, 105, 85, 0.22)';
      ctx.lineWidth = 4;
      for (let y = 0; y < h; y += 64) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
    });
    const roofMat = pbrMat(0xffffff, { map: roofTex, side: THREE.DoubleSide, roughness: 0.92 });

    const leftRoof = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 8.6), roofMat);
    leftRoof.position.set(-1.72, 3.85, 0);
    leftRoof.rotation.order = 'ZYX';
    leftRoof.rotation.x = Math.PI / 2;
    leftRoof.rotation.y = 0.56;
    group.add(leftRoof);

    const rightRoof = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 8.6), roofMat);
    rightRoof.position.set(1.72, 3.85, 0);
    rightRoof.rotation.order = 'ZYX';
    rightRoof.rotation.x = Math.PI / 2;
    rightRoof.rotation.y = -0.56;
    group.add(rightRoof);

    // Side tent canvas walls (cool moonlit lavender-slate like frame_0021.jpg!)
    const sideWallMat = pbrMat(0x6D708E, { roughness: 0.92 });
    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 2.8), sideWallMat);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-3.42, 1.4, 0);
    group.add(leftWall);
    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 2.8), sideWallMat);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(3.42, 1.4, 0);
    group.add(rightWall);

    // Dark brown ridge beam with brass node joints + 12 Radiating Golden Bamboo Rafters!
    const ridgePole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 8.6, 12), pbrMat(0x4A311E, { roughness: 0.72 }));
    ridgePole.rotation.x = Math.PI / 2;
    ridgePole.position.set(0, 4.92, 0);
    group.add(ridgePole);

    const bambooMat = pbrMat(0xD2A94E, { roughness: 0.55, metalness: 0.25 });
    for (let z = -3.4; z <= 3.6; z += 1.15) {
      // Brass collar on ridge beam
      const joint = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.14, 10), bambooMat);
      joint.rotation.x = Math.PI / 2;
      joint.position.set(0, 4.92, z);
      group.add(joint);
      for (const s of [-1, 1]) {
        const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 4.4, 8), bambooMat);
        rib.position.set(s * 1.72, 3.82, z);
        rib.rotation.z = s * 1.01;
        group.add(rib);
      }
    }

    // Back Tent Wall with Open Rectangular Doorway + Clan Emblem Plaque!
    const backWallMat = pbrMat(0x666C8E, { roughness: 0.92 });
    const bwLeft = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 4.0), backWallMat);
    bwLeft.position.set(-2.35, 2.0, -3.5);
    const bwRight = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 4.0), backWallMat);
    bwRight.position.set(2.35, 2.0, -3.5);
    const bwTop = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.4), backWallMat);
    bwTop.position.set(0, 4.0, -3.5);
    group.add(bwLeft, bwRight, bwTop);

    // Dark wood doorway trim + Korean trefoil clan emblem plaque above door!
    const frameMat = pbrMat(0x4F3522, { roughness: 0.78 });
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.15, 0.14), frameMat);
    lintel.position.set(0, 2.82, -3.45);
    const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.85, 0.14), frameMat);
    jambL.position.set(-1.24, 1.42, -3.45);
    const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.85, 0.14), frameMat);
    jambR.position.set(1.24, 1.42, -3.45);
    group.add(lintel, jambL, jambR);

    const plaqueTex = makeCanvasTex(256, 96, (ctx, w, h) => {
      ctx.fillStyle = '#B5905C';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#3B2814';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.beginPath(); ctx.arc(w / 2, h / 2, 28, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#3B2814';
      ctx.beginPath(); ctx.arc(w / 2, h / 2, 12, 0, Math.PI * 2); ctx.fill();
    });
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.44, 0.08), pbrMat(0xffffff, { map: plaqueTex }));
    plaque.position.set(0, 3.24, -3.42);
    addInkOutline(plaque, 1.04);
    group.add(plaque);

    // Moonlit exterior vista through doorway (distant mountain + moon + warm-lit stone battlement!)
    const doorSky = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.2), new THREE.MeshBasicMaterial({ color: 0x3D557F }));
    doorSky.position.set(0, 1.95, -4.8);
    const doorMtn = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.2, 4), new THREE.MeshBasicMaterial({ color: 0x4E648A }));
    doorMtn.position.set(0.15, 1.65, -4.6);
    const doorMoon = new THREE.Mesh(new THREE.CircleGeometry(0.30, 24), new THREE.MeshBasicMaterial({ color: 0xFAF6E6 }));
    doorMoon.position.set(-0.72, 2.15, -4.5);
    const doorWall = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.55, 0.4), pbrMat(0x9C8462, { roughness: 0.90 }));
    doorWall.position.set(0, 0.78, -4.15);
    group.add(doorSky, doorMtn, doorMoon, doorWall);

    // LEFT CORNER PROPS: Tiered Red-and-Black Korean Lacquer Chests + Glowing Iron Charcoal Brazier (Hwaro) with Teapot!
    const chestTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#B83424';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#1E1614';
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, w - 10, h - 10);
      ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();
      ctx.fillStyle = '#E6C054';
      ctx.fillRect(w / 2 - 18, h * 0.22, 36, 14);
      ctx.fillRect(w / 2 - 18, h * 0.72, 36, 14);
    });
    const chest1 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.92, 0.75), pbrMat(0xffffff, { map: chestTex }));
    chest1.position.set(-2.55, 0.46, -2.35);
    addInkOutline(chest1, 1.03);
    const chest2 = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.42, 0.62), pbrMat(0xffffff, { map: chestTex }));
    chest2.position.set(-2.55, 1.12, -2.35);
    group.add(chest1, chest2);

    const brazier = new THREE.Group();
    brazier.position.set(-2.12, 0, -0.78);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.24, 0.40, 22), pbrMat(0x2B303A, { roughness: 0.45, metalness: 0.65 }));
    bowl.position.y = 0.36;
    addInkOutline(bowl, 1.05);
    brazier.add(bowl);
    const baseFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.16, 18), pbrMat(0x242830, { metalness: 0.6 }));
    baseFoot.position.y = 0.08;
    brazier.add(baseFoot);
    const coals = new THREE.Mesh(new THREE.CircleGeometry(0.40, 18), new THREE.MeshBasicMaterial({ color: 0xFF7B24 }));
    coals.rotation.x = -Math.PI / 2;
    coals.position.y = 0.57;
    brazier.add(coals);
    const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), pbrMat(0x1C1E22, { roughness: 0.35, metalness: 0.75 }));
    teapot.scale.set(1.1, 0.85, 1.1);
    teapot.position.set(0, 0.70, 0);
    addInkOutline(teapot, 1.08);
    brazier.add(teapot);
    const potHandle = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.018, 6, 14, Math.PI), pbrMat(0x1C1E22));
    potHandle.position.set(0, 0.78, 0);
    brazier.add(potHandle);
    // Volumetric orange brazier glow + warm carpet reflection pool!
    const brazierGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: createGlowTex('rgba(255,195,95,0.85)', 'rgba(255,115,35,0.34)', 'rgba(255,90,20,0)'),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    brazierGlow.scale.set(1.55, 1.35, 1);
    brazierGlow.position.set(0, 0.65, 0.15);
    brazier.add(brazierGlow);
    const coalLight = new THREE.PointLight(0xFF822C, 1.15, 5.5);
    coalLight.position.set(0, 0.90, 0);
    brazier.add(coalLight);
    group.add(brazier);

    // RIGHT CORNER PROPS: Crimson Lacquer Armor Stand + Calligraphy Desk + Irworobongdo Folding Screen!
    const armorStand = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.95, 14), pbrMat(0xB82A22, { roughness: 0.52 }));
    armorStand.position.set(2.38, 1.30, -2.15);
    addInkOutline(armorStand, 1.04);
    group.add(armorStand);

    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.44, 0.68), pbrMat(0x36241C, { roughness: 0.75 }));
    desk.position.set(1.92, 0.22, -0.92);
    addInkOutline(desk, 1.04);
    group.add(desk);
    const candleGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: createGlowTex('rgba(255,235,140,0.9)', 'rgba(255,175,65,0.35)', 'rgba(255,150,40,0)'),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    candleGlow.scale.set(0.75, 0.75, 1);
    candleGlow.position.set(1.65, 0.70, -0.82);
    group.add(candleGlow);
    const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.78, 12), pbrMat(0xCA342A));
    scroll.rotation.z = Math.PI / 2;
    scroll.position.set(2.38, 0.12, -0.25);
    group.add(scroll);

    // Authentic Painted Korean Folding Screen (Irworobongdo: Emerald Peaks + Stylized Ocean Waves!)
    const screenTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#2B423C';
      ctx.fillRect(0, 0, w, h);
      // Emerald mountain peaks
      ctx.fillStyle = '#4EA24A';
      ctx.beginPath(); ctx.moveTo(0, h * 0.75); ctx.quadraticCurveTo(w * 0.3, h * 0.18, w * 0.58, h * 0.75); ctx.fill();
      ctx.fillStyle = '#68BF56';
      ctx.beginPath(); ctx.moveTo(w * 0.35, h * 0.75); ctx.quadraticCurveTo(w * 0.72, h * 0.12, w, h * 0.75); ctx.fill();
      // Stylized navy ocean waves with white scalloped crests at bottom (exact frame_0021.jpg!)
      ctx.fillStyle = '#253C58';
      ctx.fillRect(0, h * 0.74, w, h * 0.26);
      ctx.strokeStyle = '#DCE8F0';
      ctx.lineWidth = 6;
      for (let r = 0; r < 3; r++) {
        for (let x = 0; x < w; x += 64) {
          ctx.beginPath(); ctx.arc(x + 32, h * 0.80 + r * 36, 30, Math.PI, 0); ctx.stroke();
        }
      }
      ctx.strokeStyle = '#181A1C';
      ctx.lineWidth = 14;
      ctx.strokeRect(7, 7, w - 14, h - 14);
      ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.stroke();
    });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 2.35), pbrMat(0xffffff, { map: screenTex, roughness: 0.82 }));
    screen.rotation.y = -Math.PI / 2 + 0.16;
    screen.position.set(3.02, 1.18, -0.75);
    group.add(screen);

    return { group, warmKey, coalLight };
  }

  window.RC_WORLDS = {
    buildNightBattlefieldWorld,
    buildCommandTentWorld
  };
})();
