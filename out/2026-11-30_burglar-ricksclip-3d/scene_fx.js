// Reusable Cinematic 3D Procedural Textures, Sky Dome, HalfFloat Post-Processing,
// Articulated 3D Stickman Builder & Zero-Cut Continuous Camera Engine (window.STUDIO_FX)
// Standar Studio 9:16 3D Sinematik Three.js — 100% Deterministik dari waktu t & seed tetap.

(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.STUDIO_FX = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  function getTHREE() {
    if (typeof THREE !== 'undefined') return THREE;
    if (typeof window !== 'undefined' && window.THREE) return window.THREE;
    if (typeof globalThis !== 'undefined' && globalThis.THREE) return globalThis.THREE;
    return null;
  }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function smoothstep(a, b, x) {
    const u = clamp((x - a) / (b - a || 1), 0, 1);
    return u * u * (3 - 2 * u);
  }

  // ---------------------------------------------------------------------------
  // 1. Deterministic PRNG & Canvas Texture Factory
  // ---------------------------------------------------------------------------
  function seededRng(seed) {
    let s = (seed | 0) || 12345;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function makeCanvasTex(w, h, drawFn, repeat = [1, 1], clampEdge = false) {
    const T = getTHREE();
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new T.CanvasTexture(c);
    if (clampEdge) {
      tex.wrapS = T.ClampToEdgeWrapping;
      tex.wrapT = T.ClampToEdgeWrapping;
    } else {
      tex.wrapS = T.RepeatWrapping;
      tex.wrapT = T.RepeatWrapping;
      tex.repeat.set(repeat[0], repeat[1]);
    }
    if (typeof T.sRGBEncoding !== 'undefined') {
      tex.encoding = T.sRGBEncoding;
    }
    tex.anisotropy = 8;
    return tex;
  }

  // ---------------------------------------------------------------------------
  // 2. Procedural Studio Textures (Clapboard, Wallpaper, Hardwood, Rug, Tile, Ruler)
  // ---------------------------------------------------------------------------
  function createClapboardTex(opts = {}) {
    const seed = opts.seed || 201;
    const baseColor = opts.baseColor || '#5D7CA4';
    const rows = opts.rows || 20;
    const repeat = opts.repeat || [2.2, 2.0];
    return makeCanvasTex(512, 512, (ctx, w, h) => {
      const rng = seededRng(seed);
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, w, h);
      const rh = h / rows;
      for (let i = 0; i < rows; i++) {
        const s = 92 + Math.floor(rng() * 14);
        ctx.fillStyle = opts.plankTint
          ? opts.plankTint(s, i, rng)
          : `rgb(${s - 10}, ${s + 22}, ${s + 58})`;
        ctx.fillRect(0, i * rh, w, rh - 2.5);
        ctx.fillStyle = 'rgba(10, 20, 42, 0.55)';
        ctx.fillRect(0, (i + 1) * rh - 2.8, w, 2.8);
      }
      for (let k = 0; k < 120; k++) {
        ctx.fillStyle = `rgba(12, 24, 48, ${0.03 + rng() * 0.05})`;
        ctx.fillRect(rng() * w, rng() * h, 18 + rng() * 34, 2);
      }
    }, repeat);
  }

  function createWallpaperTex(opts = {}) {
    const seed = opts.seed || 55;
    const baseColor = opts.baseColor || '#E8DFCF';
    const stripeColor = opts.stripeColor || 'rgba(182, 164, 138, 0.35)';
    const stripeStep = opts.stripeStep || 24;
    const stripeWidth = opts.stripeWidth || 8;
    const repeat = opts.repeat || [3, 2];
    return makeCanvasTex(512, 512, (ctx, w, h) => {
      const rng = seededRng(seed);
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += stripeStep) {
        ctx.fillStyle = stripeColor;
        ctx.fillRect(x, 0, stripeWidth, h);
      }
      for (let k = 0; k < 450; k++) {
        ctx.fillStyle = `rgba(120, 102, 78, ${0.02 + rng() * 0.04})`;
        ctx.fillRect(rng() * w, rng() * h, 4, 4);
      }
    }, repeat);
  }

  function createHardwoodTex(opts = {}) {
    const seed = opts.seed || 77;
    const baseColor = opts.baseColor || '#8A5D3B';
    const hue = typeof opts.hue === 'number' ? opts.hue : 26;
    const sat = typeof opts.sat === 'number' ? opts.sat : 44;
    const rows = opts.rows || 14;
    const repeat = opts.repeat || [3, 3];
    return makeCanvasTex(512, 512, (ctx, w, h) => {
      const rng = seededRng(seed);
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, w, h);
      const rh = h / rows;
      for (let i = 0; i < rows; i++) {
        const l = 34 + Math.floor(rng() * 10);
        ctx.fillStyle = `hsl(${hue}, ${sat}%, ${l}%)`;
        ctx.fillRect(0, i * rh + 1, w, rh - 2);
        ctx.fillStyle = 'rgba(28, 14, 6, 0.45)';
        ctx.fillRect(0, (i + 1) * rh - 1.5, w, 1.5);
      }
    }, repeat);
  }

  function createRugTex(opts = {}) {
    const seed = opts.seed || 91;
    const baseColor = opts.baseColor || '#DFD8CC';
    const borderColor = opts.borderColor || '#B8442C';
    const borderWidth = opts.borderWidth || 14;
    return makeCanvasTex(512, 512, (ctx, w, h) => {
      const rng = seededRng(seed);
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, w, h);
      for (let k = 0; k < 2800; k++) {
        const v = 200 + Math.floor(rng() * 34);
        ctx.fillStyle = `rgba(${v}, ${v - 8}, ${v - 18}, 0.35)`;
        ctx.fillRect(rng() * w, rng() * h, 4, 3);
      }
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = borderWidth;
      ctx.strokeRect(26, 26, w - 52, h - 52);
    }, [1, 1], true);
  }

  function createCheckeredTileTex(opts = {}) {
    const seed = opts.seed || 143;
    const colorA = opts.colorA || '#EAE3D5';
    const colorB = opts.colorB || '#2E3642';
    const groutColor = opts.groutColor || 'rgba(18, 22, 28, 0.42)';
    const tiles = opts.tiles || 8;
    const repeat = opts.repeat || [2.5, 2.5];
    return makeCanvasTex(512, 512, (ctx, w, h) => {
      const rng = seededRng(seed);
      const cell = w / tiles;
      for (let r = 0; r < tiles; r++) {
        for (let c = 0; c < tiles; c++) {
          const isA = (r + c) % 2 === 0;
          ctx.fillStyle = isA ? colorA : colorB;
          ctx.fillRect(c * cell, r * cell, cell, cell);
          // Subtle per-tile tonal variation
          const shade = (rng() - 0.5) * 0.08;
          ctx.fillStyle = shade > 0
            ? `rgba(255, 252, 245, ${shade.toFixed(3)})`
            : `rgba(10, 14, 22, ${(-shade).toFixed(3)})`;
          ctx.fillRect(c * cell, r * cell, cell, cell);
        }
      }
      // Fine surface speckle
      for (let k = 0; k < 600; k++) {
        ctx.fillStyle = `rgba(30, 34, 40, ${0.02 + rng() * 0.04})`;
        ctx.fillRect(rng() * w, rng() * h, 3, 3);
      }
      // Crisp grout lines
      ctx.strokeStyle = groutColor;
      ctx.lineWidth = 2.5;
      for (let i = 0; i <= tiles; i++) {
        const p = i * cell;
        ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(w, p); ctx.stroke();
      }
    }, repeat);
  }

  function createRulerTex(opts = {}) {
    const bodyColor = opts.bodyColor || '#F2C146';
    const borderColor = opts.borderColor || '#38260E';
    const tickColor = opts.tickColor || '#2A1B08';
    return makeCanvasTex(256, 64, (ctx, w, h) => {
      ctx.fillStyle = bodyColor;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, w - 4, h - 4);
      ctx.fillStyle = tickColor;
      for (let i = 0; i <= 16; i++) {
        const x = 10 + (i / 16) * (w - 20);
        const th = i % 4 === 0 ? 28 : (i % 2 === 0 ? 18 : 11);
        ctx.fillRect(x, 2, 2.5, th);
      }
    }, [1, 1], true);
  }

  // ---------------------------------------------------------------------------
  // 3. Cinematic Sky Dome Shader (Midnight Blue + Moon + Round Stars -> Morning)
  // ---------------------------------------------------------------------------
  function createCinematicSky(scene, opts = {}) {
    const T = getTHREE();
    const radius = opts.radius || 180;
    const moonDir = opts.moonDir
      ? opts.moonDir.clone().normalize()
      : new T.Vector3(-0.35, 0.55, -0.75).normalize();

    const skyUniforms = {
      uTime: { value: 0 },
      uDay: { value: 0 },
      uMoonDir: { value: moonDir }
    };

    const mesh = new T.Mesh(
      new T.SphereGeometry(radius, 32, 22),
      new T.ShaderMaterial({
        uniforms: skyUniforms,
        side: T.BackSide,
        fog: false,
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform float uDay;
          uniform vec3 uMoonDir;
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
            vec3 nightCol = mix(vec3(0.038, 0.105, 0.225), vec3(0.005, 0.012, 0.034), pow(h, 0.55));
            float mDot = max(dot(normalize(vDir), uMoonDir), 0.0);
            nightCol += vec3(0.28, 0.48, 0.85) * pow(mDot, 16.0) * 0.42;
            nightCol += vec3(1.10, 1.22, 1.40) * smoothstep(0.9985, 0.9994, mDot);

            vec2 sp = vec2(atan(vDir.z, vDir.x) * 34.0, vDir.y * 54.0);
            vec2 cell = floor(sp);
            vec2 f = fract(sp) - 0.5;
            vec2 rnd = hash22(cell) - 0.5;
            float st = hash21(cell);
            float starDot = smoothstep(0.085, 0.01, length(f - rnd * 0.56)) * step(0.86, st);
            nightCol += vec3(0.78, 0.90, 1.06) * starDot * smoothstep(0.06, 0.30, h);

            vec3 dayCol = mix(vec3(0.95, 0.88, 0.78), vec3(0.32, 0.58, 0.92), pow(h, 0.52));
            vec3 col = mix(nightCol, dayCol, uDay);
            gl_FragColor = vec4(col, 1.0);
          }
        `
      })
    );

    if (scene && typeof scene.add === 'function') {
      scene.add(mesh);
    }
    return { mesh, skyUniforms };
  }

  // ---------------------------------------------------------------------------
  // 4. HalfFloat Cinematic Post-Processing Composer
  //    (Selective Bloom + ACES + Cold/Warm Color Split + Vignette + 24fps Grain)
  // ---------------------------------------------------------------------------
  function createCinematicComposer(renderer, scene, camera, opts = {}) {
    const T = getTHREE();
    const initW = opts.width || 540;
    const initH = opts.height || 960;
    const bloomThreshold = typeof opts.bloomThreshold === 'number' ? opts.bloomThreshold : 0.94;

    const rtOpts = {
      type: T.HalfFloatType,
      minFilter: T.LinearFilter,
      magFilter: T.LinearFilter,
      format: T.RGBAFormat
    };
    const rtScene = new T.WebGLRenderTarget(initW, initH, rtOpts);
    const rtBloomA = new T.WebGLRenderTarget(Math.max(2, Math.floor(initW * 0.5)), Math.max(2, Math.floor(initH * 0.5)), rtOpts);
    const rtBloomB = new T.WebGLRenderTarget(Math.max(2, Math.floor(initW * 0.5)), Math.max(2, Math.floor(initH * 0.5)), rtOpts);

    const quadScene = new T.Scene();
    const quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quadMesh = new T.Mesh(new T.PlaneGeometry(2, 2), null);
    quadScene.add(quadMesh);

    const matBright = new T.ShaderMaterial({
      uniforms: { tIn: { value: null }, uThresh: { value: bloomThreshold } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }',
      fragmentShader: /* glsl */ `
        uniform sampler2D tIn;
        uniform float uThresh;
        varying vec2 vUv;
        void main() {
          vec3 c = max(texture2D(tIn, vUv).rgb, 0.0);
          float l = max(c.r, max(c.g, c.b));
          gl_FragColor = vec4(c * max(l - uThresh, 0.0) / max(l, 1e-4), 1.0);
        }
      `
    });

    const matBlur = new T.ShaderMaterial({
      uniforms: { tIn: { value: null }, uStep: { value: new T.Vector2() } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }',
      fragmentShader: /* glsl */ `
        uniform sampler2D tIn;
        uniform vec2 uStep;
        varying vec2 vUv;
        void main() {
          vec3 c = texture2D(tIn, vUv).rgb * 0.227027;
          c += (texture2D(tIn, vUv + uStep * 1.3846).rgb + texture2D(tIn, vUv - uStep * 1.3846).rgb) * 0.316216;
          c += (texture2D(tIn, vUv + uStep * 3.2307).rgb + texture2D(tIn, vUv - uStep * 3.2307).rgb) * 0.070270;
          gl_FragColor = vec4(c, 1.0);
        }
      `
    });

    const matFinal = new T.ShaderMaterial({
      uniforms: {
        tScene: { value: rtScene.texture },
        tBloom: { value: rtBloomA.texture },
        uTime: { value: 0.0 },
        uDay: { value: 0.0 },
        uRes: { value: new T.Vector2(initW, initH) }
      },
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }',
      fragmentShader: /* glsl */ `
        uniform sampler2D tScene, tBloom;
        uniform float uTime, uDay;
        uniform vec2 uRes;
        varying vec2 vUv;

        vec3 aces(vec3 x) {
          return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
        }
        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        void main() {
          vec2 chr = (vUv - 0.5) * vec2(0.0009, 0.0005);
          vec3 c = vec3(
            texture2D(tScene, vUv + chr).r,
            texture2D(tScene, vUv).g,
            texture2D(tScene, vUv - chr).b
          );
          c += texture2D(tBloom, vUv).rgb * mix(0.34, 0.22, uDay);

          c = aces(max(c, 0.0) * mix(1.06, 1.02, uDay));
          c = pow(c, vec3(1.0 / 2.15));

          // Cold/Warm Color Split (Night: deep midnight blue shadows vs golden highlights | Day: crisp warm daylight)
          float lum = dot(c, vec3(0.299, 0.587, 0.114));
          vec3 nightCol = c * mix(vec3(1.0), vec3(1.08, 0.99, 0.86), 0.48 * lum);
          nightCol = mix(nightCol, nightCol * vec3(0.76, 0.92, 1.18), (1.0 - lum) * 0.44);
          vec3 dayCol = c * vec3(1.02, 1.01, 0.98);
          c = mix(nightCol, dayCol, uDay);

          vec2 d = vUv - 0.5;
          c *= mix(mix(0.56, 0.80, uDay), 1.0, smoothstep(0.92, 0.28, length(d * vec2(1.0, 1.12))));

          float t24 = floor(uTime * 24.0) * 0.23;
          c += (hash21(vUv * uRes + t24) - 0.5) * 0.022;

          gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
        }
      `
    });

    function runPass(mat, target) {
      quadMesh.material = mat;
      renderer.setRenderTarget(target);
      renderer.render(quadScene, quadCam);
    }

    function resize(pw, ph) {
      const w = Math.max(2, Math.floor(pw));
      const h = Math.max(2, Math.floor(ph));
      rtScene.setSize(w, h);
      rtBloomA.setSize(Math.max(2, Math.floor(w * 0.5)), Math.max(2, Math.floor(h * 0.5)));
      rtBloomB.setSize(Math.max(2, Math.floor(w * 0.5)), Math.max(2, Math.floor(h * 0.5)));
      matFinal.uniforms.uRes.value.set(w, h);
    }

    function render(uTime = 0, uDay = 0) {
      renderer.setRenderTarget(rtScene);
      renderer.clear(true, true, true);
      renderer.render(scene, camera);

      matBright.uniforms.tIn.value = rtScene.texture;
      runPass(matBright, rtBloomA);
      for (let s = 1; s <= 2; s++) {
        matBlur.uniforms.tIn.value = rtBloomA.texture;
        matBlur.uniforms.uStep.value.set((s * 1.4) / rtBloomA.width, 0);
        runPass(matBlur, rtBloomB);
        matBlur.uniforms.tIn.value = rtBloomB.texture;
        matBlur.uniforms.uStep.value.set(0, (s * 1.4) / rtBloomA.height);
        runPass(matBlur, rtBloomA);
      }

      matFinal.uniforms.uTime.value = uTime;
      matFinal.uniforms.uDay.value = uDay;
      runPass(matFinal, null);
    }

    return {
      resize,
      render,
      rtScene,
      rtBloomA,
      rtBloomB,
      matBright,
      matBlur,
      matFinal
    };
  }

  // ---------------------------------------------------------------------------
  // 5. Volumetric Articulated 3D Stickman Builder
  //    (shoulder at sideX * 0.29, 2-seg arms & legs 0.34+0.34, shoes footL/footR)
  // ---------------------------------------------------------------------------
  function buildStickman3D(opts = {}) {
    const T = getTHREE();
    const root = new T.Group();
    const headMat = new T.MeshStandardMaterial({
      map: opts.faceTex || null,
      color: opts.faceTex ? 0xffffff : (opts.headColor || '#F5F2EA'),
      roughness: 0.48,
      metalness: 0.06
    });
    const torsoMat = new T.MeshStandardMaterial({
      color: opts.torsoColor || '#181E2B',
      roughness: 0.56,
      metalness: 0.08
    });
    const limbMat = new T.MeshStandardMaterial({
      color: opts.limbColor || '#141822',
      roughness: 0.60
    });

    const armLen1 = typeof opts.armLen1 === 'number' ? opts.armLen1 : 0.28;
    const armLen2 = typeof opts.armLen2 === 'number' ? opts.armLen2 : 0.28;
    const legLen1 = typeof opts.legLen1 === 'number' ? opts.legLen1 : 0.34;
    const legLen2 = typeof opts.legLen2 === 'number' ? opts.legLen2 : 0.34;

    const bodyPivot = new T.Group();
    root.add(bodyPivot);

    // Articulated Neck Pivot + Spherical Head
    const headGroup = new T.Group();
    headGroup.position.set(0, 1.21, 0);
    const head = new T.Mesh(new T.SphereGeometry(opts.headRadius || 0.42, 22, 18), headMat);
    head.rotation.y = -Math.PI / 2;
    head.position.y = 0.34;
    head.castShadow = true;
    head.receiveShadow = true;
    headGroup.add(head);
    bodyPivot.add(headGroup);

    // Smooth capsule torso
    const torso = new T.Group();
    torso.position.y = 0.92;
    const tCyl = new T.Mesh(new T.CylinderGeometry(0.24, 0.25, 0.52, 16), torsoMat);
    const tTop = new T.Mesh(new T.SphereGeometry(0.24, 14, 10), torsoMat); tTop.position.y = 0.26;
    const tBot = new T.Mesh(new T.SphereGeometry(0.25, 14, 10), torsoMat); tBot.position.y = -0.26;
    tCyl.castShadow = tTop.castShadow = tBot.castShadow = true;
    torso.add(tCyl, tTop, tBot);
    bodyPivot.add(torso);

    let backRuler = null;
    if (opts.isBurglar) {
      const belt = new T.Mesh(
        new T.CylinderGeometry(0.258, 0.258, 0.08, 16),
        new T.MeshStandardMaterial({ color: '#0B0E14', roughness: 0.5 })
      );
      belt.position.y = -0.14;
      const buckle = new T.Mesh(
        new T.BoxGeometry(0.10, 0.09, 0.06),
        new T.MeshStandardMaterial({ color: '#E8B84B', roughness: 0.3, metalness: 0.8 })
      );
      buckle.position.set(0, -0.14, 0.24);
      backRuler = new T.Mesh(
        new T.BoxGeometry(0.08, 0.36, 0.02),
        new T.MeshStandardMaterial({ map: opts.rulerTex || createRulerTex(), roughness: 0.45 })
      );
      backRuler.position.set(0.05, -0.05, -0.26);
      backRuler.rotation.z = -0.12;
      torso.add(belt, buckle, backRuler);
    }
    if (opts.isDad) {
      const btn = new T.Mesh(
        new T.SphereGeometry(0.025, 8, 6),
        new T.MeshStandardMaterial({ color: '#F5F2EA' })
      );
      btn.position.set(0, 0.20, 0.24);
      torso.add(btn);
    }

    // 2-Segment Articulated Arms (shoulder at sideX * 0.29)
    function make2SegArm(sideX) {
      const upper = new T.Group();
      upper.position.set(sideX * 0.29, 1.10, 0);
      const shoulderBall = new T.Mesh(new T.SphereGeometry(0.036, 8, 6), limbMat);
      upper.add(shoulderBall);
      const uMesh = new T.Mesh(new T.CylinderGeometry(0.032, 0.030, armLen1, 8), limbMat);
      uMesh.position.y = -armLen1 * 0.5;
      uMesh.castShadow = true;
      const elbowBall = new T.Mesh(new T.SphereGeometry(0.034, 8, 6), limbMat);
      elbowBall.position.y = -armLen1;
      const fore = new T.Group();
      fore.position.y = -armLen1;
      const fMesh = new T.Mesh(new T.CylinderGeometry(0.030, 0.028, armLen2, 8), limbMat);
      fMesh.position.y = -armLen2 * 0.5;
      fMesh.castShadow = true;
      const hand = new T.Mesh(new T.SphereGeometry(0.054, 10, 8), limbMat);
      hand.position.y = -armLen2;
      fore.add(fMesh, hand);
      upper.add(uMesh, elbowBall, fore);
      bodyPivot.add(upper);
      return { upper, fore, hand };
    }

    // 2-Segment Articulated Legs (0.34 + 0.34) with shoes footL / footR
    function make2SegLeg(sideX) {
      const thigh = new T.Group();
      thigh.position.set(sideX * 0.11, 0.68, 0);
      const tMesh = new T.Mesh(new T.CylinderGeometry(0.038, 0.036, legLen1, 8), limbMat);
      tMesh.position.y = -legLen1 * 0.5;
      tMesh.castShadow = true;
      const kneeBall = new T.Mesh(new T.SphereGeometry(0.040, 8, 6), limbMat);
      kneeBall.position.y = -legLen1;
      const shin = new T.Group();
      shin.position.y = -legLen1;
      const sMesh = new T.Mesh(new T.CylinderGeometry(0.036, 0.034, legLen2, 8), limbMat);
      sMesh.position.y = -legLen2 * 0.5;
      sMesh.castShadow = true;
      const foot = new T.Mesh(new T.BoxGeometry(0.088, 0.042, 0.19), limbMat);
      foot.position.set(0, -legLen2, 0.06);
      foot.castShadow = true;
      shin.add(sMesh, foot);
      thigh.add(tMesh, kneeBall, shin);
      bodyPivot.add(thigh);
      return { thigh, shin, foot };
    }

    const armLObj = make2SegArm(-1);
    const armRObj = make2SegArm(1);
    const legLObj = make2SegLeg(-1);
    const legRObj = make2SegLeg(1);

    return {
      root, bodyPivot, headGroup, head, headMat, torso,
      armL: armLObj.upper, forearmL: armLObj.fore, handL: armLObj.hand,
      armR: armRObj.upper, forearmR: armRObj.fore, handR: armRObj.hand,
      legL: legLObj.thigh, shinL: legLObj.shin, footL: legLObj.foot,
      legR: legRObj.thigh, shinR: legRObj.shin, footR: legRObj.foot,
      backRuler
    };
  }

  // ---------------------------------------------------------------------------
  // 6. Zero-Cut Continuous C1 Hermite / Catmull-Rom Multi-Room Camera Evaluator
  // ---------------------------------------------------------------------------
  function readVec3(v) {
    if (!v) return [0, 0, 0];
    if (Array.isArray(v)) return [v[0] || 0, v[1] || 0, v[2] || 0];
    return [v.x || 0, v.y || 0, v.z || 0];
  }

  function makeVec3(x, y, z) {
    const T = getTHREE();
    return T ? new T.Vector3(x, y, z) : { x, y, z };
  }

  function computeTangent1D(values, times, idx, holdFlags) {
    const n = values.length;
    if (n <= 1) return 0;
    if (holdFlags && holdFlags[idx]) return 0;
    if (idx === 0) {
      const dt = Math.max(1e-5, times[1] - times[0]);
      return 0.5 * (values[1] - values[0]) / dt;
    }
    if (idx === n - 1) {
      const dt = Math.max(1e-5, times[n - 1] - times[n - 2]);
      return 0.5 * (values[n - 1] - values[n - 2]) / dt;
    }
    const dtTotal = Math.max(1e-5, times[idx + 1] - times[idx - 1]);
    return (values[idx + 1] - values[idx - 1]) / dtTotal;
  }

  function hermite1D(p0, p1, m0, m1, dt, u) {
    const u2 = u * u;
    const u3 = u2 * u;
    const h00 = 2 * u3 - 3 * u2 + 1;
    const h10 = u3 - 2 * u2 + u;
    const h01 = -2 * u3 + 3 * u2;
    const h11 = u3 - u2;
    return h00 * p0 + h10 * (m0 * dt) + h01 * p1 + h11 * (m1 * dt);
  }

  function evalZeroCutCamera(waypoints, t) {
    if (!Array.isArray(waypoints) || waypoints.length === 0) {
      return {
        pos: makeVec3(0, 1.6, 5),
        tgt: makeVec3(0, 1.0, 0),
        fov: 46,
        roll: 0,
        label: '',
        segmentIndex: 0
      };
    }

    const n = waypoints.length;
    if (n === 1 || t <= waypoints[0].t) {
      const wp = waypoints[0];
      const p = readVec3(wp.pos);
      const g = readVec3(wp.tgt || wp.target);
      return {
        pos: makeVec3(p[0], p[1], p[2]),
        tgt: makeVec3(g[0], g[1], g[2]),
        fov: typeof wp.fov === 'number' ? wp.fov : 46,
        roll: typeof wp.roll === 'number' ? wp.roll : 0,
        label: wp.label || '',
        segmentIndex: 0
      };
    }
    if (t >= waypoints[n - 1].t) {
      const wp = waypoints[n - 1];
      const p = readVec3(wp.pos);
      const g = readVec3(wp.tgt || wp.target);
      return {
        pos: makeVec3(p[0], p[1], p[2]),
        tgt: makeVec3(g[0], g[1], g[2]),
        fov: typeof wp.fov === 'number' ? wp.fov : 46,
        roll: typeof wp.roll === 'number' ? wp.roll : 0,
        label: wp.label || '',
        segmentIndex: n - 1
      };
    }

    // Locate active segment i: waypoints[i].t <= t <= waypoints[i + 1].t
    let seg = 0;
    for (let i = 0; i < n - 1; i++) {
      if (t >= waypoints[i].t && t <= waypoints[i + 1].t) {
        seg = i;
        break;
      }
    }

    const times = new Array(n);
    const holdFlags = new Array(n);
    const px = new Array(n), py = new Array(n), pz = new Array(n);
    const tx = new Array(n), ty = new Array(n), tz = new Array(n);
    const fovs = new Array(n), rolls = new Array(n);

    for (let i = 0; i < n; i++) {
      const wp = waypoints[i];
      times[i] = wp.t;
      holdFlags[i] = Boolean(wp.hold);
      const p = readVec3(wp.pos);
      const g = readVec3(wp.tgt || wp.target);
      px[i] = p[0]; py[i] = p[1]; pz[i] = p[2];
      tx[i] = g[0]; ty[i] = g[1]; tz[i] = g[2];
      fovs[i] = typeof wp.fov === 'number' ? wp.fov : 46;
      rolls[i] = typeof wp.roll === 'number' ? wp.roll : 0;
    }

    const dt = Math.max(1e-5, times[seg + 1] - times[seg]);
    const u = clamp((t - times[seg]) / dt, 0, 1);

    function sampleChannel(arr) {
      const m0 = computeTangent1D(arr, times, seg, holdFlags);
      const m1 = computeTangent1D(arr, times, seg + 1, holdFlags);
      return hermite1D(arr[seg], arr[seg + 1], m0, m1, dt, u);
    }

    const pos = makeVec3(sampleChannel(px), sampleChannel(py), sampleChannel(pz));
    const tgt = makeVec3(sampleChannel(tx), sampleChannel(ty), sampleChannel(tz));
    const fov = clamp(sampleChannel(fovs), 18, 95);
    const roll = sampleChannel(rolls);
    const label = waypoints[seg].label || waypoints[seg + 1].label || '';

    return { pos, tgt, fov, roll, label, segmentIndex: seg };
  }

  return {
    clamp,
    lerp,
    smoothstep,
    seededRng,
    makeCanvasTex,
    createClapboardTex,
    createWallpaperTex,
    createHardwoodTex,
    createRugTex,
    createCheckeredTileTex,
    createRulerTex,
    createCinematicSky,
    createCinematicComposer,
    buildStickman3D,
    evalZeroCutCamera
  };
});
