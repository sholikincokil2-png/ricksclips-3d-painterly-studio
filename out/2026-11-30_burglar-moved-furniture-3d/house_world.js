// 3D Sinematik — The Burglar Who Only Moved Furniture (RicksClip)
// Adegan 1 Pembuka (0-8s): Lingkungan suburban malam detail (bukan kotak) dengan kubah langit shader gradasi,
// bulan purnama satu arah vs lampu kuning hangat, kabut 3 lapis lembut, dan transisi dinding kaca Sinar-X
// menampakkan ruang tamu (sofa, pemukul bisbol, kulkas, meja kopi) + jejak geser 1 inci ke kiri.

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
  function makeCanvasTex(w, h, drawFn, repeat = [1, 1], clampEdge = false) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    if (clampEdge) {
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
    } else {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeat[0], repeat[1]);
    }
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    return tex;
  }

  // ---------------------------------------------------------------------------
  // 1. Tekstur Prosedural Rumah & Interior (Papan Clapboard, Genteng, Jendela, Kayu)
  // ---------------------------------------------------------------------------
  function createClapboardTex() {
    return makeCanvasTex(512, 512, (ctx, w, h) => {
      const rng = seededRng(301);
      ctx.fillStyle = '#586880';
      ctx.fillRect(0, 0, w, h);
      const planks = 22;
      const ph = h / planks;
      for (let i = 0; i < planks; i++) {
        const shade = 82 + Math.floor(rng() * 14);
        ctx.fillStyle = `rgb(${shade}, ${shade + 12}, ${shade + 30})`;
        ctx.fillRect(0, i * ph, w, ph - 2);
        // Crisp lap-siding shadow seam
        ctx.fillStyle = 'rgba(8, 14, 26, 0.52)';
        ctx.fillRect(0, (i + 1) * ph - 2.4, w, 2.4);
      }
      for (let s = 0; s < 140; s++) {
        ctx.fillStyle = `rgba(10, 18, 34, ${0.04 + rng() * 0.06})`;
        ctx.fillRect(rng() * w, rng() * h, 14 + rng() * 32, 2);
      }
    }, [2, 2]);
  }

  function createShingleRoofTex() {
    return makeCanvasTex(512, 512, (ctx, w, h) => {
      const rng = seededRng(709);
      ctx.fillStyle = '#0B121C';
      ctx.fillRect(0, 0, w, h);
      const rows = 20;
      const rh = h / rows;
      const cols = 14;
      const cw = w / cols;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const x0 = c * cw + off;
          const y0 = r * rh;
          const l = 9 + Math.floor(rng() * 9);
          ctx.fillStyle = `hsl(216, 30%, ${l}%)`;
          ctx.fillRect(x0 + 1, y0 + 1, cw - 2, rh - 2.8);
          ctx.fillStyle = 'rgba(2, 5, 10, 0.80)';
          ctx.fillRect(x0, y0 + rh - 2.8, cw, 2.8);
        }
      }
    }, [5, 4]);
  }

  function createStoneTex() {
    return makeCanvasTex(512, 256, (ctx, w, h) => {
      const rng = seededRng(512);
      ctx.fillStyle = '#2B3340';
      ctx.fillRect(0, 0, w, h);
      for (let r = 0; r < 6; r++) {
        const rh = h / 6;
        const off = (r % 2) * 32;
        for (let c = -1; c < 10; c++) {
          const v = 40 + Math.floor(rng() * 24);
          ctx.fillStyle = `rgb(${v}, ${v + 4}, ${v + 12})`;
          ctx.fillRect(c * 58 + off + 2, r * rh + 2, 54, rh - 4);
        }
      }
    }, [3, 1]);
  }

  function createHardwoodTex() {
    return makeCanvasTex(512, 512, (ctx, w, h) => {
      const rng = seededRng(444);
      ctx.fillStyle = '#5E3D26';
      ctx.fillRect(0, 0, w, h);
      const planks = 14;
      const ph = h / planks;
      for (let r = 0; r < planks; r++) {
        const l = 24 + Math.floor(rng() * 10);
        ctx.fillStyle = `hsl(26, 44%, ${l}%)`;
        ctx.fillRect(0, r * ph + 1, w, ph - 2);
        ctx.fillStyle = 'rgba(18, 10, 6, 0.55)';
        ctx.fillRect(0, (r + 1) * ph - 1.5, w, 1.5);
      }
    }, [3, 3]);
  }

  function createWarmWindowMaps(litRatio = 0.85, seed = 19) {
    const W = 256, H = 256;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const ec = document.createElement('canvas'); ec.width = W; ec.height = H;
    const ectx = ec.getContext('2d');

    const rng = seededRng(seed);
    const isLit = rng() < litRatio;

    ctx.fillStyle = isLit ? '#FFCB72' : '#182436';
    ctx.fillRect(0, 0, W, H);
    ectx.fillStyle = '#000000';
    ectx.fillRect(0, 0, W, H);

    if (isLit) {
      // Soft interior drape shadow gradient from edges toward warm lamp center
      const g = ctx.createRadialGradient(W * 0.5, H * 0.62, 16, W * 0.5, H * 0.55, W * 0.72);
      g.addColorStop(0, '#FFF1C2');
      g.addColorStop(0.55, '#FFB146');
      g.addColorStop(1, '#58341A');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      const eg = ectx.createRadialGradient(W * 0.5, H * 0.62, 12, W * 0.5, H * 0.55, W * 0.72);
      eg.addColorStop(0, '#FFF0BA');
      eg.addColorStop(0.6, '#FFA838');
      eg.addColorStop(1, '#261408');
      ectx.fillStyle = eg;
      ectx.fillRect(0, 0, W, H);
    }

    // Drape silhouette on top corners
    ctx.fillStyle = 'rgba(18, 22, 32, 0.36)';
    ctx.fillRect(0, 0, 38, H);
    ctx.fillRect(W - 38, 0, 38, H);

    const map = new THREE.CanvasTexture(c); map.encoding = THREE.sRGBEncoding;
    const emissiveMap = new THREE.CanvasTexture(ec); emissiveMap.encoding = THREE.sRGBEncoding;
    return { map, emissiveMap };
  }

  function createShiftArrowsTex() {
    return makeCanvasTex(512, 256, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      // Glowing cyan/gold ghostly baseline marker showing prior positions shifting 1 inch left
      ctx.strokeStyle = 'rgba(120, 212, 255, 0.85)';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 8]);
      ctx.strokeRect(20, 24, w - 40, h - 48);
      ctx.setLineDash([]);
      // Subtle left shift arrows
      ctx.fillStyle = 'rgba(255, 206, 118, 0.92)';
      for (const y of [76, 128, 180]) {
        ctx.beginPath();
        ctx.moveTo(140, y);
        ctx.lineTo(185, y - 16);
        ctx.lineTo(185, y - 6);
        ctx.lineTo(350, y - 6);
        ctx.lineTo(350, y + 6);
        ctx.lineTo(185, y + 6);
        ctx.lineTo(185, y + 16);
        ctx.closePath();
        ctx.fill();
      }
    }, [1, 1], true);
  }

  // ---------------------------------------------------------------------------
  // 2. Bangun Adegan Rumah Suburban Malam + Langit Gradasi + Interior Sinar-X
  // ---------------------------------------------------------------------------
  function buildHouseScene(scene) {
    const group = new THREE.Group();
    scene.add(group);

    // Cahaya bulan satu arah dari belakang-kiri-atas: sisi depan-kanan & atap tangkap rim dingin, sisi lain gelap
    const moonDir = new THREE.Vector3(-0.48, 0.52, -0.70).normalize();

    scene.background = new THREE.Color('#030812');
    scene.fog = new THREE.FogExp2(0x050E1E, 0.0115);

    const moonLight = new THREE.DirectionalLight('#9AC4FF', 2.25);
    moonLight.position.copy(moonDir).multiplyScalar(68);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.set(2048, 2048);
    moonLight.shadow.camera.near = 10;
    moonLight.shadow.camera.far = 150;
    moonLight.shadow.camera.left = -28;
    moonLight.shadow.camera.right = 28;
    moonLight.shadow.camera.top = 26;
    moonLight.shadow.camera.bottom = -20;
    moonLight.shadow.bias = -0.0005;

    // Subtle cool night skylight fill (sisi lain tetap gelap tegas!)
    const hemi = new THREE.HemisphereLight('#16325C', '#030810', 0.28);

    // Focused golden porch pool + warm living room glow (kontras biru malam tua vs kuning hangat!)
    const porchLight = new THREE.PointLight('#FFB044', 1.85, 8.5, 1.8);
    porchLight.position.set(0.0, 2.75, 5.1);
    const livingLight = new THREE.PointLight('#FFC05E', 2.45, 11.5, 1.5);
    livingLight.position.set(1.6, 2.25, 0.8);
    const kitchenLight = new THREE.PointLight('#FFAE48', 1.35, 8.5, 1.6);
    kitchenLight.position.set(-2.5, 2.1, -1.5);

    group.add(moonLight, hemi, porchLight, livingLight, kitchenLight);

    // Kubah Langit Shader Gradasi Biru Dongker Malam -> Hitam Pekat + Bulan + Bintang Bulat Halus
    const skyUniforms = {
      uMoonDir: { value: moonDir },
      uTime: { value: 0 }
    };
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(240, 32, 24),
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
            // Smooth atmospheric night gradient: misty deep slate-navy near horizon -> midnight navy -> velvety black zenith
            vec3 cHorizon = vec3(0.045, 0.112, 0.220);
            vec3 cMid = vec3(0.016, 0.042, 0.098);
            vec3 cZenith = vec3(0.004, 0.010, 0.026);
            vec3 skyCol = mix(cHorizon, cMid, smoothstep(0.0, 0.26, h));
            skyCol = mix(skyCol, cZenith, smoothstep(0.22, 0.78, h));

            // Moon glow & crisp pale disc
            float mDot = max(dot(normalize(vDir), uMoonDir), 0.0);
            skyCol += vec3(0.28, 0.48, 0.82) * pow(mDot, 16.0) * 0.42;
            skyCol += vec3(1.12, 1.24, 1.42) * smoothstep(0.9986, 0.9994, mDot);

            // Soft round stars (zero blocky edges)
            vec2 sp = vec2(atan(vDir.z, vDir.x) * 34.0, vDir.y * 54.0);
            vec2 cell = floor(sp);
            vec2 f = fract(sp) - 0.5;
            vec2 rnd = hash22(cell) - 0.5;
            float st = hash21(cell);
            float d = length(f - rnd * 0.56);
            float size = mix(0.06, 0.105, fract(st * 17.3));
            float starDot = smoothstep(size, 0.01, d) * step(0.855, st);
            float twinkle = 0.65 + 0.35 * sin(uTime * 1.5 + st * 48.0);
            float elevMask = smoothstep(0.06, 0.30, h) * (1.0 - smoothstep(0.94, 0.99, mDot));
            skyCol += vec3(0.78, 0.89, 1.06) * starDot * twinkle * elevMask * 1.15;

            gl_FragColor = vec4(skyCol, 1.0);
          }
        `
      })
    );
    group.add(skyDome);

    // -------------------------------------------------------------------------
    // Pekarangan Malam + Jalan Aspal Basah + Trotoar + Jalan Masuk (Circular Ground)
    // -------------------------------------------------------------------------
    const groundMat = new THREE.ShaderMaterial({
      uniforms: { uMoonDir: { value: moonDir } },
      vertexShader: /* glsl */ `
        varying vec3 vW;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vW = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uMoonDir;
        varying vec3 vW;
        float h2(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
        }
        void main() {
          float n = h2(floor(vW.xz * 2.5));
          // Deep wet suburban lawn vs driveway vs sidewalk/street
          vec3 col = mix(vec3(0.020, 0.052, 0.072), vec3(0.028, 0.068, 0.088), n * 0.6);

          // Paved concrete driveway at right (x in [4.8..8.8], z > -1)
          float driveMask = smoothstep(4.6, 4.9, vW.x) * (1.0 - smoothstep(8.7, 9.0, vW.x)) * smoothstep(-1.0, 0.0, vW.z);
          col = mix(col, vec3(0.045, 0.062, 0.095) + n * 0.012, driveMask);

          // Front stone walkway from porch steps (x in [-0.9..0.9], z in [5.5..14.0])
          float walkMask = (1.0 - smoothstep(0.85, 1.05, abs(vW.x))) * smoothstep(5.2, 5.6, vW.z) * (1.0 - smoothstep(13.6, 14.0, vW.z));
          col = mix(col, vec3(0.068, 0.088, 0.125), walkMask);

          // Sidewalk & Street curb (z > 13.8)
          float walkBar = smoothstep(13.6, 13.9, vW.z) * (1.0 - smoothstep(15.2, 15.5, vW.z));
          col = mix(col, vec3(0.078, 0.098, 0.135), walkBar);
          float road = smoothstep(15.4, 15.8, vW.z);
          col = mix(col, vec3(0.018, 0.026, 0.044) + n * 0.01, road);

          // Warm golden light spill on porch steps & front lawn below living room window
          float warmPorch = exp(-length(vW.xz - vec2(0.0, 6.2)) * 0.36);
          float warmWin = exp(-length(vW.xz - vec2(2.6, 5.2)) * 0.45);
          col += vec3(0.95, 0.56, 0.16) * (warmPorch * 0.24 + warmWin * 0.18);

          // Distance horizon fade blending seamlessly into sky horizon
          float dist = length(cameraPosition - vW);
          float fogF = smoothstep(35.0, 195.0, dist);
          col = mix(col, vec3(0.032, 0.082, 0.168), fogF);
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    const groundGeo = new THREE.CircleGeometry(220, 64);
    groundGeo.rotateX(-Math.PI / 2);
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.receiveShadow = true;
    group.add(ground);

    // -------------------------------------------------------------------------
    // Materials Rumah (Eksterior Solid -> Kaca Sinar-X Bercahaya)
    // -------------------------------------------------------------------------
    const wallTex = createClapboardTex();
    const roofTex = createShingleRoofTex();
    const stoneTex = createStoneTex();
    const woodFloorTex = createHardwoodTex();

    // Exterior front/side facade materials that can morph smoothly to glowing X-Ray glass!
    const facadeFrontMat = new THREE.MeshStandardMaterial({
      map: wallTex,
      roughness: 0.80,
      metalness: 0.04,
      transparent: true,
      opacity: 1.0
    });
    const facadeSolidMat = new THREE.MeshStandardMaterial({ map: wallTex, color: '#9EAEC4', roughness: 0.82, metalness: 0.04 });
    const trimMat = new THREE.MeshStandardMaterial({
      color: '#DCD8CE',
      roughness: 0.56,
      metalness: 0.04,
      transparent: true,
      opacity: 1.0
    });
    const trimSolidMat = new THREE.MeshStandardMaterial({ color: '#DCD8CE', roughness: 0.56, metalness: 0.04 });
    const roofMat = new THREE.MeshStandardMaterial({
      map: roofTex,
      roughness: 0.90,
      metalness: 0.02,
      transparent: true,
      opacity: 1.0
    });
    const stoneMat = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.84 });
    const doorWoodMat = new THREE.MeshStandardMaterial({ color: '#69381E', roughness: 0.56, metalness: 0.10 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#E8B654', roughness: 0.28, metalness: 0.85 });
    const glassWindowMat = new THREE.MeshPhysicalMaterial({
      color: '#7CB8E8',
      transparent: true,
      opacity: 0.22,
      roughness: 0.15,
      metalness: 0.10
    });

    const house = new THREE.Group();
    group.add(house);

    // Stone Foundation Base (h = 0.45)
    const foundation = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.45, 8.2), stoneMat);
    foundation.position.set(0, 0.225, 0);
    foundation.receiveShadow = true;
    house.add(foundation);

    // Back, Left & Interior Floor Shells (always solid framing so furniture feels grounded even during X-Ray!)
    const floorBase = new THREE.Mesh(
      new THREE.BoxGeometry(10.4, 0.18, 7.8),
      new THREE.MeshStandardMaterial({ map: woodFloorTex, roughness: 0.58 })
    );
    floorBase.position.set(0, 0.48, 0);
    floorBase.receiveShadow = true;
    house.add(floorBase);

    const floor2Slab = new THREE.Mesh(
      new THREE.BoxGeometry(10.3, 0.16, 7.6),
      new THREE.MeshStandardMaterial({ color: '#242B38', roughness: 0.75 })
    );
    floor2Slab.position.set(0, 3.45, 0);
    house.add(floor2Slab);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(10.6, 5.8, 0.22), facadeSolidMat);
    backWall.position.set(0, 3.35, -3.95);
    backWall.castShadow = true; backWall.receiveShadow = true;
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 5.8, 8.0), facadeFrontMat);
    leftWall.position.set(-5.25, 3.35, 0);
    leftWall.castShadow = true; leftWall.receiveShadow = true;
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 5.8, 8.0), facadeFrontMat);
    rightWall.position.set(5.25, 3.35, 0);
    rightWall.castShadow = true; rightWall.receiveShadow = true;
    house.add(backWall, leftWall, rightWall);

    // Front Wall Panels Framing Large Picture Window (Right-Side Floor 1, Glass Open!) & Front Door (Center)
    // Using clean segmented wall sections so living room is visibly framed behind glass!
    function addFrontSeg(x, y, w, h) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.22), facadeFrontMat);
      m.position.set(x, y, 3.95);
      m.castShadow = true; m.receiveShadow = true;
      house.add(m);
    }
    addFrontSeg(-3.2, 3.35, 4.1, 5.8);  // Front Left Full (1st & 2nd floor)
    addFrontSeg(0.0, 4.65, 2.4, 3.2);   // Above Front Door (2nd floor center)
    addFrontSeg(3.2, 4.85, 4.1, 2.8);   // Upper 2nd floor right
    addFrontSeg(3.2, 0.90, 4.1, 0.9);   // Knee wall beneath big picture window
    addFrontSeg(1.38, 2.42, 0.45, 2.15);// Pillar between door and picture window
    addFrontSeg(5.02, 2.42, 0.45, 2.15);// Corner pillar right of picture window

    // Corner Trim Boards (white vertical corner pilasters!)
    for (const [cx, cz] of [[-5.3, 4.0], [5.3, 4.0], [-5.3, -4.0], [5.3, -4.0]]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.26, 5.85, 0.26), trimMat);
      col.position.set(cx, 3.35, cz);
      house.add(col);
    }

    // Main Gable Roof (Sloped Shingle Triangles + Overhang + White Fascia + Brick Chimney + Roof Dormer)
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-4.5, 0);
    gableShape.lineTo(4.5, 0);
    gableShape.lineTo(0, 2.85);
    gableShape.closePath();
    const gableExtrude = new THREE.ExtrudeGeometry(gableShape, { depth: 11.2, bevelEnabled: false });
    gableExtrude.rotateY(Math.PI / 2);
    gableExtrude.translate(-5.6, 6.20, 0);
    const roofGableCore = new THREE.Mesh(gableExtrude, facadeFrontMat);
    roofGableCore.castShadow = true;
    house.add(roofGableCore);

    // Two wide overhanging shingle roof slopes
    const slopeGeo = new THREE.BoxGeometry(11.8, 0.22, 5.45);
    const slopeF = new THREE.Mesh(slopeGeo, roofMat);
    slopeF.position.set(0, 7.62, 2.38); slopeF.rotation.x = 0.56; slopeF.castShadow = true;
    const slopeB = new THREE.Mesh(slopeGeo, roofMat);
    slopeB.position.set(0, 7.62, -2.38); slopeB.rotation.x = -0.56; slopeB.castShadow = true;
    // White gable trim fascia
    const ridgeCap = new THREE.Mesh(new THREE.BoxGeometry(11.9, 0.16, 0.28), trimMat);
    ridgeCap.position.set(0, 9.05, 0);
    house.add(slopeF, slopeB, ridgeCap);

    // Roof Dormer Window (Attic peek with warm faint night glow)
    const dormer = new THREE.Group();
    dormer.position.set(0, 7.45, 2.55);
    const dBox = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.35, 1.6), facadeFrontMat);
    const dRoofL = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.12, 1.9), roofMat);
    dRoofL.position.set(-0.48, 0.92, 0.05); dRoofL.rotation.z = 0.55;
    const dRoofR = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.12, 1.9), roofMat);
    dRoofR.position.set(0.48, 0.92, 0.05); dRoofR.rotation.z = -0.55;
    dormer.add(dBox, dRoofL, dRoofR);
    house.add(dormer);

    // Tall Brick Chimney on Left Roof Slope
    const chimney = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 2.6, 0.95),
      new THREE.MeshStandardMaterial({ color: '#5A2C22', roughness: 0.85 })
    );
    chimney.position.set(-3.4, 8.6, -1.2);
    const chCap = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.16, 1.12), stoneMat);
    chCap.position.set(-3.4, 9.95, -1.2);
    house.add(chimney, chCap);

    // Reusable Detailed Framed Window Builder (Casing, Sill, Cross-Mullions, Warm Luminous Pane!)
    function addWindow(wx, wy, wz, ww, wh, rotY = 0, litProb = 0.88, seed = 10, openInterior = false) {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      wg.rotation.y = rotY;

      // Outer white casing & projecting sill
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.24, 0.14, 0.18), trimSolidMat);
      topBar.position.y = wh * 0.5 + 0.05;
      const sill = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.30, 0.12, 0.26), trimSolidMat);
      sill.position.set(0, -wh * 0.5 - 0.05, 0.04);
      const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.12, wh, 0.16), trimSolidMat);
      sideL.position.x = -ww * 0.5 - 0.04;
      const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.12, wh, 0.16), trimSolidMat);
      sideR.position.x = ww * 0.5 + 0.04;

      // Thin grid mullions (crossbars)
      const midH = new THREE.Mesh(new THREE.BoxGeometry(ww, 0.06, 0.10), trimSolidMat);
      const midV = new THREE.Mesh(new THREE.BoxGeometry(0.06, wh, 0.10), trimSolidMat);
      wg.add(topBar, sill, sideL, sideR, midH, midV);

      if (openInterior) {
        // Real transparent glass looking directly inside living room!
        const pane = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), glassWindowMat);
        wg.add(pane);
      } else {
        const wtex = createWarmWindowMaps(litProb, seed);
        const wmat = new THREE.MeshStandardMaterial({
          map: wtex.map,
          emissiveMap: wtex.emissiveMap,
          emissive: new THREE.Color('#FFAA3C'),
          emissiveIntensity: 1.45,
          roughness: 0.25
        });
        const pane = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), wmat);
        pane.position.z = 0.01;
        wg.add(pane);
      }
      house.add(wg);
    }

    // Living Room Large Open Picture Window (Front Right Floor 1 -> transparent into real 3D furniture!)
    addWindow(3.2, 2.38, 4.09, 3.10, 1.95, 0, 1.0, 21, true);
    // Remaining Detailed House Windows cleanly seated in front of clapboard wall face (z=4.06 -> 4.09!)
    addWindow(-3.2, 2.35, 4.09, 1.45, 1.65, 0, 1.0, 11, false);  // Front Left F1 (warm golden room!)
    addWindow(-3.2, 4.85, 4.09, 1.45, 1.45, 0, 0.0, 23, false);  // Daughter room (dark sleeping 03:00 AM)
    addWindow(0.0, 4.85, 4.09, 1.25, 1.45, 0, 1.0, 12, false);   // Hallway 2nd floor (warm glowing hall!)
    addWindow(3.2, 4.85, 4.09, 1.55, 1.45, 0, 0.0, 25, false);   // Master bedroom (dark sleeping 03:00 AM)
    addWindow(0.0, 7.52, 3.40, 0.95, 0.88, 0, 1.0, 14, false);   // Attic dormer window (warm faint light!)
    // Side Windows (Right facade visible on oblique 9:16!)
    addWindow(5.38, 2.35, 1.2, 1.35, 1.60, Math.PI / 2, 1.0, 27, true);
    addWindow(5.38, 2.35, -1.8, 1.35, 1.60, Math.PI / 2, 1.0, 15, false);
    addWindow(5.38, 4.85, 0.0, 1.45, 1.45, Math.PI / 2, 0.0, 29, false);

    // Classic Front Porch (Deck + 3 Steps + 4 Molded Columns + Sloped Porch Roof + Railings + Door + Brass Keyhole!)
    const porchDeck = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.24, 2.4), new THREE.MeshStandardMaterial({ map: woodFloorTex, roughness: 0.72 }));
    porchDeck.position.set(-1.35, 0.40, 5.15);
    porchDeck.receiveShadow = true;
    house.add(porchDeck);

    for (let st = 0; st < 3; st++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 0.42), stoneMat);
      step.position.set(0.0, 0.32 - st * 0.12, 6.45 + st * 0.38);
      step.receiveShadow = true;
      house.add(step);
    }

    const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.18, 2.8), roofMat);
    porchRoof.position.set(-1.35, 3.62, 5.25);
    porchRoof.rotation.x = 0.22;
    porchRoof.castShadow = true;
    house.add(porchRoof);

    // 4 Porch Columns + Railings
    const colXs = [-3.9, -2.2, -0.8, 1.2];
    colXs.forEach((cx) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.05, 12), trimSolidMat);
      col.position.set(cx, 1.98, 6.18);
      col.castShadow = true;
      house.add(col);
    });
    const railTop = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 0.12), trimSolidMat);
    railTop.position.set(-2.45, 1.32, 6.18);
    house.add(railTop);
    for (let bi = 0; bi < 12; bi++) {
      const bal = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.84, 0.05), trimSolidMat);
      bal.position.set(lerp(-3.8, -0.95, bi / 11), 0.90, 6.18);
      house.add(bal);
    }

    // Ornate Front Door + Brass Doorknob & Keyhole + Twin Glowing Porch Lanterns
    const frontDoor = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.45, 0.14), doorWoodMat);
    frontDoor.position.set(0.0, 1.72, 3.96);
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.36, 2.58, 0.18), trimSolidMat);
    doorFrame.position.set(0.0, 1.78, 3.92);
    const doorKnob = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), brassMat);
    doorKnob.position.set(0.42, 1.52, 4.06);
    const doorKeyhole = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.02), brassMat);
    doorKeyhole.position.set(0.42, 1.40, 4.05);
    house.add(doorFrame, frontDoor, doorKnob, doorKeyhole);

    for (const lx of [-0.95, 0.95]) {
      const lFrame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.18), new THREE.MeshStandardMaterial({ color: '#1A2028' }));
      lFrame.position.set(lx, 2.48, 4.12);
      const lBulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: '#FFE4A2' }));
      lBulb.position.set(lx, 2.46, 4.14);
      house.add(lFrame, lBulb);
    }

    // -------------------------------------------------------------------------
    // 3. Interior Ruang Tamu & Dapur Detail (Terlihat Saat Kaca Sinar-X!)
    // -------------------------------------------------------------------------
    const interior = new THREE.Group();
    house.add(interior);

    const rugMat = new THREE.MeshStandardMaterial({ color: '#4B282A', roughness: 0.9 });
    const rug = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.03, 2.8), rugMat);
    rug.position.set(2.5, 0.58, 0.8);
    interior.add(rug);

    // Sculpted Plush Living Room Sofa (curved cushions + armrests + back + wooden legs)
    const sofaGroup = new THREE.Group();
    const sofaMat = new THREE.MeshStandardMaterial({ color: '#2F465E', roughness: 0.78 });
    const sofaCushionMat = new THREE.MeshStandardMaterial({ color: '#3B5674', roughness: 0.76 });
    const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.42, 1.05), sofaMat);
    sofaBase.position.y = 0.34;
    const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.68, 0.28), sofaMat);
    sofaBack.position.set(0, 0.72, -0.38);
    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.05, 10), sofaCushionMat);
    armL.rotation.x = Math.PI / 2; armL.position.set(-1.26, 0.62, 0);
    const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.05, 10), sofaCushionMat);
    armR.rotation.x = Math.PI / 2; armR.position.set(1.26, 0.62, 0);
    sofaGroup.add(sofaBase, sofaBack, armL, armR);
    for (const cx of [-0.74, 0, 0.74]) {
      const cush = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.16, 0.78), sofaCushionMat);
      cush.position.set(cx, 0.60, 0.06);
      sofaGroup.add(cush);
    }
    // Wooden Baseball Bat resting on right armrest (nod to dad's night watch!)
    const bat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.025, 1.05, 10),
      new THREE.MeshStandardMaterial({ color: '#C68C4E', roughness: 0.52 })
    );
    bat.position.set(1.42, 0.56, 0.32);
    bat.rotation.set(0.28, 0, -0.26);
    sofaGroup.add(bat);

    sofaGroup.position.set(2.55, 0.56, -0.05);
    interior.add(sofaGroup);

    // Coffee Table + Glowing Table Lamp + Rug
    const tableTop = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 0.09, 0.85),
      new THREE.MeshStandardMaterial({ color: '#744828', roughness: 0.45 })
    );
    tableTop.position.set(2.55, 1.02, 1.55);
    const tableBase = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.36, 0.55),
      new THREE.MeshStandardMaterial({ color: '#422818', roughness: 0.65 })
    );
    tableBase.position.set(2.55, 0.78, 1.55);
    interior.add(tableTop, tableBase);

    // Standing Warm Floor Lamp Next to Sofa (sources the cozy amber room glow!)
    const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.85, 8), brassMat);
    lampPole.position.set(0.85, 1.48, 0.05);
    const lampShade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.36, 0.44, 14, 1, false),
      new THREE.MeshBasicMaterial({ color: '#FFE49E' })
    );
    lampShade.position.set(0.85, 2.38, 0.05);
    interior.add(lampPole, lampShade);

    // Tall Kitchen Refrigerator (in back-left corner ready for "blocking back door" beat!)
    const fridge = new THREE.Mesh(
      new THREE.BoxGeometry(1.08, 2.25, 1.02),
      new THREE.MeshStandardMaterial({ color: '#DCE2EC', roughness: 0.32, metalness: 0.45 })
    );
    fridge.position.set(-2.5, 1.68, -2.3);
    const fHandle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.85, 0.06), brassMat);
    fHandle.position.set(-2.12, 1.95, -1.78);
    interior.add(fridge, fHandle);

    // Second-Floor Bed (right side 2nd floor, subtle silhouette in X-Ray!)
    const bedFrame = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.52, 2.4),
      new THREE.MeshStandardMaterial({ color: '#485E78', roughness: 0.72 })
    );
    bedFrame.position.set(2.4, 3.82, -1.2);
    interior.add(bedFrame);

    // Ghostly "1 INCH TO THE LEFT" Ghost Box Outline + Left Arrows clearly visible beside shifted sofa!
    const shiftMarkerMat = new THREE.MeshBasicMaterial({
      map: createShiftArrowsTex(),
      transparent: true,
      opacity: 0.0,
      depthWrite: false
    });
    const shiftMarker = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.35), shiftMarkerMat);
    shiftMarker.rotation.x = -Math.PI / 2;
    shiftMarker.position.set(2.55, 0.63, 0.88);
    interior.add(shiftMarker);

    // Translucent Cyan Ghost Wireframe showing Sofa's PREVIOUS position to the right!
    const sofaGhostMat = new THREE.LineBasicMaterial({ color: '#7CE0FF', transparent: true, opacity: 0.0 });
    const sofaGhost = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(2.75, 0.85, 1.05)),
      sofaGhostMat
    );
    sofaGhost.position.set(2.82, 0.99, -0.05);
    interior.add(sofaGhost);

    // Glowing Cyan Structural X-Ray Wireframe Outline
    const xrayEdgesMat = new THREE.LineBasicMaterial({ color: '#64C8FF', transparent: true, opacity: 0.0 });
    const xrayWireBox = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(10.65, 5.82, 7.98)),
      xrayEdgesMat
    );
    xrayWireBox.position.set(0, 3.35, 0);
    house.add(xrayWireBox);

    // -------------------------------------------------------------------------
    // 4. Mobil Sedan Klasik Proporsional di Driveway + Pagar Kayu + Kotak Pos + Pohon
    // -------------------------------------------------------------------------
    const car = new THREE.Group();
    const carPaint = new THREE.MeshStandardMaterial({ color: '#283C54', roughness: 0.48, metalness: 0.25 });
    const carGlass = new THREE.MeshStandardMaterial({ color: '#0B1522', roughness: 0.18, metalness: 0.35 });
    const trimDarkMat = new THREE.MeshStandardMaterial({ color: '#3E4B5E', roughness: 0.65, metalness: 0.15 });
    const tireMat = new THREE.MeshStandardMaterial({ color: '#0C1016', roughness: 0.86 });
    const wheelRimMat = new THREE.MeshStandardMaterial({ color: '#8A96A6', roughness: 0.42, metalness: 0.55 });

    // Realistic sedan side profile: trunk/rear (+Z), cabin, sleek hood facing house (-Z)
    const carProf = new THREE.Shape();
    carProf.moveTo(-2.15, 0.28);
    carProf.lineTo(2.15, 0.28);
    carProf.lineTo(2.12, 0.78);
    carProf.lineTo(1.50, 0.84);
    carProf.lineTo(1.02, 1.36);
    carProf.lineTo(-0.42, 1.36);
    carProf.lineTo(-1.05, 0.86);
    carProf.lineTo(-2.12, 0.72);
    carProf.closePath();
    const carGeo = new THREE.ExtrudeGeometry(carProf, { depth: 1.72, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 2 });
    carGeo.rotateY(Math.PI / 2);
    carGeo.translate(-0.86, 0, 0);
    const carBody = new THREE.Mesh(carGeo, carPaint);
    carBody.castShadow = true; carBody.receiveShadow = true;
    car.add(carBody);

    // Distinct Flush Side & Windshield Glass + Matte Dark Bumpers
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.34, 1.34), carGlass);
    sideGlass.position.set(0, 1.11, -0.28);
    const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.52, 0.06), carGlass);
    frontGlass.position.set(0, 1.11, 0.74); frontGlass.rotation.x = -0.88;
    const bumperR = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.14, 0.10), trimDarkMat);
    bumperR.position.set(0, 0.36, 2.18);
    car.add(sideGlass, frontGlass, bumperR);

    for (const [wx, wz] of [[-0.86, 1.32], [0.86, 1.32], [-0.86, -1.28], [0.86, -1.28]]) {
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 16), tireMat);
      tire.rotation.z = Math.PI / 2;
      tire.position.set(wx, 0.34, wz);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.24, 10), wheelRimMat);
      rim.rotation.z = Math.PI / 2;
      rim.position.set(wx, 0.34, wz);
      car.add(tire, rim);
    }
    for (const tx of [-0.66, 0.66]) {
      const tail = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.09, 0.04),
        new THREE.MeshStandardMaterial({ color: '#681E1A', roughness: 0.35 })
      );
      tail.position.set(tx, 0.66, 2.16);
      car.add(tail);
    }
    car.position.set(6.8, 0.0, 9.2);
    car.rotation.y = 0.05;
    group.add(car);

    // White Picket Fence across Front Yard (42 individual pickets via InstancedMesh!)
    const picketGeo = new THREE.BoxGeometry(0.14, 0.88, 0.06);
    const pickets = new THREE.InstancedMesh(picketGeo, trimSolidMat, 42);
    const dum = new THREE.Object3D();
    let pIdx = 0;
    for (let i = 0; i < 42; i++) {
      const px = lerp(-9.5, 4.2, i / 41);
      if (px > -1.0 && px < 1.0) continue; // opening for walkway!
      dum.position.set(px, 0.46, 12.6);
      dum.updateMatrix();
      pickets.setMatrixAt(pIdx++, dum.matrix);
    }
    pickets.count = pIdx;
    pickets.castShadow = true;
    group.add(pickets);

    const fenceRail = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.06, 0.06), trimSolidMat);
    fenceRail.position.set(-5.25, 0.62, 12.6);
    const fenceRailR = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.06, 0.06), trimSolidMat);
    fenceRailR.position.set(2.6, 0.62, 12.6);
    group.add(fenceRail, fenceRailR);

    // Classic Roadside Mailbox at Driveway Corner
    const mailPost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.15, 8), trimSolidMat);
    mailPost.position.set(3.9, 0.58, 12.6);
    const mailBox = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.48, 12), new THREE.MeshStandardMaterial({ color: '#243044', roughness: 0.45 }));
    mailBox.rotation.x = Math.PI / 2;
    mailBox.position.set(3.9, 1.16, 12.6);
    group.add(mailPost, mailBox);

    // Sculpted Night Trees (Clean Single High-Subdiv Crown — ZERO Intersecting Seam Teeth!)
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#181412', roughness: 0.90 });
    const leafMat = new THREE.MeshStandardMaterial({ color: '#0E2432', roughness: 0.92, flatShading: false });
    function addTree(tx, tz, sc) {
      const tg = new THREE.Group();
      tg.position.set(tx, 0, tz);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * sc, 0.34 * sc, 3.6 * sc, 10), trunkMat);
      trunk.position.y = 1.8 * sc; trunk.castShadow = true;
      const crown = new THREE.Mesh(new THREE.SphereGeometry(2.25 * sc, 22, 16), leafMat);
      crown.scale.set(1.08, 1.15, 0.96);
      crown.position.y = 4.65 * sc;
      const topCrown = new THREE.Mesh(new THREE.SphereGeometry(1.45 * sc, 18, 14), leafMat);
      topCrown.position.set(0.35 * sc, 6.25 * sc, 0);
      tg.add(trunk, crown, topCrown);
      group.add(tg);
    }
    addTree(-8.4, 4.2, 1.15);
    addTree(-11.2, -4.5, 1.35);
    addTree(11.4, -3.5, 1.25);
    addTree(-4.2, -10.5, 1.40);
    addTree(5.2, -12.0, 1.30);

    // Distant Silhouette Neighbor Houses for Depth Realism
    const silMat = new THREE.MeshStandardMaterial({ color: '#091220', roughness: 0.90 });
    for (const [nx, nz, nrot] of [[-17.5, -2.5, 0.15], [18.5, -3.0, -0.12]]) {
      const nh = new THREE.Group();
      nh.position.set(nx, 0, nz);
      nh.rotation.y = nrot;
      const body = new THREE.Mesh(new THREE.BoxGeometry(7.5, 4.6, 6.2), silMat);
      body.position.y = 2.3;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 2.8, 4), silMat);
      roof.rotation.y = Math.PI / 4; roof.position.y = 5.95;
      nh.add(body, roof);
      group.add(nh);
    }

    // -------------------------------------------------------------------------
    // 5. Kabut Tipis Bergulung Pelan (3 Lapis Seamless — BUKAN Batang Cahaya!)
    // -------------------------------------------------------------------------
    const mistTex = makeCanvasTex(512, 256, (ctx, w, h) => {
      const r = seededRng(818);
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < 24; i++) {
        const cx = 110 + r() * (w - 220);
        const cy = 70 + r() * (h - 140);
        const rad = 34 + r() * 68;
        const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
        g.addColorStop(0, 'rgba(92, 138, 198, 0.22)');
        g.addColorStop(0.55, 'rgba(38, 76, 128, 0.08)');
        g.addColorStop(1, 'rgba(10, 24, 48, 0.0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(cx, cy, rad * 1.55, rad * 0.65, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalCompositeOperation = 'destination-in';
      const edgeMask = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.08, w * 0.5, h * 0.45, w * 0.45);
      edgeMask.addColorStop(0, 'rgba(255,255,255,1)');
      edgeMask.addColorStop(0.55, 'rgba(255,255,255,0.55)');
      edgeMask.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = edgeMask;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
    }, [1, 1], true);

    const mistPlanes = [];
    for (const [mx, my, mz, mw, mh, rotY, spd] of [
      [-1, 2.2, 9.8, 38, 6.5, 0.15, 0.25],
      [4, 4.2, -9.5, 58, 11.0, 0.22, 0.20],
      [-6, 5.2, -18.5, 76, 14.0, 0.26, 0.14]
    ]) {
      const mp = new THREE.Mesh(
        new THREE.PlaneGeometry(mw, mh),
        new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, opacity: 0.56, depthWrite: false, fog: false })
      );
      mp.position.set(mx, my, mz);
      mp.rotation.y = rotY;
      group.add(mp);
      mistPlanes.push({ mesh: mp, baseX: mx, spd });
    }

    // -------------------------------------------------------------------------
    // Update Deterministik dari Waktu t
    // -------------------------------------------------------------------------
    function update(t, xrayAlpha = 0) {
      skyUniforms.uTime.value = t;

      // Rolling nocturnal mist drifting slowly across yard & backyard horizon
      mistPlanes.forEach((m) => {
        m.mesh.position.x = m.baseX + Math.sin(t * m.spd) * 2.2 - (t * m.spd * 0.6);
      });

      // Subtle living-room lamp breath & moonlight sway
      livingLight.intensity = 2.55 + Math.sin(t * 2.1) * 0.08 + xrayAlpha * 1.1;

      // Exterior walls & roof fade smoothly into glowing blue X-Ray glass!
      const wallOp = lerp(1.0, 0.14, xrayAlpha);
      facadeFrontMat.opacity = wallOp;
      facadeFrontMat.emissive.set('#2A8CFF');
      facadeFrontMat.emissiveIntensity = xrayAlpha * 0.85;
      facadeFrontMat.depthWrite = xrayAlpha < 0.35;
      facadeSolidMat.color.setRGB(
        lerp(0.62, 0.24, xrayAlpha),
        lerp(0.68, 0.31, xrayAlpha),
        lerp(0.77, 0.44, xrayAlpha)
      );

      trimMat.opacity = lerp(1.0, 0.26, xrayAlpha);
      roofMat.opacity = lerp(1.0, 0.20, xrayAlpha);
      roofMat.emissive.set('#1C64BA');
      roofMat.emissiveIntensity = xrayAlpha * 0.45;
      roofMat.depthWrite = xrayAlpha < 0.35;

      xrayEdgesMat.opacity = xrayAlpha * 0.78;
      sofaGhostMat.opacity = smoothstep(0.25, 0.90, xrayAlpha) * 0.72;
      shiftMarkerMat.opacity = smoothstep(0.25, 0.90, xrayAlpha) * 0.98;

      // Subtle eerie "1 inch to the left" creep preview on the sofa near end of Adengan 1!
      const creep = smoothstep(5.4, 7.6, t) * 0.45;
      sofaGroup.position.x = 2.65 - creep;
    }

    return { group, house, sofaGroup, update };
  }

  window.HOUSE_WORLD = { buildHouseScene };
})();
