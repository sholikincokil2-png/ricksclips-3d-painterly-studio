// Sejarah 3D Sinematik — RMS Titanic (1912)
// Model 3D prosedural detail (bukan kotak): lambung loft melengkung, paku keling & ribuan porthole menyala,
// geladak berornamen, jendela promenade berpilar, 20 sekoci + davit, 4 cerobong miring khas White Star,
// tiang + crow's nest + kabel, laut shader berombak, kabut bergulung 3 lapis, dan persiapan 16 sekat X-Ray!

(function () {
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function smoothstep(a, b, x) {
    const u = clamp((x - a) / (b - a || 1), 0, 1);
    return u * u * (3 - 2 * u);
  }
  function seededRng(seed) {
    let s = seed | 0 || 12345;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  function makeCanvasTex(w, h, drawFn, repeat = [1, 1]) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    return tex;
  }

  // ---------------------------------------------------------------------------
  // 1. Tekstur Prosedural Kapal (Pelat Paku Keling + Portholes Emissive + Deck)
  // ---------------------------------------------------------------------------
  function createHullTextures() {
    const W = 2048, H = 512;
    const colCanvas = document.createElement('canvas');
    colCanvas.width = W; colCanvas.height = H;
    const ctx = colCanvas.getContext('2d');

    const emCanvas = document.createElement('canvas');
    emCanvas.width = W; emCanvas.height = H;
    const ectx = emCanvas.getContext('2d');

    const rng = seededRng(1912);

    // Clear emissive map to black
    ectx.fillStyle = '#000000';
    ectx.fillRect(0, 0, W, H);

    // Hull zones in V (0 = top gunwale at deck C/forcastle, 1 = keel bottom):
    // Upper white sheer band (forecastles/aft upper trim), black steel hull, dark crimson waterline
    ctx.fillStyle = '#12161E';
    ctx.fillRect(0, 0, W, H);

    // Subtle steel plate grid + vertical seams + tiny rivet highlights across entire hull
    const rows = 9;
    const rowH = (H * 0.66) / rows;
    for (let r = 0; r < rows; r++) {
      const y0 = 18 + r * rowH;
      const cols = 42;
      const colW = W / cols;
      const offset = (r % 2) * (colW * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x0 = c * colW + offset;
        const vShade = 16 + Math.floor(rng() * 10);
        ctx.fillStyle = `rgb(${vShade}, ${vShade + 4}, ${vShade + 11})`;
        ctx.fillRect(x0 + 1, y0 + 1, colW - 2, rowH - 2);
        // Subtle rivet dots along plate seams
        ctx.fillStyle = 'rgba(130, 148, 172, 0.20)';
        for (let rx = x0 + 6; rx < x0 + colW - 4; rx += 9) {
          ctx.fillRect(rx, y0 + 3, 2, 2);
        }
      }
    }

    // Forecastle & Poop white sheer trim (u near bow > 0.74 and stern < 0.16)
    ctx.fillStyle = '#D9D5CB';
    ctx.fillRect(0, 0, W * 0.16, 72);
    ctx.fillRect(W * 0.74, 0, W * 0.26, 76);

    // Iconic Gold Sheer Stripe along the black hull edge
    ctx.fillStyle = '#DFAA52';
    ctx.fillRect(0, 14, W, 7);

    // Anti-fouling crimson boot-top near keel
    ctx.fillStyle = '#4B1618';
    ctx.fillRect(0, H * 0.68, W, H * 0.32);

    // Hundreds of individual illuminated warm portholes along decks C, D, E
    const deckRowsY = [46, 98, 150, 204];
    deckRowsY.forEach((py, rowIdx) => {
      const stepX = rowIdx < 2 ? 22 : 28;
      for (let px = 48; px < W - 70; px += stepX) {
        if (rowIdx === 3 && (px > W * 0.86 || px < W * 0.08)) continue;
        const lit = rng() > 0.18;
        const rad = rowIdx === 0 ? 4.8 : 3.9;

        ctx.fillStyle = '#423930';
        ctx.beginPath(); ctx.arc(px, py, rad + 1.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = lit ? '#FFE2A4' : '#182230';
        ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2); ctx.fill();

        if (lit) {
          const glow = ectx.createRadialGradient(px, py, 0.5, px, py, rad * 2.1);
          glow.addColorStop(0, '#FFF1C2');
          glow.addColorStop(0.55, '#FFA838');
          glow.addColorStop(1, 'rgba(0,0,0,0)');
          ectx.fillStyle = glow;
          ectx.beginPath(); ectx.arc(px, py, rad * 2.1, 0, Math.PI * 2); ectx.fill();
        }
      }
    });

    // Gold "TITANIC" lettering at bow (near u = 0.85, y = 118)
    ctx.fillStyle = '#E8BE68';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('T I T A N I C', W * 0.835, 118);

    const map = new THREE.CanvasTexture(colCanvas);
    map.encoding = THREE.sRGBEncoding;
    map.anisotropy = 8;

    const emissiveMap = new THREE.CanvasTexture(emCanvas);
    emissiveMap.encoding = THREE.sRGBEncoding;
    emissiveMap.anisotropy = 8;

    return { map, emissiveMap };
  }

  function createPromenadeWindowTex() {
    const W = 1024, H = 128;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const ec = document.createElement('canvas'); ec.width = W; ec.height = H;
    const ectx = ec.getContext('2d');

    // Crisp off-white steel bulkhead with subtle riveted seams & shadowed eaves
    ctx.fillStyle = '#C9C4B8';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(18, 28, 44, 0.28)';
    ctx.fillRect(0, 0, W, 16);
    ctx.fillRect(0, H - 14, W, 14);
    ectx.fillStyle = '#000000';
    ectx.fillRect(0, 0, W, H);

    // Rhythmic arched/mullioned white pilasters + recessed warm golden cabin glass
    const count = 28;
    const cellW = W / count;
    const rng = seededRng(1913);
    for (let i = 0; i < count; i++) {
      const x = i * cellW + 7;
      const winW = cellW - 15;
      const winY = 30;
      const winH = H - 56;
      const lit = rng() > 0.14;
      // Dark window frame shadow
      ctx.fillStyle = '#2A303C';
      ctx.fillRect(x - 1, winY - 2, winW + 2, winH + 4);
      ctx.fillStyle = lit ? '#FFCA72' : '#161E2C';
      ctx.fillRect(x, winY, winW, winH);
      // Center vertical mullion & cross bar
      ctx.fillStyle = '#C2BDB0';
      ctx.fillRect(x + winW * 0.46, winY, 3, winH);
      ctx.fillRect(x, winY + winH * 0.45, winW, 2);

      if (lit) {
        ectx.fillStyle = '#FFAF42';
        ectx.fillRect(x + 1, winY + 1, winW - 2, winH - 2);
      }
    }

    const map = new THREE.CanvasTexture(c);
    map.wrapS = THREE.RepeatWrapping; map.repeat.set(3, 1); map.encoding = THREE.sRGBEncoding;
    const emissiveMap = new THREE.CanvasTexture(ec);
    emissiveMap.wrapS = THREE.RepeatWrapping; emissiveMap.repeat.set(3, 1); emissiveMap.encoding = THREE.sRGBEncoding;
    return { map, emissiveMap };
  }

  function createTeakDeckTex() {
    return makeCanvasTex(512, 512, (ctx, w, h) => {
      const rng = seededRng(88);
      ctx.fillStyle = '#8C6848';
      ctx.fillRect(0, 0, w, h);
      const planks = 16;
      const ph = h / planks;
      for (let i = 0; i < planks; i++) {
        const l = 42 + Math.floor(rng() * 14);
        ctx.fillStyle = `hsl(28, 34%, ${l}%)`;
        ctx.fillRect(0, i * ph + 1, w, ph - 2);
        ctx.fillStyle = 'rgba(28, 18, 12, 0.55)';
        ctx.fillRect(0, (i + 1) * ph - 1, w, 1.5);
      }
    }, [8, 2]);
  }

  // ---------------------------------------------------------------------------
  // 2. Geometri Lambung RMS Titanic Lofted 3D (Haluan Tajam, Buritan Melengkung)
  // ---------------------------------------------------------------------------
  function buildTitanicHullGeo(L = 54.0, B = 5.6, H_side = 5.2, draft = 2.1) {
    // u: 0 (stern X = -L/2) -> 1 (bow X = +L/2)
    // s: -1 (port gunwale) -> 0 (keel) -> +1 (starboard gunwale)
    const NU = 64, NS = 24;
    function halfWidth(u) {
      if (u < 0.14) return (B * 0.5) * Math.pow(u / 0.14, 0.42);
      if (u > 0.70) {
        const k = (1.0 - u) / 0.30;
        return (B * 0.5) * Math.pow(k, 0.72);
      }
      return B * 0.5;
    }
    function sheerY(u) {
      // Classic gentle upward sweep toward forecastle bow & aft poop
      const bowLift = Math.pow(Math.max(0, (u - 0.55) / 0.45), 1.8) * 1.15;
      const sternLift = Math.pow(Math.max(0, (0.30 - u) / 0.30), 1.8) * 0.65;
      return (H_side - draft) + bowLift + sternLift;
    }
    function hullPt(u, s) {
      const a = Math.abs(s); // 0 keel .. 1 top gunwale
      const sign = s < 0 ? -1 : 1;
      const hw = halfWidth(u);
      const topY = sheerY(u);
      // Slight raked bow profile
      const bowRake = u > 0.78 ? (u - 0.78) * 3.8 * a : 0.0;
      const x = (u - 0.5) * L + bowRake;
      // Rounded bilge cross-section widening upward
      const widthFrac = Math.pow(Math.sin(a * Math.PI * 0.5), 0.55);
      const flare = u > 0.72 ? 1.0 + a * 0.14 : 1.0;
      const z = sign * hw * widthFrac * flare;
      const y = lerp(-draft, topY, Math.pow(a, 0.85));
      return [x, y, z];
    }

    const pos = [], uvs = [], idx = [];
    const M = NS * 2 + 1;
    for (let i = 0; i <= NU; i++) {
      const u = i / NU;
      for (let j = 0; j < M; j++) {
        const s = (j / NS) - 1.0;
        const p = hullPt(u, s);
        pos.push(p[0], p[1], p[2]);
        // UV: u runs stern->bow, v runs gunwale (0) -> keel (1)
        uvs.push(u, 1.0 - Math.abs(s));
      }
    }
    for (let i = 0; i < NU; i++) {
      for (let j = 0; j < M - 1; j++) {
        const a = i * M + j, b = a + M;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return { geo, halfWidth, sheerY };
  }

  // ---------------------------------------------------------------------------
  // 3. Laut Shader Berombak Malam + Kabut Bergulung + Gunung Es + Cahaya Bulan
  // ---------------------------------------------------------------------------
  function buildTitanicScene(scene) {
    const group = new THREE.Group();
    scene.add(group);

    // Moon direction (high-port-forward-quarter so ship decks & iceberg facets catch dramatic silver rim!)
    const moonDir = new THREE.Vector3(-0.28, 0.50, -0.82).normalize();

    // Fog exponential tipis + kabut malam (biru tua pekat)
    scene.background = new THREE.Color('#030914');
    scene.fog = new THREE.FogExp2(0x040D1B, 0.0062);

    // Single dominant directional moonlight (biru perak tajam) + subtle ocean ambient bounce agar pelat baja terbaca
    const moonLight = new THREE.DirectionalLight('#9AC2F5', 2.8);
    moonLight.position.copy(moonDir).multiplyScalar(82);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.set(2048, 2048);
    moonLight.shadow.camera.near = 10;
    moonLight.shadow.camera.far = 200;
    moonLight.shadow.camera.left = -48;
    moonLight.shadow.camera.right = 48;
    moonLight.shadow.camera.top = 38;
    moonLight.shadow.camera.bottom = -38;
    moonLight.shadow.bias = -0.0005;

    const hemi = new THREE.HemisphereLight('#204474', '#030812', 0.42);
    // Warm amber deck glow along Boat Deck (kuning hangat lawan biru tua malam!)
    const deckGlowFwd = new THREE.PointLight('#FFA93E', 1.35, 19, 1.7);
    deckGlowFwd.position.set(9.5, 6.1, 3.8);
    const deckGlowAft = new THREE.PointLight('#FFA93E', 1.25, 19, 1.7);
    deckGlowAft.position.set(-7.5, 6.1, 3.8);

    group.add(moonLight, hemi, deckGlowFwd, deckGlowAft);

    // Starlit Midnight Sky Dome (bintang bulat halus, BUKAN blok kotak!) + Moon Rim
    const skyUniforms = {
      uMoonDir: { value: moonDir },
      uTime: { value: 0 }
    };
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(260, 32, 20),
      new THREE.ShaderMaterial({
        uniforms: skyUniforms,
        side: THREE.BackSide,
        fog: false,
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uMoonDir;
          uniform float uTime;
          varying vec3 vDir;
          float hash21(vec2 p) {
            p = fract(p * vec2(234.34, 435.345));
            p += dot(p, p + 34.23);
            return fract(p.x * p.y);
          }
          vec2 hash22(vec2 p) {
            float n = sin(dot(p, vec2(127.1, 311.7))) * 43758.5453;
            return fract(vec2(n, n * 1.37));
          }
          void main() {
            float h = clamp(vDir.y, 0.0, 1.0);
            vec3 skyCol = mix(vec3(0.024, 0.064, 0.140), vec3(0.005, 0.013, 0.036), pow(h, 0.55));
            // Soft moon glow & high crisp moon disc
            float mDot = max(dot(normalize(vDir), uMoonDir), 0.0);
            skyCol += vec3(0.32, 0.52, 0.85) * pow(mDot, 18.0) * 0.42;
            skyCol += vec3(1.10, 1.22, 1.40) * smoothstep(0.9988, 0.9995, mDot);

            // Round pinpoint multi-layer stars (zero square grid artifacts!)
            vec2 sp = vec2(atan(vDir.z, vDir.x) * 32.0, vDir.y * 52.0);
            vec2 cell = floor(sp);
            vec2 f = fract(sp) - 0.5;
            vec2 rnd = hash22(cell) - 0.5;
            float st = hash21(cell);
            float d = length(f - rnd * 0.58);
            float size = mix(0.065, 0.11, fract(st * 13.7));
            float starDot = smoothstep(size, 0.01, d) * step(0.86, st);
            float twinkle = 0.65 + 0.35 * sin(uTime * 1.6 + st * 50.0);
            float elevMask = smoothstep(0.06, 0.30, h) * (1.0 - smoothstep(0.94, 0.99, mDot));
            skyCol += vec3(0.76, 0.88, 1.05) * starDot * twinkle * elevMask * 1.15;

            gl_FragColor = vec4(skyCol, 1.0);
          }
        `
      })
    );
    group.add(skyDome);

    // Custom GLSL Circular North Atlantic Ocean (ZERO rectangular corners!) + Fine Moonlight Glint
    const oceanUniforms = {
      uTime: { value: 0 },
      uMoonDir: { value: moonDir }
    };
    const oceanGeo = new THREE.CircleGeometry(420, 80);
    oceanGeo.rotateX(-Math.PI / 2);
    const ocean = new THREE.Mesh(
      oceanGeo,
      new THREE.ShaderMaterial({
        uniforms: oceanUniforms,
        vertexShader: /* glsl */ `
          uniform float uTime;
          varying vec3 vWorld;
          void main() {
            vec3 p = position;
            float w1 = sin(p.x * 0.28 - uTime * 1.35) * cos(p.z * 0.24 + uTime * 0.9) * 0.18;
            float w2 = sin((p.x + p.z) * 0.62 - uTime * 2.1) * 0.07;
            float wake = exp(-abs(p.z) * 0.26) * smoothstep(-30.0, 29.0, p.x) * (1.0 - smoothstep(27.0, 32.0, p.x));
            p.y += w1 + w2 + wake * 0.12;
            vec4 wp = modelMatrix * vec4(p, 1.0);
            vWorld = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform vec3 uMoonDir;
          varying vec3 vWorld;
          float n2(vec2 p) {
            vec2 i = floor(p), f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            float a = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453);
            float b = fract(sin(dot(i + vec2(1.0, 0.0), vec2(127.1, 311.7))) * 43758.5453);
            float c = fract(sin(dot(i + vec2(0.0, 1.0), vec2(127.1, 311.7))) * 43758.5453);
            float d = fract(sin(dot(i + vec2(1.0, 1.0), vec2(127.1, 311.7))) * 43758.5453);
            return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
          }
          void main() {
            vec2 uv = vWorld.xz * 1.25;
            float r1 = n2(uv + vec2(-uTime * 0.65, uTime * 0.18));
            float r2 = n2(uv * 2.6 + vec2(-uTime * 1.05, -uTime * 0.28));
            float r3 = n2(uv * 5.2 + vec2(uTime * 0.45, -uTime * 0.6));
            vec3 nrm = normalize(vec3((r1 - 0.5) * 0.16 + (r3 - 0.5) * 0.08, 1.0, (r2 - 0.5) * 0.16 + (r3 - 0.5) * 0.08));
            vec3 V = normalize(cameraPosition - vWorld);
            float fres = pow(1.0 - max(dot(nrm, V), 0.0), 4.0);

            vec3 deepSea = vec3(0.007, 0.021, 0.050);
            vec3 skyRefl = vec3(0.032, 0.084, 0.175);
            vec3 col = mix(deepSea, skyRefl, fres * 0.68);

            // Subtle silk-like moonlight reflection ribbon across dark swells
            vec3 H = normalize(uMoonDir + V);
            float spec = pow(max(dot(nrm, H), 0.0), 190.0);
            col += vec3(0.58, 0.78, 1.04) * spec * 0.45;

            // Warm golden porthole shimmer hugging close to starboard waterline
            float hullSide = exp(-abs(vWorld.z - 3.2) * 0.48) * smoothstep(-24.0, -8.0, vWorld.x) * (1.0 - smoothstep(18.0, 26.0, vWorld.x));
            col += vec3(0.95, 0.56, 0.16) * hullSide * (0.14 + 0.14 * r2);

            // Crisp bow-wave & V-wake white foam hugging the ship
            float bowDist = abs(vWorld.z) - max(0.0, (28.0 - vWorld.x) * 0.22);
            float bowFoam = exp(-abs(bowDist) * 1.65) * smoothstep(-28.0, -18.0, vWorld.x) * (1.0 - smoothstep(26.5, 29.0, vWorld.x));
            float sternFoam = exp(-abs(vWorld.z) * 0.55) * smoothstep(-58.0, -24.0, vWorld.x) * (1.0 - smoothstep(-25.0, -20.0, vWorld.x));
            float foamMask = clamp((bowFoam * 0.72 + sternFoam * 0.45) * (0.55 + 0.55 * r2), 0.0, 1.0);
            col = mix(col, vec3(0.58, 0.72, 0.88), foamMask * 0.55);

            // Smooth horizon blend into deep night sky
            float dist = length(cameraPosition - vWorld);
            float fogF = smoothstep(55.0, 340.0, dist);
            col = mix(col, vec3(0.022, 0.058, 0.128), fogF);
            gl_FragColor = vec4(col, 1.0);
          }
        `
      })
    );
    group.add(ocean);

    // -------------------------------------------------------------------------
    // Build RMS Titanic Group
    // -------------------------------------------------------------------------
    const ship = new THREE.Group();
    group.add(ship);

    const hullTex = createHullTextures();
    const hullMat = new THREE.MeshStandardMaterial({
      map: hullTex.map,
      emissiveMap: hullTex.emissiveMap,
      emissive: new THREE.Color('#FFAA3C'),
      emissiveIntensity: 1.25,
      roughness: 0.52,
      metalness: 0.38,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 1.0
    });
    const promTex = createPromenadeWindowTex();
    const promMat = new THREE.MeshStandardMaterial({
      map: promTex.map,
      emissiveMap: promTex.emissiveMap,
      emissive: new THREE.Color('#FFAE44'),
      emissiveIntensity: 0.92,
      roughness: 0.56,
      metalness: 0.08
    });
    const teakMat = new THREE.MeshStandardMaterial({ map: createTeakDeckTex(), roughness: 0.78 });
    const whiteSteelMat = new THREE.MeshStandardMaterial({ color: '#CBC6BA', roughness: 0.62, metalness: 0.08 });
    const darkTrimMat = new THREE.MeshStandardMaterial({ color: '#1F2632', roughness: 0.55, metalness: 0.30 });
    const buffMat = new THREE.MeshStandardMaterial({ color: '#D49442', roughness: 0.50, metalness: 0.14 });
    const blackSteelMat = new THREE.MeshStandardMaterial({ color: '#12161E', roughness: 0.45, metalness: 0.50 });
    const mastWoodMat = new THREE.MeshStandardMaterial({ color: '#AA7E48', roughness: 0.70 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#D9A43E', roughness: 0.30, metalness: 0.84 });

    // A) Lofted Steel Hull
    const { geo: hullGeo, halfWidth, sheerY } = buildTitanicHullGeo(54.0, 5.6, 5.2, 2.1);
    const hullMesh = new THREE.Mesh(hullGeo, hullMat);
    hullMesh.castShadow = true;
    hullMesh.receiveShadow = true;
    ship.add(hullMesh);

    // Helper: 3D lofted teak deck matching hull curve & sheerY(u) flush inside gunwale!
    function makeContouredDeck(u0, u1, steps = 32, yOffset = -0.05) {
      const pos = [], uvs = [], idx = [];
      for (let i = 0; i <= steps; i++) {
        const u = lerp(u0, u1, i / steps);
        const bowRake = u > 0.78 ? (u - 0.78) * 3.8 : 0.0;
        const x = (u - 0.5) * 54.0 + bowRake;
        const flare = u > 0.72 ? 1.12 : 1.0;
        const hw = Math.max(0.02, halfWidth(u) * flare * 0.94);
        const y = sheerY(u) + yOffset;
        pos.push(x, y, -hw, x, y, hw);
        uvs.push(u * 4.0, 0, u * 4.0, 1);
      }
      for (let i = 0; i < steps; i++) {
        const a = i * 2, b = a + 2;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }

    // B) Teak Main Weather Deck + Exact-Sheer Forecastle & Poop Decks (zero floating triangles!)
    const mainDeck = new THREE.Mesh(makeContouredDeck(0.015, 0.985, 44, -0.08), teakMat);
    mainDeck.receiveShadow = true;
    ship.add(mainDeck);

    const fcDeck = new THREE.Mesh(makeContouredDeck(0.76, 0.99, 20, 0.02), teakMat);
    fcDeck.receiveShadow = true;

    const sternPoop = new THREE.Mesh(makeContouredDeck(0.01, 0.15, 16, 0.02), teakMat);
    sternPoop.receiveShadow = true;

    // White Breakwater V-Shield at Bow Forecastle + Anchors + Fore & Aft Well-Deck Hatches & Cargo Cranes
    const bwLeft = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.28, 0.09), whiteSteelMat);
    bwLeft.position.set(22.2, 3.88, -0.72); bwLeft.rotation.y = 0.46;
    const bwRight = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.28, 0.09), whiteSteelMat);
    bwRight.position.set(22.2, 3.88, 0.72); bwRight.rotation.y = -0.46;

    const hatchFwd = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.24, 1.9), darkTrimMat);
    hatchFwd.position.set(14.6, 3.16, 0);
    const hatchAft = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.24, 1.8), darkTrimMat);
    hatchAft.position.set(-18.2, 3.16, 0);

    function addCrane(cx, cz, armAng) {
      const cg = new THREE.Group();
      cg.position.set(cx, 3.12, cz);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 1.5, 8), whiteSteelMat);
      post.position.y = 0.75;
      const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 2.2, 6), whiteSteelMat);
      boom.position.set(0.65, 1.45, 0);
      boom.rotation.z = armAng;
      cg.add(post, boom);
      ship.add(cg);
    }
    addCrane(12.8, 1.85, -0.85);
    addCrane(12.8, -1.85, -0.85);
    addCrane(-16.5, 1.75, 0.90);
    addCrane(-16.5, -1.75, 0.90);

    // Port & Starboard Bow Anchors tucked at Hawsepipes
    for (const side of [-1, 1]) {
      const anc = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.42, 0.16), darkTrimMat);
      anc.position.set(24.8, 3.1, side * 1.15);
      anc.rotation.y = side * -0.42;
      ship.add(anc);
    }
    ship.add(fcDeck, sternPoop, bwLeft, bwRight, hatchFwd, hatchAft);

    // C) Multi-Tiered Superstructure (Side Promenade Bays Only + Curved Forward Screen!)
    const superMats = [whiteSteelMat, whiteSteelMat, whiteSteelMat, whiteSteelMat, promMat, promMat];
    const superB = new THREE.Mesh(new THREE.BoxGeometry(27.2, 0.98, 4.72), superMats);
    superB.position.set(-1.6, 3.58, 0);
    superB.castShadow = true; superB.receiveShadow = true;

    const superA = new THREE.Mesh(new THREE.BoxGeometry(25.4, 0.98, 4.46), superMats);
    superA.position.set(-1.4, 4.56, 0);
    superA.castShadow = true; superA.receiveShadow = true;

    // Rounded forward promenade shelter curving forward (+X bow) into A/B decks (not a flat box!)
    const fwdRoundB = new THREE.Mesh(
      new THREE.CylinderGeometry(2.35, 2.35, 0.98, 20, 1, false, 0, Math.PI),
      whiteSteelMat
    );
    fwdRoundB.rotation.y = Math.PI / 2;
    fwdRoundB.scale.set(1.0, 1.0, 0.88);
    fwdRoundB.position.set(11.95, 3.58, 0);

    const fwdRoundA = new THREE.Mesh(
      new THREE.CylinderGeometry(2.22, 2.22, 0.98, 20, 1, false, 0, Math.PI),
      whiteSteelMat
    );
    fwdRoundA.rotation.y = Math.PI / 2;
    fwdRoundA.scale.set(1.0, 1.0, 0.88);
    fwdRoundA.position.set(11.25, 4.56, 0);

    const boatDeck = new THREE.Mesh(new THREE.BoxGeometry(26.6, 0.20, 4.65), teakMat);
    boatDeck.position.set(-1.3, 5.14, 0);
    boatDeck.castShadow = true; boatDeck.receiveShadow = true;

    // Navigation Bridge + Recessed Helm Wheelhouse + Port/Starboard Wing Shelters + Mast Wing Lamps
    const bridgeBody = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.85, 4.55), whiteSteelMat);
    bridgeBody.position.set(10.8, 5.64, 0);
    bridgeBody.castShadow = true;
    const bridgeWingCab = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.72, 5.25), whiteSteelMat);
    bridgeWingCab.position.set(11.15, 5.58, 0);
    const wheelHouse = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.56, 2.2), [promMat, promMat, whiteSteelMat, whiteSteelMat, promMat, promMat]);
    wheelHouse.position.set(11.65, 5.72, 0);

    // Bridge Port (Red) & Starboard (Green) Navigation Running Lights
    const navPort = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color: '#FF4E42' }));
    navPort.position.set(11.55, 5.82, -2.65);
    const navStbd = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color: '#58FF9A' }));
    navStbd.position.set(11.55, 5.82, 2.65);

    // Officer's Deckhouse + Wireless Room + Grand Staircase Dome Skylight + Raised Funnel Casings
    const deckHouse = new THREE.Mesh(new THREE.BoxGeometry(20.6, 0.62, 3.0), whiteSteelMat);
    deckHouse.position.set(-2.2, 5.54, 0);
    deckHouse.castShadow = true;
    const domeGlass = new THREE.Mesh(
      new THREE.SphereGeometry(0.75, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
      new THREE.MeshBasicMaterial({ color: '#FFC868' })
    );
    domeGlass.position.set(5.4, 5.84, 0);

    ship.add(superB, superA, fwdRoundB, fwdRoundA, boatDeck, bridgeBody, bridgeWingCab, wheelHouse, navPort, navStbd, deckHouse, domeGlass);

    // Countable Promenade Deck Stanchions & Boat-Deck Railings along Port & Starboard
    const stanchionGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.98, 6);
    const stanchions = new THREE.InstancedMesh(stanchionGeo, whiteSteelMat, 80);
    const dum = new THREE.Object3D();
    let sIdx = 0;
    for (let xi = 0; xi < 40; xi++) {
      const px = lerp(-14.0, 11.2, xi / 39);
      for (const side of [-1, 1]) {
        dum.position.set(px, 4.56, side * 2.28);
        dum.rotation.set(0, 0, 0);
        dum.updateMatrix();
        stanchions.setMatrixAt(sIdx++, dum.matrix);
      }
    }
    ship.add(stanchions);

    // D) 20 Curved Lifeboats + 40 Swan-Neck Davits (10 pairs per side via InstancedMesh!)
    const boatGeo = new THREE.SphereGeometry(0.38, 12, 8);
    boatGeo.scale(2.05, 0.54, 0.72);
    const boats = new THREE.InstancedMesh(boatGeo, whiteSteelMat, 20);
    boats.castShadow = true;
    const davitGeo = new THREE.CylinderGeometry(0.035, 0.045, 0.78, 6);
    const davits = new THREE.InstancedMesh(davitGeo, whiteSteelMat, 40);

    let bIdx = 0, dIdx = 0;
    const boatXs = [-12.8, -11.2, -9.6, -8.0, -3.2, -1.6, 4.2, 5.8, 7.4, 9.0];
    for (const bx of boatXs) {
      for (const side of [-1, 1]) {
        dum.position.set(bx, 5.56, side * 2.10);
        dum.rotation.set(0, 0, 0);
        dum.updateMatrix();
        boats.setMatrixAt(bIdx++, dum.matrix);

        for (const dx of [-0.62, 0.62]) {
          dum.position.set(bx + dx, 5.55, side * 2.26);
          dum.rotation.set(side * 0.25, 0, 0);
          dum.updateMatrix();
          davits.setMatrixAt(dIdx++, dum.matrix);
        }
      }
    }
    ship.add(boats, davits);

    // E) 4 Iconic Raked Titanic Funnels (Buff Gold + Black Crown + Pipes + Guy Stays)
    const funnelXs = [7.6, 2.2, -3.2, -8.6];
    const funnelStayPts = [];
    funnelXs.forEach((fx) => {
      const fGroup = new THREE.Group();
      fGroup.position.set(fx, 5.75, 0);
      fGroup.rotation.z = 0.14;

      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.94, 3.85, 24), buffMat);
      body.scale.set(1.22, 1.0, 0.90);
      body.position.y = 1.9;
      body.castShadow = true; body.receiveShadow = true;

      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.90, 0.90, 0.85, 24), blackSteelMat);
      cap.scale.set(1.22, 1.0, 0.90);
      cap.position.y = 3.92;
      cap.castShadow = true;

      // Dark inner funnel mouth ring
      const throat = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.12, 20), new THREE.MeshBasicMaterial({ color: '#080B10' }));
      throat.scale.set(1.22, 1.0, 0.90);
      throat.position.y = 4.32;

      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 3.4, 8), blackSteelMat);
      pipe.position.set(1.02, 2.0, 0.18);
      fGroup.add(body, cap, throat, pipe);
      ship.add(fGroup);

      // Diagonal wire stays down to boat deck
      for (const side of [-1, 1]) {
        funnelStayPts.push(new THREE.Vector3(fx - 0.3, 9.2, side * 0.65), new THREE.Vector3(fx - 1.1, 5.3, side * 2.15));
        funnelStayPts.push(new THREE.Vector3(fx - 0.3, 9.2, side * 0.65), new THREE.Vector3(fx + 0.8, 5.3, side * 2.15));
      }
    });
    ship.add(new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(funnelStayPts),
      new THREE.LineBasicMaterial({ color: '#647C98', transparent: true, opacity: 0.35 })
    ));

    // F) Foremast (with Crow's Nest & Masthead Light) + Aft Mast + Wireless Rigging Wires
    function addMast(mx, isFore) {
      const mGroup = new THREE.Group();
      mGroup.position.set(mx, 3.55, 0);
      mGroup.rotation.z = 0.11;
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.21, 9.6, 12), mastWoodMat);
      mast.position.y = 4.8;
      mast.castShadow = true;
      mGroup.add(mast);

      if (isFore) {
        const nest = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.28, 0.44, 14), whiteSteelMat);
        nest.position.set(0.18, 6.2, 0);
        mGroup.add(nest);
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), new THREE.MeshBasicMaterial({ color: '#FFE6A8' }));
        lamp.position.set(0.24, 6.8, 0);
        mGroup.add(lamp);
      }
      ship.add(mGroup);
    }
    addMast(17.5, true);
    addMast(-16.2, false);

    const wirePts = [
      new THREE.Vector3(16.4, 12.8, 0), new THREE.Vector3(-17.3, 12.8, 0),
      new THREE.Vector3(16.8, 11.2, 0), new THREE.Vector3(26.2, 4.2, 0),
      new THREE.Vector3(16.8, 11.2, 0), new THREE.Vector3(12.2, 5.5, 2.2),
      new THREE.Vector3(16.8, 11.2, 0), new THREE.Vector3(12.2, 5.5, -2.2),
      new THREE.Vector3(-16.8, 11.2, 0), new THREE.Vector3(-25.8, 3.6, 0),
    ];
    ship.add(new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(wirePts),
      new THREE.LineBasicMaterial({ color: '#7892B0', transparent: true, opacity: 0.48 })
    ));

    // 3 Bronze Propellers & Rudder under Stern
    const rud = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.8, 0.14), blackSteelMat);
    rud.position.set(-26.4, -0.9, 0);
    ship.add(rud);
    for (const pz of [-0.95, 0.0, 0.95]) {
      const prop = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.16, 6), brassMat);
      prop.rotation.z = Math.PI / 2;
      prop.position.set(-25.4, -1.25, pz);
      ship.add(prop);
    }

    // G) Internal 15 Bulkheads (16 Watertight Compartments stopping at E-Deck height — ready for X-Ray reveal!)
    const xrayGroup = new THREE.Group();
    xrayGroup.visible = false;
    const bulkMat = new THREE.MeshBasicMaterial({ color: '#6CD8FF', transparent: true, opacity: 0.72, side: THREE.DoubleSide });
    for (let k = 0; k < 15; k++) {
      const bx = lerp(-21.0, 21.0, k / 14);
      const bMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.4), bulkMat);
      bMesh.rotation.y = Math.PI / 2;
      bMesh.position.set(bx, 0.2, 0);
      xrayGroup.add(bMesh);
    }
    ship.add(xrayGroup);

    // H) Sculpted Watertight Atlantic Iceberg lurking ahead of bow in misty darkness
    function makeIceSpire(rx, ry, rz, seed) {
      const g = new THREE.IcosahedronGeometry(1.0, 2);
      const posAttr = g.attributes.position;
      const ph = seed * 0.37;
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i), y = posAttr.getY(i), z = posAttr.getZ(i);
        // Pure spatial displacement guarantees identical shared corners stay welded!
        const spire = y > 0 ? (1.58 - Math.hypot(x, z) * 0.42) : 0.68;
        const jag = 0.80
          + 0.14 * Math.sin(x * 4.3 + y * 3.1 + ph)
          + 0.11 * Math.cos(z * 5.2 - y * 2.9 + ph * 1.4);
        posAttr.setXYZ(i, x * rx * jag, y * ry * spire * jag, z * rz * jag);
      }
      g.computeVertexNormals();
      return g;
    }
    const iceMat = new THREE.MeshStandardMaterial({
      color: '#B6DCF8',
      emissive: new THREE.Color('#1B4870'),
      emissiveIntensity: 0.65,
      roughness: 0.32,
      metalness: 0.12,
      flatShading: true
    });
    const iceberg = new THREE.Group();
    const iceMain = new THREE.Mesh(makeIceSpire(4.0, 4.8, 3.6, 414), iceMat);
    iceMain.position.set(0, 1.9, 0);
    const iceShoulder = new THREE.Mesh(makeIceSpire(3.4, 2.8, 3.0, 415), iceMat);
    iceShoulder.position.set(-2.8, 0.9, 1.6);
    const iceGrowler = new THREE.Mesh(makeIceSpire(2.0, 1.3, 1.8, 416), iceMat);
    iceGrowler.position.set(-1.6, 0.3, -2.8);
    const iceRim = new THREE.PointLight('#9CD6FF', 1.65, 22, 1.6);
    iceRim.position.set(-2.0, 6.2, -4.5);
    iceberg.add(iceMain, iceShoulder, iceGrowler, iceRim);
    iceberg.position.set(35.5, 0.0, -2.5);
    group.add(iceberg);

    // I) Kabut Tipis Bergulung Pelan di Belakang Kapal (3 Lapis Melengkung Halus — ZERO Card Seam!)
    const mistTex = makeCanvasTex(512, 256, (ctx, w, h) => {
      const r = seededRng(909);
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < 24; i++) {
        const cx = 110 + r() * (w - 220);
        const cy = 70 + r() * (h - 140);
        const rad = 34 + r() * 68;
        const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
        g.addColorStop(0, 'rgba(82, 128, 184, 0.22)');
        g.addColorStop(0.55, 'rgba(38, 76, 126, 0.08)');
        g.addColorStop(1, 'rgba(10, 26, 52, 0.0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(cx, cy, rad * 1.5, rad * 0.65, 0, 0, Math.PI * 2); ctx.fill();
      }
      // Strict elliptical feather mask + bottom fade so zero straight intersection line appears on water
      ctx.globalCompositeOperation = 'destination-in';
      const edgeMask = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.08, w * 0.5, h * 0.45, w * 0.45);
      edgeMask.addColorStop(0, 'rgba(255,255,255,1)');
      edgeMask.addColorStop(0.55, 'rgba(255,255,255,0.55)');
      edgeMask.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = edgeMask;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
    });
    mistTex.wrapS = THREE.ClampToEdgeWrapping;
    mistTex.wrapT = THREE.ClampToEdgeWrapping;

    const mistPlanes = [];
    for (const [mx, my, mz, mw, mh, rotY, spd] of [
      [-6, 7.5, -24, 150, 16, 0.42, 0.55],
      [14, 9.2, -38, 185, 19, 0.46, 0.36],
      [-10, 8.0, -54, 215, 22, 0.50, 0.22]
    ]) {
      const mp = new THREE.Mesh(
        new THREE.PlaneGeometry(mw, mh),
        new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, opacity: 0.62, depthWrite: false, fog: false })
      );
      mp.position.set(mx, my, mz);
      mp.rotation.y = rotY;
      group.add(mp);
      mistPlanes.push({ mesh: mp, baseX: mx, spd });
    }

    // J) Asap Halus dari 3 Cerobong Depan (Funnel 1..3; Cerobong #4 Asap Kosong/Tipis)
    const smokeTex = makeCanvasTex(128, 128, (ctx, w, h) => {
      const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
      g.addColorStop(0, 'rgba(18, 24, 34, 0.52)');
      g.addColorStop(0.55, 'rgba(12, 18, 28, 0.20)');
      g.addColorStop(1, 'rgba(8, 14, 24, 0.0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
    smokeTex.wrapS = THREE.ClampToEdgeWrapping;
    smokeTex.wrapT = THREE.ClampToEdgeWrapping;
    const smokes = [];
    for (let fi = 0; fi < 3; fi++) {
      for (let pi = 0; pi < 8; pi++) {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false }));
        ship.add(sp);
        smokes.push({ sp, fx: funnelXs[fi], phase: pi / 8 + fi * 0.13 });
      }
    }

    function update(t, xrayAlpha = 0) {
      skyUniforms.uTime.value = t;
      oceanUniforms.uTime.value = t;

      // Subtle majestic ocean heave & pitch of the 46,328-ton RMS Titanic
      ship.position.y = Math.sin(t * 0.85) * 0.09;
      ship.rotation.z = Math.sin(t * 0.55) * 0.008;
      ship.rotation.x = Math.cos(t * 0.65) * 0.010;

      // Optional X-Ray transparency fade (prepared for Adengan 2/3 compartment explanation)
      hullMat.opacity = lerp(1.0, 0.24, xrayAlpha);
      xrayGroup.visible = xrayAlpha > 0.02;

      // Rolling mist drifting slowly behind the ship
      mistPlanes.forEach((m) => {
        m.mesh.position.x = m.baseX - ((t * m.spd) % 18);
      });

      // Smoke drifting aft from Funnels 1..3
      smokes.forEach((s) => {
        const p = (t * 0.45 + s.phase) % 1.0;
        s.sp.position.set(s.fx - 0.5 - p * 11.5, 9.8 + p * 3.2, Math.sin(t * 1.5 + s.phase * 6) * 0.35);
        const sc = 1.6 + p * 4.2;
        s.sp.scale.set(sc, sc * 0.72, 1);
        s.sp.material.opacity = Math.sin(p * Math.PI) * 0.58;
      });
    }

    return { group, ship, update };
  }

  window.TITANIC_WORLD = { buildTitanicScene };
})();
