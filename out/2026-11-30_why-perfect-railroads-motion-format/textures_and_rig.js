// RicksClips3000 2.5D Hybrid — High-Craft Procedural PBR Textures + Bump Maps + Gradients + Articulated Props
// Matched closely to ref_001.png - ref_024.png ("Why Perfect Railroads Don't Work")

(function () {
  const INK_COLOR = 0x151314;

  let _charRamp = null;
  function getCharRamp() {
    if (_charRamp) return _charRamp;
    const data = new Uint8Array([
      142, 142, 154, 255,
      192, 190, 198, 255,
      232, 228, 226, 255,
      255, 253, 248, 255
    ]);
    const tex = new THREE.DataTexture(data, 4, 1, THREE.RGBAFormat);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    _charRamp = tex;
    return tex;
  }

  function charMat(color, opts = {}) {
    return new THREE.MeshToonMaterial(Object.assign({
      color,
      gradientMap: getCharRamp()
    }, opts));
  }

  function pbrMat(color, opts = {}) {
    return new THREE.MeshStandardMaterial(Object.assign({
      color,
      roughness: 0.84,
      metalness: 0.04
    }, opts));
  }

  function addInkOutline(mesh, scaleX = 1.04, scaleY = null, scaleZ = null) {
    const out = new THREE.Mesh(
      mesh.geometry,
      new THREE.MeshBasicMaterial({ color: INK_COLOR, side: THREE.BackSide })
    );
    out.scale.set(scaleX, scaleY === null ? scaleX : scaleY, scaleZ === null ? scaleX : scaleZ);
    out.renderOrder = -1;
    mesh.add(out);
    return out;
  }

  function makeCanvasTex(w, h, drawFn, repeatX = 1, repeatY = 1, isData = false) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    if (!isData) tex.encoding = THREE.sRGBEncoding;
    if (repeatX !== 1 || repeatY !== 1) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeatX, repeatY);
    }
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }

  // Smooth layered red-rock canyon strata WITH atmospheric vertical gradient (sunlit top -> magenta-red mid -> blue haze base)
  function createCanyonStrataTex(repeatX = 2, repeatY = 1, abyssFade = false) {
    return makeCanvasTex(512, 512, (ctx, w, h) => {
      // Base vertical rock gradient
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0.0, '#E87338');
      bg.addColorStop(0.32, '#DC522C');
      bg.addColorStop(0.68, '#BA3628');
      bg.addColorStop(1.0, abyssFade ? '#3A4B9C' : '#962E24');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Soft organic sedimentary waves (no harsh dark stripes!)
      const bands = [
        'rgba(255, 198, 122, 0.42)', 'rgba(224, 92, 46, 0.38)',
        'rgba(176, 44, 34, 0.34)', 'rgba(248, 146, 78, 0.40)',
        'rgba(255, 224, 170, 0.28)', 'rgba(148, 36, 36, 0.28)'
      ];
      let y = 0, i = 0;
      while (y < h) {
        const bh = 8 + ((i * 13) % 18);
        ctx.fillStyle = bands[i % bands.length];
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= w; x += 64) {
          const wave = Math.sin(x * 0.02 + i * 1.1) * 3.5;
          ctx.lineTo(x, y + wave);
        }
        ctx.lineTo(w, y + bh + 4);
        ctx.lineTo(0, y + bh + 4);
        ctx.closePath();
        ctx.fill();
        y += bh;
        i++;
      }

      // Soft vertical cliff erosion streaks (matching ref_001 & ref_007)
      for (let k = 0; k < 38; k++) {
        const x = (k * 47) % w;
        const g = ctx.createLinearGradient(x, 0, x, h);
        g.addColorStop(0, 'rgba(255, 215, 165, 0.22)');
        g.addColorStop(0.5, 'rgba(120, 32, 24, 0.14)');
        g.addColorStop(1, 'rgba(255, 200, 150, 0.08)');
        ctx.strokeStyle = g;
        ctx.lineWidth = 3 + (k % 5);
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.bezierCurveTo(x + 14, h * 0.33, x - 12, h * 0.66, x + 5, h);
        ctx.stroke();
      }

      // Optional bottom blue atmospheric haze gradient for deep canyon abyss walls (ref_011, ref_024)
      if (abyssFade) {
        const haze = ctx.createLinearGradient(0, h * 0.45, 0, h);
        haze.addColorStop(0.0, 'rgba(38, 86, 198, 0.0)');
        haze.addColorStop(0.65, 'rgba(42, 84, 196, 0.55)');
        haze.addColorStop(1.0, 'rgba(24, 68, 178, 0.94)');
        ctx.fillStyle = haze;
        ctx.fillRect(0, h * 0.45, w, h * 0.55);
      }
    }, repeatX, repeatY);
  }

  function createCanyonBumpTex(repeatX = 2, repeatY = 1) {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 36; i++) {
        const y = (i / 36) * h;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(220,220,220,0.45)' : 'rgba(55,55,55,0.45)';
        ctx.fillRect(0, y, w, 4 + (i % 5));
      }
    }, repeatX, repeatY, true);
  }

  // Sunlit rounded-pebble railroad ballast + bump map (matching ref_001 & ref_007)
  function createBallastTex(repeatX = 2, repeatY = 14) {
    return makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#8F7E72';
      ctx.fillRect(0, 0, w, h);
      const stones = ['#D4C2B2', '#BFA692', '#A88E7C', '#8C7466', '#E0CFC0', '#C69D82', '#706058'];
      for (let i = 0; i < 1900; i++) {
        const x = (i * 97 + (i % 7) * 13) % w;
        const y = (i * 173 + (i % 11) * 17) % h;
        const rx = 4 + (i % 8);
        const ry = 3 + ((i * 3) % 6);
        const ang = (i % 6) * 0.52;
        // Soft pebble shadow
        ctx.fillStyle = 'rgba(35, 24, 20, 0.35)';
        ctx.beginPath(); ctx.ellipse(x + 2, y + 2, rx, ry, ang, 0, Math.PI * 2); ctx.fill();
        // Pebble body
        ctx.fillStyle = stones[i % stones.length];
        ctx.beginPath(); ctx.ellipse(x, y, rx, ry, ang, 0, Math.PI * 2); ctx.fill();
        // Specular highlight
        ctx.fillStyle = 'rgba(255, 248, 240, 0.28)';
        ctx.beginPath(); ctx.ellipse(x - rx * 0.25, y - ry * 0.25, rx * 0.4, ry * 0.35, ang, 0, Math.PI * 2); ctx.fill();
      }
    }, repeatX, repeatY);
  }

  function createBallastBumpTex(repeatX = 2, repeatY = 14) {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#505050';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        const x = (i * 53) % w;
        const y = (i * 97) % h;
        ctx.fillStyle = i % 3 === 0 ? '#E8E8E8' : '#B8B8B8';
        ctx.beginPath(); ctx.arc(x, y, 2.5 + (i % 4), 0, Math.PI * 2); ctx.fill();
      }
    }, repeatX, repeatY, true);
  }

  // Sunlit weathered wood grain + subtle gradient
  function createWoodTex(baseHex = '#A88A6E', darkHex = '#7B604A', repeatX = 1, repeatY = 1) {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0.0, baseHex);
      g.addColorStop(1.0, darkHex);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 44; i++) {
        const y = (i / 44) * h;
        ctx.strokeStyle = i % 3 === 0 ? 'rgba(55, 36, 24, 0.30)' : 'rgba(255, 240, 220, 0.14)';
        ctx.lineWidth = 1.4 + (i % 3);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(w * 0.35, y + ((i % 3) - 1) * 3, w * 0.65, y - ((i % 3) - 1) * 3, w, y);
        ctx.stroke();
      }
    }, repeatX, repeatY);
  }

  // Warm sunlit steel rail texture (copper-orange canyon glint + silver top, matching ref_001!)
  function createSteelTex(repeatX = 1, repeatY = 8) {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0.0, '#8A6048');
      g.addColorStop(0.28, '#D9945E');
      g.addColorStop(0.52, '#E8EEF5');
      g.addColorStop(0.78, '#B88464');
      g.addColorStop(1.0, '#6E5A52');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 32; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 235, 210, 0.16)' : 'rgba(95, 50, 30, 0.12)';
        ctx.fillRect((i * 19) % w, 0, 2, h);
      }
    }, repeatX, repeatY);
  }

  // Station blue-and-white checkered floor
  function createCheckerTileTex(repeatX = 10, repeatY = 12) {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      const half = w / 2;
      ctx.fillStyle = '#F6F8FC';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#487FD0';
      ctx.fillRect(0, 0, half, half);
      ctx.fillRect(half, half, half, half);
      ctx.strokeStyle = 'rgba(24, 40, 72, 0.14)';
      ctx.lineWidth = 3;
      ctx.strokeRect(0, 0, half, half);
      ctx.strokeRect(half, 0, half, half);
      ctx.strokeRect(0, half, half, half);
      ctx.strokeRect(half, half, half, half);
    }, repeatX, repeatY);
  }

  // Station red-brick colonnade wall texture
  function createBrickTex(repeatX = 6, repeatY = 3) {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#C9B8A8';
      ctx.fillRect(0, 0, w, h);
      const rows = 8, cols = 4;
      const bh = h / rows, bw = w / cols;
      const shades = ['#A44236', '#B84E3E', '#8E382D', '#AE473A'];
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (bw * 0.5);
        for (let c = -1; c <= cols; c++) {
          ctx.fillStyle = shades[(r * 5 + c + 4) % shades.length];
          ctx.fillRect(c * bw + off + 3, r * bh + 3, bw - 6, bh - 6);
        }
      }
    }, repeatX, repeatY);
  }

  // Sunlit arched glass skylight grid for Grand Station roof (matching ref_023!)
  function createSkylightTex() {
    return makeCanvasTex(512, 512, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, 'rgba(130, 192, 248, 0.55)');
      g.addColorStop(0.5, 'rgba(200, 232, 255, 0.42)');
      g.addColorStop(1, 'rgba(145, 200, 250, 0.50)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#2B364A';
      ctx.lineWidth = 6;
      for (let x = 0; x <= w; x += 64) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      ctx.lineWidth = 4;
      for (let y = 0; y <= h; y += 48) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
    }, 3, 2);
  }

  // Bright sunlit golden desert sand gradient texture (matching ref_020!)
  function createDesertTex(repeatX = 4, repeatY = 6) {
    return makeCanvasTex(512, 512, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0.0, '#F4AA52');
      g.addColorStop(0.5, '#E89642');
      g.addColorStop(1.0, '#DC8236');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 32; i++) {
        const y = (i / 32) * h;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 224, 165, 0.22)' : 'rgba(165, 92, 36, 0.12)';
        ctx.fillRect(0, y, w, 6);
      }
    }, repeatX, repeatY);
  }

  // Banner texture matching ref_023: dark "UNION" top + white banner with red/blue trim + navy "FIRST LINE IN" + crimson "GETS IT ALL!"
  function createBannerTex() {
    return makeCanvasTex(1024, 340, (ctx, w, h) => {
      // Top dark bronze "UNION" header bar
      ctx.fillStyle = '#1E2430';
      ctx.fillRect(0, 0, w, 86);
      ctx.fillStyle = '#B89A68';
      ctx.font = '700 58px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('U  N  I  O  N', w / 2, 44);

      // White cloth banner with red & blue border stripes
      ctx.fillStyle = '#EAE6EE';
      ctx.fillRect(0, 92, w, h - 92);
      ctx.fillStyle = '#1E3A78';
      ctx.fillRect(0, 96, w, 10);
      ctx.fillRect(0, h - 18, w, 10);
      ctx.fillStyle = '#B82632';
      ctx.fillRect(0, 110, w, 6);
      ctx.fillRect(0, h - 28, w, 6);

      // Bold Navy "FIRST LINE IN"
      ctx.fillStyle = '#162858';
      ctx.font = '900 84px Impact, Arial Black, sans-serif';
      ctx.fillText('FIRST LINE IN', w / 2, 174);

      // Crimson Serif "GETS IT ALL!"
      ctx.fillStyle = '#9E1E2E';
      ctx.font = '900 82px Georgia, serif';
      ctx.fillText('GETS IT ALL!', w / 2, 260);
    });
  }

  // 3D Vintage Steam Locomotive
  function buildSteamLocomotive() {
    const group = new THREE.Group();
    const blackMetal = pbrMat(0x23252C, { roughness: 0.40, metalness: 0.65 });
    const redPaint = pbrMat(0xC22C26, { roughness: 0.45, metalness: 0.25 });
    const brassMat = pbrMat(0xE8B83C, { roughness: 0.26, metalness: 0.85 });
    const darkIron = pbrMat(0x2E323C, { roughness: 0.52, metalness: 0.6 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.36, 4.8), redPaint);
    chassis.position.set(0, 0.62, 0);
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    addInkOutline(chassis, 1.03);
    group.add(chassis);

    const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 3.2, 20), blackMetal);
    boiler.rotation.x = Math.PI / 2;
    boiler.position.set(0, 1.48, -0.1);
    boiler.castShadow = true;
    addInkOutline(boiler, 1.03);
    group.add(boiler);

    for (const zOff of [-1.2, -0.3, 0.6, 1.38]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.70, 0.03, 8, 24), brassMat);
      ring.position.set(0, 1.48, zOff);
      group.add(ring);
    }

    const door = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.62, 0.14, 18), darkIron);
    door.rotation.x = Math.PI / 2;
    door.position.set(0, 1.48, 1.48);
    group.add(door);

    const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12), brassMat);
    badge.rotation.x = Math.PI / 2;
    badge.position.set(0, 1.24, 1.54);
    group.add(badge);

    const lampBox = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.38, 0.34), blackMetal);
    lampBox.position.set(0, 1.98, 1.35);
    group.add(lampBox);

    const lampLens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.15, 0.08, 16),
      new THREE.MeshBasicMaterial({ color: 0xFFF5B8 })
    );
    lampLens.rotation.x = Math.PI / 2;
    lampLens.position.set(0, 1.98, 1.52);
    group.add(lampLens);

    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.72, 14), blackMetal);
    stack.position.set(0, 2.38, 0.92);
    stack.castShadow = true;
    addInkOutline(stack, 1.04);
    group.add(stack);

    const stackRim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.035, 8, 16), brassMat);
    stackRim.rotation.x = Math.PI / 2;
    stackRim.position.set(0, 2.74, 0.92);
    group.add(stackRim);

    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.82, 1.48, 1.55), blackMetal);
    cab.position.set(0, 1.52, -1.75);
    cab.castShadow = true;
    addInkOutline(cab, 1.03);
    group.add(cab);

    const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.14, 1.82), redPaint);
    cabRoof.position.set(0, 2.28, -1.75);
    cabRoof.castShadow = true;
    group.add(cabRoof);

    const cow = new THREE.Mesh(new THREE.ConeGeometry(0.86, 0.92, 4), redPaint);
    cow.rotation.y = Math.PI / 4;
    cow.rotation.x = Math.PI * 0.42;
    cow.position.set(0, 0.42, 2.08);
    cow.castShadow = true;
    addInkOutline(cow, 1.04);
    group.add(cow);

    const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.12, 14);
    for (const xSide of [-0.78, 0.78]) {
      for (const zW of [-1.6, -0.6, 0.4, 1.25]) {
        const w = new THREE.Mesh(wheelGeo, darkIron);
        w.rotation.z = Math.PI / 2;
        w.position.set(xSide, 0.36, zW);
        w.castShadow = true;
        group.add(w);
      }
    }

    return { group, lampLens, stack };
  }

  // 3D Burlap Gold Coin Sack with "$" symbol
  function buildGoldCoinSack(scale = 1.0) {
    const g = new THREE.Group();
    const sackTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0.0, '#D4A86A');
      bg.addColorStop(1.0, '#9E7340');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) {
        ctx.strokeStyle = 'rgba(85, 52, 20, 0.14)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, i * 4.5); ctx.lineTo(w, i * 4.5); ctx.stroke();
      }
      ctx.fillStyle = '#261A10';
      ctx.font = '900 124px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('$', w / 2, h * 0.56);
    });
    const sackMat = pbrMat(0xFFFFFF, { map: sackTex, roughness: 0.85 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 14), sackMat);
    body.scale.set(1.0, 1.15, 0.92);
    body.position.y = 0.44;
    body.castShadow = true;
    body.receiveShadow = true;
    addInkOutline(body, 1.04);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.16, 12), sackMat);
    neck.position.y = 0.90;
    neck.castShadow = true;
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.03, 6, 14), pbrMat(0x7C261E));
    tie.rotation.x = Math.PI / 2;
    tie.position.y = 0.86;
    const flare = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.20, 10), sackMat);
    flare.rotation.x = Math.PI;
    flare.position.y = 1.00;
    flare.castShadow = true;

    g.add(body, neck, tie, flare);
    g.scale.setScalar(scale);
    return g;
  }

  // Stepped Gold Bullion Bar Pyramid behind Rival Boss (matching ref_023!)
  function buildGoldBullionPyramid() {
    const g = new THREE.Group();
    const goldMat = pbrMat(0xF5C838, { roughness: 0.28, metalness: 0.72 });
    const tiers = [
      { y: 0.22, w: 5.4, d: 2.6, h: 0.44 },
      { y: 0.66, w: 4.4, d: 2.1, h: 0.44 },
      { y: 1.10, w: 3.4, d: 1.6, h: 0.44 },
      { y: 1.54, w: 2.4, d: 1.2, h: 0.44 },
      { y: 1.98, w: 1.5, d: 0.9, h: 0.44 }
    ];
    tiers.forEach((tr) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(tr.w, tr.h, tr.d), goldMat);
      m.position.y = tr.y;
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
    });
    return g;
  }

  window.RC = {
    INK_COLOR,
    charMat,
    pbrMat,
    addInkOutline,
    makeCanvasTex,
    createCanyonStrataTex,
    createCanyonBumpTex,
    createBallastTex,
    createBallastBumpTex,
    createWoodTex,
    createSteelTex,
    createCheckerTileTex,
    createBrickTex,
    createSkylightTex,
    createDesertTex,
    createBannerTex,
    buildSteamLocomotive,
    buildGoldCoinSack,
    buildGoldBullionPyramid
  };
})();
