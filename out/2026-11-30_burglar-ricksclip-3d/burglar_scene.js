// RicksClip Remake ("The Burglar Who Only Moved Furniture") — FULL 58.37s Zero-Cut Continuous 3D Scene
// Meniru persis sudut kamera, transisi, dan karakter Stickman 3D dari referensi nzbkkEZFM8g,
// dengan kualitas tekstur 3D sinematik, kubah langit shader gradasi, cahaya satu arah + bayangan nyata,
// multi-ruangan terhubung tanpa cut (Living Room, Kitchen, Right Corridor/Front Lawn, Master & Daughter Bedrooms),
// dan koreografi fisika IK penuh 0.00s..58.37s!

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
    c.width = w; c.height = h;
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
  // 1. Tekstur Prosedural Kaya (Clapboard, AC Grille, Wallpaper, Hardwood, Rug, Face Maps)
  // ---------------------------------------------------------------------------
  function createClapboardTex() {
    return makeCanvasTex(512, 512, (ctx, w, h) => {
      const rng = seededRng(201);
      ctx.fillStyle = '#5D7CA4';
      ctx.fillRect(0, 0, w, h);
      const rows = 20;
      const rh = h / rows;
      for (let i = 0; i < rows; i++) {
        const s = 92 + Math.floor(rng() * 14);
        ctx.fillStyle = `rgb(${s - 10}, ${s + 22}, ${s + 58})`;
        ctx.fillRect(0, i * rh, w, rh - 2.5);
        ctx.fillStyle = 'rgba(10, 20, 42, 0.55)';
        ctx.fillRect(0, (i + 1) * rh - 2.8, w, 2.8);
      }
      for (let k = 0; k < 120; k++) {
        ctx.fillStyle = `rgba(12, 24, 48, ${0.03 + rng() * 0.05})`;
        ctx.fillRect(rng() * w, rng() * h, 18 + rng() * 34, 2);
      }
    }, [2.2, 2.0]);
  }

  function createACGrilleTex() {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#B8C2CC';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#202B38';
      ctx.fillRect(16, 18, w - 32, h - 36);
      ctx.fillStyle = '#7C8A98';
      for (let y = 24; y < h - 22; y += 8) ctx.fillRect(18, y, w - 36, 3);
      ctx.fillStyle = '#8F9CA8';
      for (let x = 28; x < w - 24; x += 22) ctx.fillRect(x, 18, 2, h - 36);
    }, [1, 1], true);
  }

  function createACFanTopTex() {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#C4CDD6';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#18202B';
      ctx.beginPath(); ctx.arc(128, 128, 96, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#384656';
      for (let a = 0; a < 4; a++) {
        ctx.save(); ctx.translate(128, 128); ctx.rotate(a * Math.PI * 0.5 + 0.3);
        ctx.beginPath(); ctx.ellipse(42, 0, 42, 16, 0.25, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      ctx.strokeStyle = '#9EAAB6'; ctx.lineWidth = 3;
      for (const r of [24, 46, 68, 90]) {
        ctx.beginPath(); ctx.arc(128, 128, r, 0, Math.PI * 2); ctx.stroke();
      }
      for (let a = 0; a < 8; a++) {
        const ang = a * Math.PI / 4;
        ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(128 + Math.cos(ang) * 94, 128 + Math.sin(ang) * 94); ctx.stroke();
      }
    }, [1, 1], true);
  }

  function createWallpaperTex() {
    return makeCanvasTex(512, 512, (ctx, w, h) => {
      const rng = seededRng(55);
      ctx.fillStyle = '#E8DFCF';
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 24) {
        ctx.fillStyle = 'rgba(182, 164, 138, 0.35)';
        ctx.fillRect(x, 0, 8, h);
      }
      for (let k = 0; k < 450; k++) {
        ctx.fillStyle = `rgba(120, 102, 78, ${0.02 + rng() * 0.04})`;
        ctx.fillRect(rng() * w, rng() * h, 4, 4);
      }
    }, [3, 2]);
  }

  function createHardwoodTex() {
    return makeCanvasTex(512, 512, (ctx, w, h) => {
      const rng = seededRng(77);
      ctx.fillStyle = '#8A5D3B';
      ctx.fillRect(0, 0, w, h);
      const rows = 14;
      const rh = h / rows;
      for (let i = 0; i < rows; i++) {
        const l = 34 + Math.floor(rng() * 10);
        ctx.fillStyle = `hsl(26, 44%, ${l}%)`;
        ctx.fillRect(0, i * rh + 1, w, rh - 2);
        ctx.fillStyle = 'rgba(28, 14, 6, 0.45)';
        ctx.fillRect(0, (i + 1) * rh - 1.5, w, 1.5);
      }
    }, [3, 3]);
  }

  function createRugTex() {
    return makeCanvasTex(512, 512, (ctx, w, h) => {
      const rng = seededRng(91);
      ctx.fillStyle = '#DFD8CC';
      ctx.fillRect(0, 0, w, h);
      for (let k = 0; k < 2800; k++) {
        const v = 200 + Math.floor(rng() * 34);
        ctx.fillStyle = `rgba(${v}, ${v - 8}, ${v - 18}, 0.35)`;
        ctx.fillRect(rng() * w, rng() * h, 4, 3);
      }
      ctx.strokeStyle = '#B8442C';
      ctx.lineWidth = 14;
      ctx.strokeRect(26, 26, w - 52, h - 52);
    }, [1, 1], true);
  }

  function createRulerTex() {
    return makeCanvasTex(256, 64, (ctx, w, h) => {
      ctx.fillStyle = '#F2C146';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#38260E'; ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, w - 4, h - 4);
      ctx.fillStyle = '#2A1B08';
      for (let i = 0; i <= 16; i++) {
        const x = 10 + (i / 16) * (w - 20);
        const th = i % 4 === 0 ? 28 : (i % 2 === 0 ? 18 : 11);
        ctx.fillRect(x, 2, 2.5, th);
      }
    }, [1, 1], true);
  }

  function createBeanieTex() {
    return makeCanvasTex(256, 128, (ctx, w, h) => {
      ctx.fillStyle = '#6D7682';
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 10) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
        ctx.fillRect(x, 0, 4, h);
        ctx.fillStyle = 'rgba(20, 26, 36, 0.20)';
        ctx.fillRect(x + 5, 0, 3, h);
      }
      ctx.fillStyle = 'rgba(18, 24, 34, 0.25)';
      ctx.fillRect(0, h - 22, w, 4);
    }, [2, 1]);
  }

  function createPaintingTex(kind) {
    return makeCanvasTex(160, 160, (ctx, w, h) => {
      if (kind === 'boat') {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#4E8CD2'); g.addColorStop(0.65, '#F5B864'); g.addColorStop(0.66, '#225894'); g.addColorStop(1, '#143866');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#FFF2DA'; ctx.beginPath(); ctx.moveTo(64, 102); ctx.lineTo(64, 42); ctx.lineTo(106, 98); ctx.fill();
        ctx.fillStyle = '#8C3E24'; ctx.fillRect(46, 102, 64, 14);
      } else if (kind === 'cat') {
        ctx.fillStyle = '#F4B8C4'; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#E07A2E'; ctx.beginPath(); ctx.arc(80, 90, 36, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(48, 66); ctx.lineTo(54, 34); ctx.lineTo(74, 58); ctx.fill();
        ctx.beginPath(); ctx.moveTo(112, 66); ctx.lineTo(106, 34); ctx.lineTo(86, 58); ctx.fill();
      } else if (kind === 'family') {
        ctx.fillStyle = '#F5EFE2'; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#1E2430';
        ctx.beginPath(); ctx.arc(60, 74, 22, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(100, 70, 22, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(54, 106, 12, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = '#88C2EA'; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#2A6A98'; ctx.beginPath(); ctx.ellipse(80, 125, 48, 18, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#F8F4EC'; ctx.beginPath(); ctx.arc(80, 62, 22, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2EA28E'; ctx.fillRect(68, 84, 24, 34);
      }
    }, [1, 1], true);
  }

  // Multi-expression face generators for dynamic 0.3s-0.6s facial acting & natural blinking!
  function createBurglarFaceTex(mode = 'sneak') {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#121620';
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 8) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
        ctx.fillRect(x, 0, 3, h);
      }
      ctx.fillStyle = '#EAE8EE';
      ctx.beginPath();
      ctx.roundRect(96, 90, 64, 46, 12);
      ctx.fill();

      ctx.fillStyle = '#121620';
      ctx.lineWidth = 5; ctx.strokeStyle = '#121620';
      const pupilOffX = mode === 'lookL' ? -5 : (mode === 'lookR' ? 5 : 0);

      if (mode === 'blink') {
        ctx.beginPath(); ctx.moveTo(103, 115); ctx.lineTo(123, 115); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(133, 115); ctx.lineTo(153, 115); ctx.stroke();
      } else if (mode === 'push') {
        ctx.beginPath(); ctx.moveTo(103, 100); ctx.lineTo(124, 109); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(153, 100); ctx.lineTo(132, 109); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(104, 120); ctx.lineTo(122, 116); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(152, 120); ctx.lineTo(134, 116); ctx.stroke();
      } else if (mode === 'ooh') {
        ctx.beginPath(); ctx.moveTo(103, 96); ctx.lineTo(122, 92); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(134, 92); ctx.lineTo(153, 96); ctx.stroke();
        ctx.beginPath(); ctx.arc(113, 115, 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(143, 115, 6.5, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.beginPath(); ctx.moveTo(103, 101); ctx.lineTo(123, 99); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(133, 102); ctx.lineTo(153, 95); ctx.stroke();
        ctx.fillRect(103, 111, 20, 4.5);
        ctx.fillRect(133, 111, 20, 4.5);
        ctx.beginPath(); ctx.arc(113 + pupilOffX, 120, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(143 + pupilOffX, 120, 5.5, 0, Math.PI * 2); ctx.fill();
      }

      ctx.fillStyle = '#EAE8EE';
      const mw = mode === 'ooh' ? 14 : (mode === 'push' ? 15 : 11);
      const mh = mode === 'ooh' ? 12 : (mode === 'push' ? 7 : 9);
      ctx.beginPath(); ctx.ellipse(128, 158, mw, mh, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#121620';
      ctx.beginPath(); ctx.ellipse(128, 158, mw * 0.52, mh * 0.52, 0, 0, Math.PI * 2); ctx.fill();
    }, [1, 1], true);
  }

  // Buyer / Realtor face bank (t >= 47.6s reveal!)
  function createBuyerFaceTex(mode = 'smile') {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#F7F5F0';
      ctx.fillRect(0, 0, w, h);
      // Subtle short hair fringe under the 3D gray beanie cap
      ctx.fillStyle = '#2A2F38';
      ctx.fillRect(0, 0, w, 86);
      // Faint cool stubble shading along chin
      ctx.fillStyle = 'rgba(70, 78, 92, 0.14)';
      ctx.beginPath(); ctx.ellipse(128, 166, 30, 18, 0, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = '#141820'; ctx.fillStyle = '#141820';
      ctx.lineWidth = 5; ctx.lineCap = 'round';

      if (mode === 'blink') {
        ctx.beginPath(); ctx.moveTo(102, 122); ctx.lineTo(122, 122); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(134, 122); ctx.lineTo(154, 122); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(116, 156); ctx.quadraticCurveTo(130, 163, 144, 152); ctx.stroke();
      } else if (mode === 'wink') {
        // Confident raised left brow + open eye, cheeky winking right eye!
        ctx.beginPath(); ctx.moveTo(100, 104); ctx.quadraticCurveTo(112, 98, 123, 105); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(134, 108); ctx.quadraticCurveTo(145, 103, 156, 109); ctx.stroke();
        ctx.beginPath(); ctx.arc(112, 122, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(135, 122); ctx.quadraticCurveTo(145, 114, 155, 122); ctx.stroke();
        // Big smug toothy grin
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.moveTo(110, 150); ctx.quadraticCurveTo(128, 174, 150, 148); ctx.closePath(); ctx.fill(); ctx.stroke();
      } else if (mode === 'smug') {
        // Arched mischievous brow + heavy-lidded smug stare + crooked smirk!
        ctx.beginPath(); ctx.moveTo(101, 107); ctx.lineTo(122, 111); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(134, 105); ctx.quadraticCurveTo(146, 95, 157, 104); ctx.stroke();
        ctx.fillRect(102, 115, 20, 4.5);
        ctx.fillRect(134, 115, 20, 4.5);
        ctx.beginPath(); ctx.arc(114, 124, 5.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(146, 124, 5.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(112, 154); ctx.quadraticCurveTo(132, 164, 150, 146); ctx.stroke();
      } else {
        // Warm realtor handshake smile
        ctx.beginPath(); ctx.moveTo(101, 106); ctx.quadraticCurveTo(112, 101, 123, 107); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(133, 107); ctx.quadraticCurveTo(144, 101, 155, 106); ctx.stroke();
        ctx.beginPath(); ctx.arc(112, 122, 5.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(144, 122, 5.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(128, 148, 14, 0.12 * Math.PI, 0.88 * Math.PI); ctx.stroke();
      }
    }, [1, 1], true);
  }

  function createDadFaceTex(mode = 'neutral') {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#F7F5F0';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#5C381E';
      ctx.beginPath();
      ctx.moveTo(50, 96); ctx.quadraticCurveTo(128, 42, 206, 98);
      ctx.lineTo(256, 98); ctx.lineTo(256, 0); ctx.lineTo(0, 0); ctx.lineTo(0, 96); ctx.closePath(); ctx.fill();

      // Subtle under-eye bags for sleepy/tired/panic modes
      if (mode === 'tired' || mode === 'sleepy' || mode === 'panic') {
        ctx.strokeStyle = 'rgba(110, 96, 120, 0.55)'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(112, 134, 10, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
        ctx.beginPath(); ctx.arc(144, 134, 10, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      }

      // Glasses frames
      ctx.strokeStyle = '#141820'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(112, 126, 13, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(144, 126, 13, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(125, 126); ctx.lineTo(131, 126); ctx.stroke();

      ctx.fillStyle = '#141820';
      if (mode === 'blink') {
        ctx.beginPath(); ctx.moveTo(102, 127); ctx.lineTo(122, 127); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(134, 127); ctx.lineTo(154, 127); ctx.stroke();
        ctx.beginPath(); ctx.arc(128, 154, 7, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
      } else if (mode === 'happy') {
        ctx.beginPath(); ctx.arc(112, 130, 6.5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
        ctx.beginPath(); ctx.arc(144, 130, 6.5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
        ctx.beginPath(); ctx.arc(128, 152, 9, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      } else if (mode === 'glance') {
        ctx.beginPath(); ctx.arc(108, 127, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(140, 127, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(128, 154, 6, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
      } else if (mode === 'chill') {
        ctx.fillRect(102, 121, 20, 4); ctx.fillRect(134, 121, 20, 4);
        ctx.beginPath(); ctx.arc(114, 129, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(146, 129, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(128, 152, 7.5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      } else if (mode === 'panic') {
        // Worried upturned brows + wide stressed eyes + wavy stressed mouth + sweat drop!
        ctx.beginPath(); ctx.moveTo(99, 108); ctx.lineTo(120, 101); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(157, 108); ctx.lineTo(136, 101); ctx.stroke();
        ctx.beginPath(); ctx.arc(112, 126, 3.6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(144, 126, 3.6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(114, 158); ctx.quadraticCurveTo(121, 150, 128, 157); ctx.quadraticCurveTo(135, 164, 142, 156); ctx.stroke();
        ctx.fillStyle = '#5CB8F5';
        ctx.beginPath(); ctx.moveTo(168, 106); ctx.quadraticCurveTo(175, 118, 168, 123); ctx.quadraticCurveTo(161, 118, 168, 106); ctx.fill();
      } else if (mode === 'sleepy') {
        // Heavy half-closed droopy lids + tired open yawn
        ctx.fillStyle = '#F7F5F0';
        ctx.fillRect(100, 114, 24, 12); ctx.fillRect(132, 114, 24, 12);
        ctx.fillStyle = '#141820';
        ctx.beginPath(); ctx.moveTo(101, 125); ctx.lineTo(123, 126); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(133, 126); ctx.lineTo(155, 125); ctx.stroke();
        ctx.beginPath(); ctx.arc(112, 130, 3.4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(144, 130, 3.4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(128, 157, 6.5, 4.5, 0, 0, Math.PI * 2); ctx.stroke();
      } else if (mode === 'shocked') {
        // Huge high brows + pinpoint pupils + wide O-gasp + sweat drops!
        ctx.beginPath(); ctx.moveTo(99, 100); ctx.quadraticCurveTo(112, 92, 122, 100); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(134, 100); ctx.quadraticCurveTo(144, 92, 157, 100); ctx.stroke();
        ctx.beginPath(); ctx.arc(112, 126, 3.0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(144, 126, 3.0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(128, 158, 9.5, 12.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#5CB8F5';
        ctx.beginPath(); ctx.moveTo(168, 102); ctx.quadraticCurveTo(175, 114, 168, 119); ctx.quadraticCurveTo(161, 114, 168, 102); ctx.fill();
      } else if (mode === 'tired') {
        // Exhausted heavy lids + flat defeated frown
        ctx.beginPath(); ctx.moveTo(100, 111); ctx.lineTo(122, 108); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(156, 111); ctx.lineTo(134, 108); ctx.stroke();
        ctx.fillRect(101, 121, 22, 5); ctx.fillRect(133, 121, 22, 5);
        ctx.beginPath(); ctx.arc(112, 129, 3.8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(144, 129, 3.8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(116, 159); ctx.quadraticCurveTo(128, 153, 140, 159); ctx.stroke();
      } else {
        ctx.fillRect(102, 121, 20, 4); ctx.fillRect(134, 121, 20, 4);
        ctx.beginPath(); ctx.arc(112, 129, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(144, 129, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(128, 156, 6, 3.5, 0, 0, Math.PI * 2); ctx.fill();
      }
    }, [1, 1], true);
  }

  function createOfficerFaceTex(mode = 'serious') {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#F6F1E9';
      ctx.fillRect(0, 0, w, h);
      // Short dark trim under police cap
      ctx.fillStyle = '#1E2430';
      ctx.fillRect(0, 0, w, 84);

      ctx.strokeStyle = '#141820'; ctx.fillStyle = '#141820';
      ctx.lineWidth = 5; ctx.lineCap = 'round';

      if (mode === 'blink') {
        ctx.beginPath(); ctx.moveTo(100, 122); ctx.lineTo(122, 122); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(134, 122); ctx.lineTo(156, 122); ctx.stroke();
      } else if (mode === 'squint') {
        ctx.beginPath(); ctx.moveTo(100, 108); ctx.lineTo(122, 112); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(134, 105); ctx.quadraticCurveTo(145, 97, 156, 104); ctx.stroke();
        ctx.fillRect(101, 117, 21, 5);
        ctx.beginPath(); ctx.arc(112, 124, 4.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(145, 122, 5.2, 0, Math.PI * 2); ctx.fill();
      } else if (mode === 'chuckle') {
        ctx.beginPath(); ctx.moveTo(100, 106); ctx.quadraticCurveTo(111, 100, 122, 107); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(134, 107); ctx.quadraticCurveTo(145, 100, 156, 106); ctx.stroke();
        ctx.beginPath(); ctx.arc(112, 124, 7, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
        ctx.beginPath(); ctx.arc(144, 124, 7, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      } else if (mode === 'laugh') {
        ctx.beginPath(); ctx.moveTo(100, 102); ctx.quadraticCurveTo(112, 95, 122, 103); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(134, 103); ctx.quadraticCurveTo(144, 95, 156, 102); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(102, 123); ctx.lineTo(118, 117); ctx.lineTo(104, 112); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(154, 123); ctx.lineTo(138, 117); ctx.lineTo(152, 112); ctx.stroke();
      } else {
        // serious inspection
        ctx.beginPath(); ctx.moveTo(100, 109); ctx.lineTo(123, 113); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(156, 109); ctx.lineTo(133, 113); ctx.stroke();
        ctx.beginPath(); ctx.arc(112, 123, 5.0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(144, 123, 5.0, 0, Math.PI * 2); ctx.fill();
      }

      // Neat cop mustache
      ctx.fillStyle = '#2B221C';
      ctx.beginPath();
      ctx.moveTo(106, 148); ctx.quadraticCurveTo(128, 136, 150, 148);
      ctx.quadraticCurveTo(128, 145, 106, 148); ctx.fill();

      // Mouth under mustache
      ctx.strokeStyle = '#141820'; ctx.fillStyle = '#141820';
      if (mode === 'laugh') {
        ctx.beginPath(); ctx.ellipse(128, 161, 14, 11, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#D45A5A';
        ctx.beginPath(); ctx.ellipse(128, 166, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
      } else if (mode === 'chuckle') {
        ctx.beginPath(); ctx.arc(128, 154, 11, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      } else if (mode === 'squint') {
        ctx.beginPath(); ctx.moveTo(116, 158); ctx.quadraticCurveTo(128, 154, 142, 156); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(118, 158); ctx.lineTo(138, 158); ctx.stroke();
      }
    }, [1, 1], true);
  }

  function createMomFaceTex(mode = 'worried') {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#F7F5F0';
      ctx.fillRect(0, 0, w, h);
      // Soft brown parted fringe
      ctx.fillStyle = '#5A341E';
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(256, 0); ctx.lineTo(256, 106);
      ctx.quadraticCurveTo(190, 82, 128, 86);
      ctx.quadraticCurveTo(66, 82, 0, 106); ctx.closePath(); ctx.fill();

      ctx.strokeStyle = '#141820'; ctx.fillStyle = '#141820';
      ctx.lineWidth = 4.6; ctx.lineCap = 'round';

      if (mode === 'blink') {
        ctx.beginPath(); ctx.moveTo(102, 126); ctx.lineTo(122, 126); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(134, 126); ctx.lineTo(154, 126); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(119, 158); ctx.quadraticCurveTo(128, 154, 137, 158); ctx.stroke();
      } else if (mode === 'startled') {
        ctx.beginPath(); ctx.moveTo(100, 105); ctx.quadraticCurveTo(112, 97, 122, 105); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(134, 105); ctx.quadraticCurveTo(144, 97, 156, 105); ctx.stroke();
        ctx.beginPath(); ctx.arc(112, 125, 6.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(144, 125, 6.2, 0, Math.PI * 2); ctx.fill();
        // Eyelash flicks
        ctx.beginPath(); ctx.moveTo(104, 121); ctx.lineTo(97, 116); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(152, 121); ctx.lineTo(159, 116); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(128, 158, 8.5, 11.5, 0, 0, Math.PI * 2); ctx.fill();
      } else {
        // worried
        ctx.beginPath(); ctx.moveTo(100, 111); ctx.lineTo(121, 104); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(156, 111); ctx.lineTo(135, 104); ctx.stroke();
        ctx.beginPath(); ctx.arc(112, 126, 5.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(144, 126, 5.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(104, 122); ctx.lineTo(98, 118); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(152, 122); ctx.lineTo(158, 118); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(116, 160); ctx.quadraticCurveTo(128, 151, 140, 160); ctx.stroke();
      }
    }, [1, 1], true);
  }

  function createDaughterFaceTex(mode = 'wide') {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#F9F5F0';
      ctx.fillRect(0, 0, w, h);
      // Cute bangs
      ctx.fillStyle = '#5A341E';
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(256, 0); ctx.lineTo(256, 102);
      ctx.quadraticCurveTo(128, 84, 0, 102); ctx.closePath(); ctx.fill();

      // Rosy cheeks
      ctx.fillStyle = 'rgba(242, 134, 154, 0.34)';
      ctx.beginPath(); ctx.ellipse(98, 144, 10, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(158, 144, 10, 6, 0, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = '#141820'; ctx.fillStyle = '#141820';
      ctx.lineWidth = 4.5; ctx.lineCap = 'round';

      if (mode === 'blink') {
        ctx.beginPath(); ctx.moveTo(100, 128); ctx.lineTo(122, 128); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(134, 128); ctx.lineTo(156, 128); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(128, 156, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
      } else if (mode === 'scared') {
        ctx.beginPath(); ctx.moveTo(98, 110); ctx.lineTo(120, 103); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(158, 110); ctx.lineTo(136, 103); ctx.stroke();
        // Big wide white eyes with small alert pupils
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(111, 128, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(145, 128, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#141820';
        ctx.beginPath(); ctx.arc(110, 129, 4.4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(144, 129, 4.4, 0, Math.PI * 2); ctx.fill();
        // Trembling O mouth
        ctx.beginPath(); ctx.ellipse(128, 157, 6.5, 8.0, 0, 0, Math.PI * 2); ctx.fill();
      } else {
        // wide 3:00 AM curious/alert peek
        ctx.beginPath(); ctx.moveTo(100, 108); ctx.quadraticCurveTo(111, 102, 122, 108); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(134, 108); ctx.quadraticCurveTo(145, 102, 156, 108); ctx.stroke();
        ctx.beginPath(); ctx.arc(111, 128, 7.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(145, 128, 7.5, 0, Math.PI * 2); ctx.fill();
        // Eye highlights
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(108, 125, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(142, 125, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#141820';
        ctx.beginPath(); ctx.ellipse(128, 156, 5.5, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      }
    }, [1, 1], true);
  }

  function createCatFaceTex(mode = 'normal') {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#D86C1E';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#9E420E';
      ctx.fillRect(118, 42, 6, 28); ctx.fillRect(130, 38, 6, 32); ctx.fillRect(106, 48, 6, 22);
      ctx.fillStyle = '#F7F3EC';
      ctx.beginPath(); ctx.ellipse(128, 160, 42, 30, 0, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = '#16120E'; ctx.lineWidth = 4.5;
      if (mode === 'blink') {
        ctx.beginPath(); ctx.moveTo(97, 128); ctx.lineTo(123, 128); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(133, 128); ctx.lineTo(159, 128); ctx.stroke();
      } else {
        ctx.fillStyle = '#E6EB6C';
        ctx.beginPath(); ctx.ellipse(110, 126, 13, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(146, 126, 13, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        const pxOff = mode === 'side' ? 4 : (mode === 'sus' ? 3 : 0);
        ctx.fillStyle = '#141210';
        ctx.beginPath(); ctx.ellipse(110 + pxOff, 128, 4.5, 9.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(146 + pxOff, 128, 4.5, 9.5, 0, 0, Math.PI * 2); ctx.fill();
        if (mode === 'sus') {
          ctx.fillStyle = '#D86C1E';
          ctx.fillRect(94, 102, 32, 20); ctx.fillRect(130, 102, 32, 20);
          ctx.beginPath(); ctx.moveTo(96, 122); ctx.lineTo(124, 122); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(132, 122); ctx.lineTo(160, 122); ctx.stroke();
        }
      }
      ctx.fillStyle = '#201814';
      ctx.beginPath(); ctx.moveTo(123, 148); ctx.lineTo(133, 148); ctx.lineTo(128, 154); ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(121, 158, 7, 0, Math.PI * 0.85); ctx.stroke();
      ctx.beginPath(); ctx.arc(135, 158, 7, Math.PI * 0.15, Math.PI); ctx.stroke();
    }, [1, 1], true);
  }

  // ---------------------------------------------------------------------------
  // 2. Volumetric 3D Stickman Builder WITH Articulated Neck, Elbows & Knees!
  // ---------------------------------------------------------------------------
  function buildStickman3D(opts) {
    const root = new THREE.Group();
    const headMat = new THREE.MeshStandardMaterial({ map: opts.faceTex, roughness: 0.48, metalness: 0.06 });
    const torsoMat = new THREE.MeshStandardMaterial({ color: opts.torsoColor || '#181E2B', roughness: 0.56, metalness: 0.08 });
    const limbMat = new THREE.MeshStandardMaterial({ color: '#141822', roughness: 0.60 });

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    // Articulated Neck Pivot + RicksClips Spherical Head
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.21, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 18), headMat);
    head.rotation.y = -Math.PI / 2;
    head.position.y = 0.34;
    head.castShadow = true; head.receiveShadow = true;
    headGroup.add(head);
    bodyPivot.add(headGroup);

    // Smooth capsule torso
    const torso = new THREE.Group();
    torso.position.y = 0.92;
    const tCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.25, 0.52, 16), torsoMat);
    const tTop = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), torsoMat); tTop.position.y = 0.26;
    const tBot = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 10), torsoMat); tBot.position.y = -0.26;
    tCyl.castShadow = tTop.castShadow = tBot.castShadow = true;
    torso.add(tCyl, tTop, tBot);
    bodyPivot.add(torso);

    let backRuler = null;
    let burglarBeltGroup = null;
    let buyerBeanie = null;
    let buyerVestGroup = null;

    if (opts.isBurglar) {
      burglarBeltGroup = new THREE.Group();
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.258, 0.258, 0.08, 16), new THREE.MeshStandardMaterial({ color: '#0B0E14', roughness: 0.5 }));
      belt.position.y = -0.14;
      const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.09, 0.06), new THREE.MeshStandardMaterial({ color: '#E8B84B', roughness: 0.3, metalness: 0.8 }));
      buckle.position.set(0, -0.14, 0.24);
      backRuler = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.36, 0.02),
        new THREE.MeshStandardMaterial({ map: opts.rulerTex, roughness: 0.45 })
      );
      backRuler.position.set(0.05, -0.05, -0.26);
      backRuler.rotation.z = -0.12;
      burglarBeltGroup.add(belt, buckle, backRuler);
      torso.add(burglarBeltGroup);

      // Buyer / Realtor 3D Accessories (hidden during 0..47.5s, enabled cleanly at t >= 47.6s!)
      buyerBeanie = new THREE.Group();
      const beanieMat = new THREE.MeshStandardMaterial({ map: opts.beanieTex, roughness: 0.78 });
      const beanieDome = new THREE.Mesh(new THREE.SphereGeometry(0.438, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), beanieMat);
      beanieDome.position.y = 0.42; beanieDome.castShadow = true;
      const beanieCuff = new THREE.Mesh(new THREE.TorusGeometry(0.415, 0.058, 10, 24), beanieMat);
      beanieCuff.rotation.x = Math.PI / 2; beanieCuff.position.y = 0.50;
      const beanieTip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), beanieMat);
      beanieTip.scale.set(1.1, 0.7, 1.1); beanieTip.position.set(0, 0.86, -0.06);
      buyerBeanie.add(beanieDome, beanieCuff, beanieTip);
      buyerBeanie.visible = false;
      headGroup.add(buyerBeanie);

      buyerVestGroup = new THREE.Group();
      const vestMat = new THREE.MeshStandardMaterial({ color: '#B8915E', roughness: 0.64, metalness: 0.05 });
      const vestShell = new THREE.Mesh(new THREE.CylinderGeometry(0.256, 0.264, 0.46, 16, 1, false, -Math.PI * 0.88, Math.PI * 1.76), vestMat);
      vestShell.position.y = -0.01; vestShell.rotation.y = Math.PI; vestShell.castShadow = true;
      const collarL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.05), vestMat);
      collarL.position.set(-0.09, 0.20, 0.22); collarL.rotation.z = 0.28;
      const collarR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.05), vestMat);
      collarR.position.set(0.09, 0.20, 0.22); collarR.rotation.z = -0.28;
      const vBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.268, 0.268, 0.07, 16), new THREE.MeshStandardMaterial({ color: '#3B2818', roughness: 0.48 }));
      vBelt.position.y = -0.17;
      const vBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.055), new THREE.MeshStandardMaterial({ color: '#F0C24B', roughness: 0.26, metalness: 0.85 }));
      vBuckle.position.set(0, -0.17, 0.252);
      buyerVestGroup.add(vestShell, collarL, collarR, vBelt, vBuckle);
      buyerVestGroup.visible = false;
      torso.add(buyerVestGroup);
    }

    if (opts.isDad) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), new THREE.MeshStandardMaterial({ color: '#F5F2EA' }));
      btn.position.set(0, 0.20, 0.24);
      torso.add(btn);
    }

    if (opts.isOfficer) {
      // Police Cap w/ glossy black visor & gold shield emblem
      const capMat = new THREE.MeshStandardMaterial({ color: '#172A4D', roughness: 0.54 });
      const goldMat = new THREE.MeshStandardMaterial({ color: '#F2C54C', roughness: 0.25, metalness: 0.88 });
      const visorMat = new THREE.MeshStandardMaterial({ color: '#10141C', roughness: 0.22, metalness: 0.2 });

      const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.40, 0.20, 20), capMat);
      capCrown.position.set(0, 0.72, -0.02); capCrown.rotation.x = -0.08; capCrown.castShadow = true;
      const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.07, 20), visorMat);
      capBand.position.set(0, 0.61, 0.0);
      const capVisor = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.035, 16, 1, false, -Math.PI * 0.45, Math.PI * 0.9), visorMat);
      capVisor.position.set(0, 0.58, 0.16); capVisor.rotation.x = 0.12;
      const capBadge = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.05, 0.025, 6), goldMat);
      capBadge.rotation.x = Math.PI / 2; capBadge.position.set(0, 0.69, 0.415);
      headGroup.add(capCrown, capBand, capVisor, capBadge);

      // Uniform Belt, Gold Chest Badge & Tie
      const pBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.258, 0.258, 0.085, 16), visorMat);
      pBelt.position.y = -0.14;
      const pBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.085, 0.05), goldMat);
      pBuckle.position.set(0, -0.14, 0.245);
      const chestBadge = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.042, 0.025, 6), goldMat);
      chestBadge.rotation.x = Math.PI / 2; chestBadge.position.set(0.11, 0.12, 0.235);
      const pTie = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.26, 0.03), new THREE.MeshStandardMaterial({ color: '#0E1728', roughness: 0.6 }));
      pTie.position.set(0, 0.09, 0.238);
      torso.add(pBelt, pBuckle, chestBadge, pTie);
    }

    if (opts.isMom) {
      const hairMat = new THREE.MeshStandardMaterial({ color: '#5A341E', roughness: 0.72 });
      const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.452, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
      hairCap.position.set(0, 0.36, -0.02); hairCap.castShadow = true;
      const bobL = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), hairMat);
      bobL.scale.set(0.85, 1.35, 1.0); bobL.position.set(-0.37, 0.24, -0.06);
      const bobR = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), hairMat);
      bobR.scale.set(0.85, 1.35, 1.0); bobR.position.set(0.37, 0.24, -0.06);
      const bobBack = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 12), hairMat);
      bobBack.scale.set(1.15, 1.05, 0.68); bobBack.position.set(0, 0.24, -0.26);
      headGroup.add(hairCap, bobL, bobR, bobBack);

      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.026, 8, 16), new THREE.MeshStandardMaterial({ color: '#FAF2E8', roughness: 0.4 }));
      collar.rotation.x = Math.PI / 2; collar.position.set(0, 0.24, 0.02);
      torso.add(collar);
    }

    if (opts.isDaughter) {
      const hairMat = new THREE.MeshStandardMaterial({ color: '#5A341E', roughness: 0.72 });
      const tieMat = new THREE.MeshStandardMaterial({ color: '#F574A2', roughness: 0.5 });
      const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.452, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
      hairCap.position.set(0, 0.36, -0.02); hairCap.castShadow = true;
      const bunL = new THREE.Mesh(new THREE.SphereGeometry(0.155, 12, 10), hairMat);
      bunL.position.set(-0.40, 0.58, -0.04); bunL.castShadow = true;
      const bunR = new THREE.Mesh(new THREE.SphereGeometry(0.155, 12, 10), hairMat);
      bunR.position.set(0.40, 0.58, -0.04); bunR.castShadow = true;
      const tieL = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 8, 12), tieMat);
      tieL.position.set(-0.34, 0.54, -0.03); tieL.rotation.y = Math.PI / 2;
      const tieR = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 8, 12), tieMat);
      tieR.position.set(0.34, 0.54, -0.03); tieR.rotation.y = Math.PI / 2;
      headGroup.add(hairCap, bunL, bunR, tieL, tieR);

      const pjCollar = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.028, 8, 14), new THREE.MeshStandardMaterial({ color: '#FFF4F7', roughness: 0.55 }));
      pjCollar.rotation.x = Math.PI / 2; pjCollar.position.set(0, 0.24, 0.02);
      torso.add(pjCollar);
    }

    // 2-Segment Articulated Arms (len1=0.28, len2=0.28)
    function make2SegArm(sideX) {
      const upper = new THREE.Group();
      upper.position.set(sideX * 0.29, 1.10, 0);
      const shoulderBall = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), limbMat);
      upper.add(shoulderBall);
      const uMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.030, 0.28, 8), limbMat);
      uMesh.position.y = -0.14; uMesh.castShadow = true;
      const elbowBall = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 6), limbMat);
      elbowBall.position.y = -0.28;
      const fore = new THREE.Group();
      fore.position.y = -0.28;
      const fMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.028, 0.28, 8), limbMat);
      fMesh.position.y = -0.14; fMesh.castShadow = true;
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.054, 10, 8), limbMat);
      hand.position.y = -0.28;
      fore.add(fMesh, hand);
      upper.add(uMesh, elbowBall, fore);
      bodyPivot.add(upper);
      return { upper, fore, hand };
    }

    // 2-Segment Articulated Legs (len1=0.34, len2=0.34 -> ergonomic couch sitting & standing!)
    function make2SegLeg(sideX) {
      const thigh = new THREE.Group();
      thigh.position.set(sideX * 0.11, 0.68, 0);
      const tMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.036, 0.34, 8), limbMat);
      tMesh.position.y = -0.17; tMesh.castShadow = true;
      const kneeBall = new THREE.Mesh(new THREE.SphereGeometry(0.040, 8, 6), limbMat);
      kneeBall.position.y = -0.34;
      const shin = new THREE.Group();
      shin.position.y = -0.34;
      const sMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.034, 0.34, 8), limbMat);
      sMesh.position.y = -0.17; sMesh.castShadow = true;
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.042, 0.19), limbMat);
      foot.position.set(0, -0.34, 0.06); foot.castShadow = true;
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
      root, bodyPivot, headGroup, head, headMat, torso, torsoMat,
      armL: armLObj.upper, forearmL: armLObj.fore, handL: armLObj.hand,
      armR: armRObj.upper, forearmR: armRObj.fore, handR: armRObj.hand,
      legL: legLObj.thigh, shinL: legLObj.shin, footL: legLObj.foot,
      legR: legRObj.thigh, shinR: legRObj.shin, footR: legRObj.foot,
      backRuler, burglarBeltGroup, buyerBeanie, buyerVestGroup
    };
  }

  // ---------------------------------------------------------------------------
  // Helper: Safely animate Light / Mesh / Group glow or emissive intensity
  // ---------------------------------------------------------------------------
  function setEmissiveOrLight(obj, intensity, opacityOpt) {
    if (!obj) return;
    if (obj.isLight) {
      obj.intensity = intensity;
      if (obj.material && 'emissiveIntensity' in obj.material) {
        obj.material.emissiveIntensity = intensity;
      }
      return;
    }
    if ('intensity' in obj && typeof obj.intensity === 'number') {
      obj.intensity = intensity;
    }
    if (typeof obj.traverse === 'function') {
      obj.traverse((child) => {
        if (child.isLight) {
          child.intensity = intensity;
        } else if (child.isMesh && child.material) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          for (const m of mats) {
            if ('emissiveIntensity' in m) m.emissiveIntensity = intensity;
            if (opacityOpt !== undefined && m.transparent) m.opacity = opacityOpt;
          }
        }
      });
    }
  }

  // Helper: Place an Object3D at a target world position & quaternion cleanly regardless of its parent
  const _tmpInvParentMat = new THREE.Matrix4();
  const _tmpParentWorldQ = new THREE.Quaternion();
  const _tmpLocalPos = new THREE.Vector3();
  function setObjectWorldPose(obj, worldPos, worldQuat) {
    if (!obj) return;
    if (obj.parent) {
      obj.parent.updateMatrixWorld(true);
      _tmpInvParentMat.copy(obj.parent.matrixWorld).invert();
      _tmpLocalPos.copy(worldPos).applyMatrix4(_tmpInvParentMat);
      obj.position.copy(_tmpLocalPos);
      if (worldQuat) {
        obj.parent.getWorldQuaternion(_tmpParentWorldQ).invert();
        obj.quaternion.copy(_tmpParentWorldQ).multiply(worldQuat);
      }
    } else {
      obj.position.copy(worldPos);
      if (worldQuat) obj.quaternion.copy(worldQuat);
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Build Unified Exterior + Living Room + Extra Rooms Scene (Zero-Cut World!)
  // ---------------------------------------------------------------------------
  function buildBurglarWorld(scene) {
    const group = new THREE.Group();
    scene.add(group);

    // Dynamic Sky Dome Shader: Midnight Blue-to-Black with Round Stars (Night) -> Crisp Gradient Morning Sky (Day)!
    const moonDir = new THREE.Vector3(-0.35, 0.55, -0.75).normalize();
    const skyUniforms = {
      uTime: { value: 0 },
      uDay: { value: 0 },
      uMoonDir: { value: moonDir }
    };
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(180, 32, 22),
      new THREE.ShaderMaterial({
        uniforms: skyUniforms,
        side: THREE.BackSide,
        fog: false,
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform float uDay;
          uniform vec3 uMoonDir;
          varying vec3 vDir;
          float hash21(vec2 p) {
            p = fract(p * vec2(234.34, 435.345)); p += dot(p, p + 34.23); return fract(p.x * p.y);
          }
          vec2 hash22(vec2 p) {
            float n = sin(dot(p, vec2(127.1, 311.7))) * 43758.5453; return fract(vec2(n, n * 1.37));
          }
          void main() {
            float h = clamp(vDir.y, 0.0, 1.0);
            vec3 nightCol = mix(vec3(0.038, 0.105, 0.225), vec3(0.005, 0.012, 0.034), pow(h, 0.55));
            float mDot = max(dot(normalize(vDir), uMoonDir), 0.0);
            nightCol += vec3(0.28, 0.48, 0.85) * pow(mDot, 16.0) * 0.42;
            nightCol += vec3(1.10, 1.22, 1.40) * smoothstep(0.9985, 0.9994, mDot);

            vec2 sp = vec2(atan(vDir.z, vDir.x) * 34.0, vDir.y * 54.0);
            vec2 cell = floor(sp); vec2 f = fract(sp) - 0.5;
            vec2 rnd = hash22(cell) - 0.5; float st = hash21(cell);
            float starDot = smoothstep(0.085, 0.01, length(f - rnd * 0.56)) * step(0.86, st);
            nightCol += vec3(0.78, 0.90, 1.06) * starDot * smoothstep(0.06, 0.30, h);

            vec3 dayCol = mix(vec3(0.95, 0.88, 0.78), vec3(0.32, 0.58, 0.92), pow(h, 0.52));
            vec3 col = mix(nightCol, dayCol, uDay);
            gl_FragColor = vec4(col, 1.0);
          }
        `
      })
    );
    group.add(skyDome);

    // Dynamic Lights (0..8.5s identical to original approved setup!)
    const mainDirLight = new THREE.DirectionalLight('#88B8FF', 2.4);
    mainDirLight.position.set(10, 14, 14);
    mainDirLight.castShadow = true;
    mainDirLight.shadow.mapSize.set(2048, 2048);
    mainDirLight.shadow.camera.near = 2;
    mainDirLight.shadow.camera.far = 55;
    mainDirLight.shadow.camera.left = -12;
    mainDirLight.shadow.camera.right = 12;
    mainDirLight.shadow.camera.top = 12;
    mainDirLight.shadow.camera.bottom = -12;
    mainDirLight.shadow.bias = -0.0005;

    const hemi = new THREE.HemisphereLight('#204882', '#060D1A', 0.45);

    const nightSpot = new THREE.PointLight('#FFB64E', 2.8, 7.5, 1.45);
    nightSpot.position.set(-1.3, 1.6, -2.5);

    const yardSpot = new THREE.PointLight('#78B8FF', 1.6, 9.0, 1.5);
    yardSpot.position.set(0.6, 2.8, 3.2);

    const morningRoomLight = new THREE.PointLight('#FFF0D4', 0.0, 16, 1.2);
    morningRoomLight.position.set(-0.2, 3.4, -2.4);

    // Extra Room Practical Lights (strictly 0.0 intensity for 0.00s..8.50s so Shot 1-3 stay 100% intact!)
    const kitchenLight = new THREE.PointLight('#FFF2D6', 0.0, 14, 1.25);
    kitchenLight.position.set(-7.2, 3.4, -3.2);
    const masterLight = new THREE.PointLight('#FFEED8', 0.0, 14, 1.25);
    masterLight.position.set(-2.4, 3.3, -8.3);
    const nurseryMoonLight = new THREE.PointLight('#3B72C4', 0.0, 10, 1.5);
    nurseryMoonLight.position.set(1.8, 2.9, -8.2);
    const campNightLight = new THREE.PointLight('#4E7BC4', 0.0, 11, 1.45);
    campNightLight.position.set(0.2, 2.9, -2.8);
    const porchLampLight = new THREE.PointLight('#FFC068', 0.0, 11, 1.4);
    porchLampLight.position.set(7.4, 2.8, 1.4);

    group.add(
      mainDirLight, mainDirLight.target, hemi, nightSpot, yardSpot, morningRoomLight,
      kitchenLight, masterLight, nurseryMoonLight, campNightLight, porchLampLight
    );

    // -------------------------------------------------------------------------
    // A) EXTERIOR SIDE YARD (z > 0): Grass, Stepping Stones, Bush, Pumpkin, AC Unit, Blue Clapboard Wall
    // -------------------------------------------------------------------------
    const yardGeo = new THREE.CircleGeometry(48, 48);
    yardGeo.rotateX(-Math.PI / 2);
    const yardMat = new THREE.MeshStandardMaterial({ color: '#1B4B2E', roughness: 0.92 });
    const yard = new THREE.Mesh(yardGeo, yardMat);
    yard.receiveShadow = true;
    group.add(yard);

    const stoneMat = new THREE.MeshStandardMaterial({ color: '#6E7C8E', roughness: 0.85 });
    for (const [sx, sz, rx, rz] of [[-0.55, 2.35, 0.36, 0.24], [0.22, 2.45, 0.38, 0.26], [1.05, 2.38, 0.35, 0.24], [1.85, 2.28, 0.34, 0.22]]) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(rx, rx * 1.05, 0.06, 14), stoneMat);
      st.scale.set(1, 1, rz / rx);
      st.position.set(sx, 0.03, sz);
      st.receiveShadow = true;
      group.add(st);
    }

    const bushGroup = new THREE.Group();
    bushGroup.position.set(1.15, 0.55, 0.72);
    const bushMat = new THREE.MeshStandardMaterial({ color: '#184A38', roughness: 0.88 });
    for (const [bx, by, bz, br] of [[0, 0, 0, 0.65], [-0.42, -0.1, 0.08, 0.48], [0.46, -0.08, 0.05, 0.52], [0.1, 0.28, -0.05, 0.44]]) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(br, 14, 12), bushMat);
      b.position.set(bx, by, bz);
      bushGroup.add(b);
    }
    const flwMat = new THREE.MeshStandardMaterial({ color: '#648CE2', roughness: 0.6 });
    for (const [fx, fy, fz] of [[-0.1, 0.22, 0.56], [0.22, 0.14, 0.58], [0.05, 0.32, 0.52]]) {
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), flwMat);
      fl.position.set(fx, fy, fz);
      bushGroup.add(fl);
    }
    group.add(bushGroup);

    function makePumpkin(scale = 0.22) {
      const pg = new THREE.Group();
      const pMat = new THREE.MeshStandardMaterial({ color: '#E07822', roughness: 0.55 });
      for (let i = 0; i < 5; i++) {
        const lobe = new THREE.Mesh(new THREE.SphereGeometry(scale, 10, 8), pMat);
        lobe.scale.set(0.65, 0.82, 1.0);
        lobe.rotation.y = (i / 5) * Math.PI;
        lobe.castShadow = true;
        pg.add(lobe);
      }
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.035, 0.12, 6), new THREE.MeshStandardMaterial({ color: '#3E5A28' }));
      stem.position.y = scale * 0.85;
      pg.add(stem);
      return pg;
    }
    const yardPumpkin = makePumpkin(0.20);
    yardPumpkin.position.set(0.92, 0.18, 1.32);
    group.add(yardPumpkin);

    const acGroup = new THREE.Group();
    acGroup.position.set(-0.92, 0.0, 0.85);
    const acPad = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.10, 1.15), new THREE.MeshStandardMaterial({ color: '#7D8896', roughness: 0.85 }));
    acPad.position.y = 0.05; acPad.receiveShadow = true;
    const acGrilleMat = new THREE.MeshStandardMaterial({ map: createACGrilleTex(), roughness: 0.48, metalness: 0.38 });
    const acTopMat = new THREE.MeshStandardMaterial({ map: createACFanTopTex(), roughness: 0.45, metalness: 0.42 });
    const acBox = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.94, 0.96), [acGrilleMat, acGrilleMat, acTopMat, acGrilleMat, acGrilleMat, acGrilleMat]);
    acBox.position.y = 0.56; acBox.castShadow = true; acBox.receiveShadow = true;
    acGroup.add(acPad, acBox);
    group.add(acGroup);

    const elecBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.10), new THREE.MeshStandardMaterial({ color: '#C2CCD6', roughness: 0.5 }));
    elecBox.position.set(-0.32, 1.32, 0.16);
    const elecLabel = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 0.02), new THREE.MeshBasicMaterial({ color: '#F2C046' }));
    elecLabel.position.set(-0.32, 1.32, 0.22);
    group.add(elecBox, elecLabel);

    // -------------------------------------------------------------------------
    // B) EXTERIOR CLAPBOARD WALL WITH REAL OPEN WINDOW PORTAL (z = 0)
    // -------------------------------------------------------------------------
    const clapMat = new THREE.MeshStandardMaterial({ map: createClapboardTex(), roughness: 0.72, metalness: 0.05 });
    const trimMat = new THREE.MeshStandardMaterial({ color: '#E8E4DA', roughness: 0.48 });

    function addWallBlock(x, y, w, h) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.22), clapMat);
      m.position.set(x, y, 0.0);
      m.castShadow = true; m.receiveShadow = true;
      group.add(m);
    }
    addWallBlock(-3.5, 2.6, 3.5, 5.2);   // Far left wall
    addWallBlock(1.45, 2.6, 3.2, 5.2);   // Right wall
    addWallBlock(-0.95, 0.80, 1.65, 1.60);// Below window
    addWallBlock(-0.95, 4.18, 1.65, 2.05);// Above window

    const winSill = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.10, 0.34), trimMat);
    winSill.position.set(-0.95, 1.60, 0.06);
    const winTop = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.12, 0.28), trimMat);
    winTop.position.set(-0.95, 3.18, 0.04);
    const winL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.60, 0.26), trimMat);
    winL.position.set(-1.80, 2.38, 0.04);
    const winR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.60, 0.26), trimMat);
    winR.position.set(-0.10, 2.38, 0.04);
    const winSash = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 0.08), trimMat);
    winSash.position.set(-0.95, 2.35, 0.0);
    group.add(winSill, winTop, winL, winR, winSash);

    const neighHouse = new THREE.Group();
    neighHouse.position.set(5.2, 0, -14.0);
    const nhBody = new THREE.Mesh(new THREE.BoxGeometry(5.5, 3.8, 4.5), new THREE.MeshStandardMaterial({ color: '#E8C894', roughness: 0.8 }));
    nhBody.position.y = 1.9;
    const nhRoof = new THREE.Mesh(new THREE.ConeGeometry(4.4, 2.2, 4), new THREE.MeshStandardMaterial({ color: '#C86E42', roughness: 0.78 }));
    nhRoof.rotation.y = Math.PI / 4; nhRoof.position.y = 4.9;
    neighHouse.add(nhBody, nhRoof);
    group.add(neighHouse);

    // -------------------------------------------------------------------------
    // C) CONNECTED LIVING ROOM INTERIOR WITH OPEN ZERO-CUT ARCHWAYS/PORTALS!
    // -------------------------------------------------------------------------
    const interior = new THREE.Group();
    group.add(interior);

    const floorMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(9.0, 6.2),
      new THREE.MeshStandardMaterial({ map: createHardwoodTex(), roughness: 0.56 })
    );
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(-0.5, 0.04, -3.0);
    floorMesh.receiveShadow = true;
    interior.add(floorMesh);

    const rug = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 0.03, 3.6),
      new THREE.MeshStandardMaterial({ map: createRugTex(), roughness: 0.90 })
    );
    rug.position.set(-0.45, 0.06, -2.95);
    rug.receiveShadow = true;
    interior.add(rug);

    // Striped Wallpaper Interior Walls WITH OPEN ARCHWAYS FOR ZERO-CUT CAMERA!
    const wallIntMat = new THREE.MeshStandardMaterial({ map: createWallpaperTex(), roughness: 0.76 });

    // 1. Segmented Left Wall (x = -4.6) around Open Kitchen Archway: z in [-3.6 .. -1.8], y in [0 .. 2.5]
    const lwBack = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.4, 2.5), wallIntMat);
    lwBack.position.set(-4.6, 2.2, -4.85); lwBack.receiveShadow = true;
    const lwFront = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.4, 1.9), wallIntMat);
    lwFront.position.set(-4.6, 2.2, -0.85); lwFront.receiveShadow = true;
    const lwTop = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.9, 1.8), wallIntMat);
    lwTop.position.set(-4.6, 3.45, -2.7); lwTop.receiveShadow = true;
    const lwTrimB = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.52, 0.07), trimMat);
    lwTrimB.position.set(-4.6, 1.26, -3.60);
    const lwTrimF = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.52, 0.07), trimMat);
    lwTrimF.position.set(-4.6, 1.26, -1.80);
    const lwTrimT = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.09, 1.90), trimMat);
    lwTrimT.position.set(-4.6, 2.52, -2.70);

    // 2. Segmented Right Wall (x = +3.2) around Open Front Corridor Doorway: z in [-3.4 .. -1.9], y in [0 .. 2.55]
    const rwBack = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.4, 2.7), wallIntMat);
    rwBack.position.set(3.2, 2.2, -4.75); rwBack.receiveShadow = true;
    const rwFront = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.4, 2.0), wallIntMat);
    rwFront.position.set(3.2, 2.2, -0.90); rwFront.receiveShadow = true;
    const rwTop = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.85, 1.5), wallIntMat);
    rwTop.position.set(3.2, 3.475, -2.65); rwTop.receiveShadow = true;
    const rwTrimB = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.57, 0.07), trimMat);
    rwTrimB.position.set(3.2, 1.285, -3.40);
    const rwTrimF = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.57, 0.07), trimMat);
    rwTrimF.position.set(3.2, 1.285, -1.90);
    const rwTrimT = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.09, 1.60), trimMat);
    rwTrimT.position.set(3.2, 2.57, -2.65);

    // Hinged Blue Interior Door on Right Wall (closed at 0..14.8s preserving Shot 2; swings open cleanly into corridor for Officer & Zero-Cut camera!)
    const blueDoorPivot = new THREE.Group();
    blueDoorPivot.position.set(3.16, 0.04, -3.38);
    const blueDoor = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.52, 1.44), new THREE.MeshStandardMaterial({ color: '#2B568E', roughness: 0.6 }));
    blueDoor.position.set(0, 1.26, 0.72);
    const blueDoorKnob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshStandardMaterial({ color: '#E8B84B', metalness: 0.8, roughness: 0.3 }));
    blueDoorKnob.position.set(-0.06, 1.12, 1.26);
    blueDoorPivot.add(blueDoor, blueDoorKnob);

    // 3. Segmented Back Wall (z = -5.8) opening Back Corridor Portal (x in [-3.6 .. -2.2], y in [0 .. 2.5]) + Morning Window (x in [0.1 .. 2.8])
    const bwFarLeft = new THREE.Mesh(new THREE.BoxGeometry(1.1, 4.4, 0.18), wallIntMat);
    bwFarLeft.position.set(-4.15, 2.2, -5.8); bwFarLeft.receiveShadow = true;
    const bwMid = new THREE.Mesh(new THREE.BoxGeometry(2.3, 4.4, 0.18), wallIntMat);
    bwMid.position.set(-1.05, 2.2, -5.8); bwMid.receiveShadow = true;
    const bwPortalTop = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.9, 0.18), wallIntMat);
    bwPortalTop.position.set(-2.9, 3.45, -5.8); bwPortalTop.receiveShadow = true;
    const bwTrimL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.52, 0.24), trimMat);
    bwTrimL.position.set(-3.60, 1.26, -5.8);
    const bwTrimR = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.52, 0.24), trimMat);
    bwTrimR.position.set(-2.20, 1.26, -5.8);
    const bwTrimT = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.09, 0.26), trimMat);
    bwTrimT.position.set(-2.90, 2.52, -5.8);

    const bwBot = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.5, 0.18), wallIntMat);
    bwBot.position.set(1.6, 0.75, -5.8);
    const bwTop = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 0.18), wallIntMat);
    bwTop.position.set(1.6, 3.95, -5.8);

    const mWinFrameH = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.09, 0.12), trimMat);
    mWinFrameH.position.set(1.5, 2.5, -5.75);
    const mWinFrameV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.15, 0.12), trimMat);
    mWinFrameV.position.set(1.5, 2.5, -5.75);
    const mWinSill = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.10, 0.22), trimMat);
    mWinSill.position.set(1.5, 1.48, -5.72);
    const curtainMat = new THREE.MeshStandardMaterial({ color: '#E2A832', roughness: 0.78 });
    const curtainL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.45, 0.16), curtainMat);
    curtainL.position.set(0.05, 2.45, -5.62);
    const curtainRod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.4, 8), new THREE.MeshStandardMaterial({ color: '#B88A34', metalness: 0.6 }));
    curtainRod.rotation.z = Math.PI / 2; curtainRod.position.set(1.45, 3.68, -5.62);

    const flPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 1.85, 8), new THREE.MeshStandardMaterial({ color: '#6E7A8A', metalness: 0.5 }));
    flPole.position.set(2.92, 0.96, -5.15);
    const flShade = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 0.44, 14), new THREE.MeshStandardMaterial({ color: '#D4DBE4', roughness: 0.7 }));
    flShade.position.set(2.92, 1.98, -5.15);

    interior.add(
      lwBack, lwFront, lwTop, lwTrimB, lwTrimF, lwTrimT,
      rwBack, rwFront, rwTop, rwTrimB, rwTrimF, rwTrimT,
      blueDoorPivot,
      bwFarLeft, bwMid, bwPortalTop, bwTrimL, bwTrimR, bwTrimT,
      bwBot, bwTop, mWinFrameH, mWinFrameV, mWinSill, curtainL, curtainRod, flPole, flShade
    );

    // 5 Framed Wall Paintings on Back-Left Wall (exact Ricks Clips wall gallery!)
    const frameMat = new THREE.MeshStandardMaterial({ color: '#222834', roughness: 0.5 });
    for (const [px, py, pw, ph, kind] of [
      [-1.78, 2.75, 0.46, 0.56, 'person'],
      [-1.26, 2.95, 0.34, 0.38, 'cat'],
      [-1.24, 2.42, 0.38, 0.42, 'person'],
      [-0.74, 2.86, 0.44, 0.54, 'family'],
      [-0.48, 2.30, 0.54, 0.44, 'boat']
    ]) {
      const f = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.06, ph + 0.06, 0.04), frameMat);
      f.position.set(px, py, -5.69);
      const art = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshStandardMaterial({ map: createPaintingTex(kind), roughness: 0.55 }));
      art.position.set(px, py, -5.66);
      interior.add(f, art);
    }

    // Potted Fiddle-Leaf Plant on Far Left (visible in Shot 3!)
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.55, 12), new THREE.MeshStandardMaterial({ color: '#8C4828', roughness: 0.78 }));
    pot.position.set(-2.35, 0.32, -4.95);
    const plantStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.15, 6), new THREE.MeshStandardMaterial({ color: '#38582A' }));
    plantStem.position.set(-2.35, 1.05, -4.95);
    interior.add(pot, plantStem);
    const leafMat = new THREE.MeshStandardMaterial({ color: '#287A46', roughness: 0.65 });
    for (const [lx, ly, lz, rz] of [[-2.58, 1.52, -4.92, 0.5], [-2.12, 1.56, -4.90, -0.45], [-2.34, 1.75, -4.88, 0.05]]) {
      const lf = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), leafMat);
      lf.scale.set(1.0, 1.25, 0.22); lf.position.set(lx, ly, lz); lf.rotation.z = rz;
      interior.add(lf);
    }

    // Wooden Side Table + Teal Ceramic Lamp + Photo Frame + Dad's "DAD" Mug
    const endTable = new THREE.Group();
    endTable.position.set(-0.98, 0.06, -4.65);
    const etTop = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.78), new THREE.MeshStandardMaterial({ color: '#6E462A', roughness: 0.58 }));
    etTop.position.y = 0.88; etTop.castShadow = true; etTop.receiveShadow = true;
    const etShelf = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.05, 0.68), new THREE.MeshStandardMaterial({ color: '#5A3820', roughness: 0.65 }));
    etShelf.position.y = 0.28;
    endTable.add(etTop, etShelf);
    for (const [lx, lz] of [[-0.40, -0.32], [0.40, -0.32], [-0.40, 0.32], [0.40, 0.32]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.88, 0.07), new THREE.MeshStandardMaterial({ color: '#54341E' }));
      leg.position.set(lx, 0.44, lz);
      endTable.add(leg);
    }
    const tLampBase = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), new THREE.MeshStandardMaterial({ color: '#24728A', roughness: 0.35 }));
    tLampBase.scale.set(0.9, 1.3, 0.9); tLampBase.position.set(0.05, 1.08, -0.05);
    const tLampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.36, 14), new THREE.MeshStandardMaterial({ color: '#7D8B9C', roughness: 0.72 }));
    tLampShade.position.set(0.05, 1.48, -0.05);
    const photoFr = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.05), frameMat);
    photoFr.position.set(-0.28, 1.08, 0.12); photoFr.rotation.y = 0.22;
    const tableMug = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.16, 12), new THREE.MeshStandardMaterial({ color: '#9EAAC2', roughness: 0.4 }));
    tableMug.position.set(0.14, 1.00, 0.18);
    endTable.add(tLampBase, tLampShade, photoFr, tableMug);
    interior.add(endTable);

    // HERO PROP: Ergonomic Plush Crimson-Red 3D Couch
    const couch = new THREE.Group();
    const redCouchMat = new THREE.MeshStandardMaterial({ color: '#A81C18', roughness: 0.68, metalness: 0.04 });
    const redDarkMat = new THREE.MeshStandardMaterial({ color: '#7D1410', roughness: 0.74 });
    const cBase = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.16, 1.12), redDarkMat);
    cBase.position.y = 0.18; cBase.castShadow = true; cBase.receiveShadow = true;
    const cBack = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.64, 0.28), redCouchMat);
    cBack.position.set(0, 0.54, -0.42); cBack.castShadow = true;
    const cArmL = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.44, 1.14), redCouchMat);
    cArmL.position.set(-1.18, 0.38, 0); cArmL.castShadow = true;
    const cArmR = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.44, 1.14), redCouchMat);
    cArmR.position.set(1.18, 0.38, 0); cArmR.castShadow = true;
    couch.add(cBase, cBack, cArmL, cArmR);
    for (const cx of [-0.52, 0.52]) {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.12, 0.84), redCouchMat);
      seat.position.set(cx, 0.26, 0.08); seat.castShadow = true; seat.receiveShadow = true;
      couch.add(seat);
    }
    const legWoodMat = new THREE.MeshStandardMaterial({ color: '#4A2B18', roughness: 0.55 });
    for (const [fx, fz] of [[-1.12, 0.44], [1.12, 0.44], [-1.12, -0.44], [1.12, -0.44]]) {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.10, 10), legWoodMat);
      foot.position.set(fx, 0.05, fz); foot.castShadow = true;
      couch.add(foot);
    }
    couch.position.set(1.02, 0.075, -4.55);
    interior.add(couch);

    // Yellow Measuring Ruler
    const rulerTex = createRulerTex();
    const activeRuler = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.02, 0.11),
      new THREE.MeshStandardMaterial({ map: rulerTex, roughness: 0.42 })
    );
    activeRuler.position.set(-0.08, 0.10, -4.08);
    activeRuler.rotation.y = 0.26;
    activeRuler.visible = false;
    interior.add(activeRuler);

    const sillPumpkin = makePumpkin(0.16);
    sillPumpkin.position.set(-1.35, 1.72, -0.05);
    group.add(sillPumpkin);

    // -------------------------------------------------------------------------
    // C2) WIRE CONNECTED EXTRA ROOMS FROM window.BURGLAR_ROOMS!
    // -------------------------------------------------------------------------
    const rooms = (window.BURGLAR_ROOMS && typeof window.BURGLAR_ROOMS.buildExtraRooms === 'function')
      ? window.BURGLAR_ROOMS.buildExtraRooms(group, { seededRng, makeCanvasTex, trimMat, clapMat })
      : {};

    // Cache rest transforms for interactive props so scrubbing forward/backward is 100% deterministic!
    const restTransforms = {};
    function cacheRest(name, obj) {
      if (!obj || !obj.position) return;
      restTransforms[name] = {
        pos: obj.position.clone(),
        quat: obj.quaternion.clone(),
        rot: obj.rotation.clone(),
        scale: obj.scale.clone()
      };
    }
    cacheRest('phoneHandset', rooms.phoneHandset);
    cacheRest('frontDoorGroup', rooms.frontDoorGroup);
    cacheRest('doorBolt', rooms.doorBolt);
    cacheRest('soldBanner', rooms.soldBanner);
    cacheRest('brassKey', rooms.brassKey);
    cacheRest('masterBed', rooms.masterBed);
    cacheRest('bedCovers', rooms.bedCovers);
    cacheRest('hallDoor', rooms.hallDoor);
    cacheRest('baseballBat', rooms.baseballBat);

    // -------------------------------------------------------------------------
    // D) 3D CHARACTERS WITH MULTI-EXPRESSION BANKS & ARTICULATED ACTING!
    // -------------------------------------------------------------------------
    const burglarFaces = {
      sneak: createBurglarFaceTex('sneak'),
      lookL: createBurglarFaceTex('lookL'),
      lookR: createBurglarFaceTex('lookR'),
      ooh: createBurglarFaceTex('ooh'),
      push: createBurglarFaceTex('push'),
      blink: createBurglarFaceTex('blink')
    };
    const buyerFaces = {
      smile: createBuyerFaceTex('smile'),
      smug: createBuyerFaceTex('smug'),
      wink: createBuyerFaceTex('wink'),
      blink: createBuyerFaceTex('blink')
    };
    const burglar = buildStickman3D({
      faceTex: burglarFaces.sneak,
      torsoColor: '#19202D',
      isBurglar: true,
      rulerTex,
      beanieTex: createBeanieTex()
    });
    group.add(burglar.root);

    const dadFaces = {
      neutral: createDadFaceTex('neutral'),
      glance: createDadFaceTex('glance'),
      happy: createDadFaceTex('happy'),
      chill: createDadFaceTex('chill'),
      blink: createDadFaceTex('blink'),
      panic: createDadFaceTex('panic'),
      sleepy: createDadFaceTex('sleepy'),
      shocked: createDadFaceTex('shocked'),
      tired: createDadFaceTex('tired')
    };
    const dad = buildStickman3D({
      faceTex: dadFaces.neutral,
      torsoColor: '#1AA698',
      isDad: true
    });
    const handMug = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.075, 0.14, 10), new THREE.MeshStandardMaterial({ color: '#9EAAC2' }));
    handMug.position.set(0, -0.02, 0.08);
    dad.handL.add(handMug);
    dad.root.visible = false;
    group.add(dad.root);

    const officerFaces = {
      serious: createOfficerFaceTex('serious'),
      squint: createOfficerFaceTex('squint'),
      chuckle: createOfficerFaceTex('chuckle'),
      laugh: createOfficerFaceTex('laugh'),
      blink: createOfficerFaceTex('blink')
    };
    const officer = buildStickman3D({
      faceTex: officerFaces.serious,
      torsoColor: '#1E355E',
      isOfficer: true
    });
    officer.root.visible = false;
    group.add(officer.root);

    const momFaces = {
      worried: createMomFaceTex('worried'),
      startled: createMomFaceTex('startled'),
      blink: createMomFaceTex('blink')
    };
    const mom = buildStickman3D({
      faceTex: momFaces.worried,
      torsoColor: '#D96B6B',
      isMom: true
    });
    mom.root.visible = false;
    group.add(mom.root);

    const daughterFaces = {
      wide: createDaughterFaceTex('wide'),
      scared: createDaughterFaceTex('scared'),
      blink: createDaughterFaceTex('blink')
    };
    const daughter = buildStickman3D({
      faceTex: daughterFaces.wide,
      torsoColor: '#F29EB8',
      isDaughter: true
    });
    const DAUGHTER_SCALE = 0.76;
    daughter.root.scale.setScalar(DAUGHTER_SCALE);
    daughter.root.visible = false;
    group.add(daughter.root);

    // Volumetric 3D Orange Tabby Cat with Articulated Head Group, Ears & Tail!
    const catFaces = {
      normal: createCatFaceTex('normal'),
      side: createCatFaceTex('side'),
      sus: createCatFaceTex('sus'),
      blink: createCatFaceTex('blink')
    };
    const cat = new THREE.Group();
    const catOrangeMat = new THREE.MeshStandardMaterial({ color: '#DE7A28', roughness: 0.72 });
    const catWhiteMat = new THREE.MeshStandardMaterial({ color: '#F6F2EA', roughness: 0.76 });
    const catHeadMat = new THREE.MeshStandardMaterial({ map: catFaces.normal, roughness: 0.62 });

    const catBody = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 14), catOrangeMat);
    catBody.scale.set(0.88, 1.15, 0.95); catBody.position.y = 0.30; catBody.castShadow = true;
    const catBelly = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), catWhiteMat);
    catBelly.scale.set(0.75, 1.05, 0.7); catBelly.position.set(0, 0.28, 0.13);

    const catHeadGroup = new THREE.Group();
    catHeadGroup.position.set(0, 0.66, 0.04);
    const catHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 16), catHeadMat);
    catHead.rotation.y = -Math.PI / 2; catHead.castShadow = true;
    const catEarL = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.20, 4), catOrangeMat);
    catEarL.position.set(-0.15, 0.22, -0.02); catEarL.rotation.z = 0.22;
    const catEarR = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.20, 4), catOrangeMat);
    catEarR.position.set(0.15, 0.22, -0.02); catEarR.rotation.z = -0.22;
    catHeadGroup.add(catHead, catEarL, catEarR);

    for (const px of [-0.09, 0.09]) {
      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), catWhiteMat);
      paw.scale.set(1, 0.55, 1.3); paw.position.set(px, 0.04, 0.22);
      cat.add(paw);
    }
    const catTail = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.042, 8, 16, Math.PI * 1.15), catOrangeMat);
    catTail.position.set(-0.26, 0.22, -0.04); catTail.rotation.z = 1.65;
    cat.add(catBody, catBelly, catHeadGroup, catTail);
    cat.position.set(-0.92, 0.08, -3.75);
    cat.rotation.y = 0.22;
    cat.visible = false;
    group.add(cat);

    // Soft Seamless Exterior Night Mist
    const mistTex = makeCanvasTex(512, 256, (ctx, w, h) => {
      const r = seededRng(88);
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < 18; i++) {
        const cx = 120 + r() * (w - 240); const cy = 70 + r() * (h - 140);
        const rad = 38 + r() * 64;
        const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
        g.addColorStop(0, 'rgba(84, 130, 194, 0.20)');
        g.addColorStop(1, 'rgba(12, 28, 56, 0.0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(cx, cy, rad * 1.5, rad * 0.65, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalCompositeOperation = 'destination-in';
      const em = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.08, w * 0.5, h * 0.5, w * 0.45);
      em.addColorStop(0, 'rgba(255,255,255,1)'); em.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = em; ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
    }, [1, 1], true);
    const mistMat = new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, opacity: 0.52, depthWrite: false, fog: false });
    const mistPlane = new THREE.Mesh(new THREE.PlaneGeometry(18, 6.5), mistMat);
    mistPlane.position.set(3.2, 2.0, -2.5);
    group.add(mistPlane);

    // -------------------------------------------------------------------------
    // 4. Physics Colliders, Ground Surfaces & Contact Shadows (Anti-Floating & Anti-Clipping!)
    // -------------------------------------------------------------------------
    const P = window.CHAR_PHYSICS;
    const supportSurfaces = [
      { minX: -12, maxX: 20, minZ: 0.1, maxZ: 14, topY: 0.0 },        // Yard & Front Lawn grass
      { minX: -0.95, maxX: 2.2, minZ: 2.05, maxZ: 2.75, topY: 0.06 }, // Stepping stones
      { minX: -1.45, maxX: -0.38, minZ: 0.34, maxZ: 1.36, topY: 1.03 }, // AC Unit top
      { minX: -4.6, maxX: 3.2, minZ: -5.8, maxZ: -0.1, topY: 0.075 }, // Living room carpet/floor
      { minX: -9.8, maxX: -4.6, minZ: -5.8, maxZ: -0.1, topY: 0.075 }, // Kitchen tile floor
      { minX: 3.2, maxX: 9.2, minZ: -5.8, maxZ: 0.06, topY: 0.075 },  // Right corridor / entry
      { minX: 5.4, maxX: 9.4, minZ: 0.06, maxZ: 2.18, topY: 0.24 },   // Front Porch deck
      { minX: 6.4, maxX: 8.4, minZ: 2.18, maxZ: 2.52, topY: 0.16 },   // Porch upper step
      { minX: 6.4, maxX: 8.4, minZ: 2.52, maxZ: 2.88, topY: 0.08 },   // Porch lower step
      { minX: -4.5, maxX: 4.2, minZ: -11.5, maxZ: -5.8, topY: 0.075 } // Master & Daughter bedrooms
    ];
    const couchCollider = { minX: -0.31, maxX: 2.35, minZ: -5.12, maxZ: -3.98, minY: 0.075, maxY: 0.90 };
    const contactBurglar = P.createContactShadows(scene);
    const contactDad = P.createContactShadows(scene);
    const contactOfficer = P.createContactShadows(scene);
    const contactMom = P.createContactShadows(scene);
    const contactDaughter = P.createContactShadows(scene);

    const _vZero = new THREE.Vector3();
    const _vFwd = new THREE.Vector3();
    const _vPoleKnee = new THREE.Vector3();
    const _vPoleElbow = new THREE.Vector3();
    const _wPosA = new THREE.Vector3();
    const _wPosB = new THREE.Vector3();
    const _wDir = new THREE.Vector3();
    const _wUp = new THREE.Vector3(0, 1, 0);
    const _wQ = new THREE.Quaternion();
    const _eul = new THREE.Euler();

    function solveCharacterLegs(rig, baseRootY, footL, footR, shadows, maxClimbY = 2.0, legLen = 0.34) {
      rig.root.updateMatrixWorld(true);
      _vFwd.set(0, 0, 1).applyQuaternion(rig.root.quaternion).normalize();
      _vPoleKnee.copy(_vFwd).add(new THREE.Vector3(0, 0.25, 0)).normalize();
      P.autoSeatPelvis(rig, baseRootY, footL, footR, legLen, legLen);
      P.solveTwoBoneIK(rig.legL, rig.shinL, legLen, legLen, footL, _vPoleKnee);
      P.solveTwoBoneIK(rig.legR, rig.shinR, legLen, legLen, footR, _vPoleKnee);
      P.keepFootLevel(rig.footL, rig.shinL, rig.root);
      P.keepFootLevel(rig.footR, rig.shinR, rig.root);
      const gYL = P.getSupportY(footL.x, footL.z, supportSurfaces, maxClimbY);
      const gYR = P.getSupportY(footR.x, footR.z, supportSurfaces, maxClimbY);
      shadows.update(footL, gYL, footR, gYR, rig.root.visible);
    }

    function solveSeatedLegs(rig, seatY, footL, footR, shadows, groundY, legLen = 0.34) {
      rig.root.updateMatrixWorld(true);
      _vFwd.set(0, 0, 1).applyQuaternion(rig.root.quaternion).normalize();
      _vPoleKnee.copy(_vFwd).add(new THREE.Vector3(0, 0.94, 0)).normalize();
      P.autoSeatPelvis(rig, seatY, footL, footR, legLen, legLen);
      P.solveTwoBoneIK(rig.legL, rig.shinL, legLen, legLen, footL, _vPoleKnee);
      P.solveTwoBoneIK(rig.legR, rig.shinR, legLen, legLen, footR, _vPoleKnee);
      P.keepFootLevel(rig.footL, rig.shinL, rig.root);
      P.keepFootLevel(rig.footR, rig.shinR, rig.root);
      shadows.update(footL, groundY, footR, groundY, rig.root.visible);
    }

    // Place standing character grounded cleanly with optional walk cycle
    function poseStandingChar(rig, x, z, rotY, leanX, shadows, walkAmp = 0, walkPhase = 0, scale = 1.0) {
      const soleOff = 0.021 * scale;
      const legLen = 0.34 * scale;
      const gY = P.getSupportY(x, z, supportSurfaces, 0.3);
      rig.root.position.set(x, gY, z);
      rig.root.rotation.set(0, rotY, 0);
      rig.bodyPivot.rotation.set(leanX, 0, 0);

      const sinY = Math.sin(rotY), cosY = Math.cos(rotY);
      const sideX = cosY * 0.115 * scale;
      const sideZ = -sinY * 0.115 * scale;
      const strideL = Math.cos(walkPhase) * 0.17 * walkAmp * scale;
      const strideR = Math.cos(walkPhase + Math.PI) * 0.17 * walkAmp * scale;
      const liftL = Math.max(0, Math.sin(walkPhase)) * 0.11 * walkAmp * scale;
      const liftR = Math.max(0, Math.sin(walkPhase + Math.PI)) * 0.11 * walkAmp * scale;

      const fLx = x - sideX + sinY * strideL;
      const fLz = z - sideZ + cosY * strideL;
      const fRx = x + sideX + sinY * strideR;
      const fRz = z + sideZ + cosY * strideR;
      const gYL = P.getSupportY(fLx, fLz, supportSurfaces, 0.3);
      const gYR = P.getSupportY(fRx, fRz, supportSurfaces, 0.3);

      const fL = new THREE.Vector3(fLx, gYL + soleOff + liftL, fLz);
      const fR = new THREE.Vector3(fRx, gYR + soleOff + liftR, fRz);
      solveCharacterLegs(rig, gY - 0.015 * scale, fL, fR, shadows, 0.35, legLen);
    }

    function resetRigArms(rig) {
      rig.armL.quaternion.identity(); rig.armR.quaternion.identity();
      rig.forearmL.quaternion.identity(); rig.forearmR.quaternion.identity();
    }

    function update(t) {
      skyUniforms.uTime.value = t;
      // Continuous dayBlend synced 100% with index.html post-processing & 0..8.5s exact identity!
      const dayBlend = clamp(
        smoothstep(5.15, 5.65, t) * (1.0 - smoothstep(23.0, 23.5, t)) +
        smoothstep(25.9, 26.4, t) * (1.0 - smoothstep(30.25, 30.85, t)) +
        smoothstep(38.95, 39.65, t),
        0, 1
      );
      skyUniforms.uDay.value = dayBlend;

      // Golden warm afternoon glow during final Sale & Punchline (0.0 for t <= 47.6s -> 0..8.5s 100% untouched!)
      const warmFinale = smoothstep(47.6, 54.0, t);

      mainDirLight.color.setRGB(
        lerp(0.45, 1.00, dayBlend),
        lerp(0.65, lerp(0.92, 0.87, warmFinale), dayBlend),
        lerp(1.00, lerp(0.78, 0.68, warmFinale), dayBlend)
      );
      mainDirLight.intensity = lerp(1.75, 1.65 + warmFinale * 0.22, dayBlend);
      const lawnFocus = smoothstep(47.5, 49.0, t) * (1.0 - smoothstep(54.2, 55.2, t));
      mainDirLight.position.set(
        lerp(lerp(8, 5, dayBlend), 13.5, lawnFocus),
        lerp(lerp(14, 10, dayBlend), 13.0, lawnFocus),
        lerp(lerp(12, -12, dayBlend), 10.5, lawnFocus)
      );
      mainDirLight.target.position.set(lerp(0, 5.5, lawnFocus), 0, lerp(0, 2.6, lawnFocus));
      mainDirLight.target.updateMatrixWorld();

      hemi.color.setRGB(lerp(0.10, 0.56, dayBlend), lerp(0.22, 0.72, dayBlend), lerp(0.44, 0.94, dayBlend));
      hemi.groundColor.setRGB(lerp(0.02, 0.28, dayBlend), lerp(0.04, 0.22, dayBlend), lerp(0.08, 0.16, dayBlend));
      hemi.intensity = lerp(0.28, 0.56, dayBlend);

      yardSpot.intensity = lerp(1.55, 0.0, smoothstep(1.9, 2.4, t));
      nightSpot.intensity = (t < 8.50) ? (smoothstep(2.0, 2.5, t) * (1.0 - dayBlend) * 3.4) : 0.0;
      if (t < 8.50) {
        nightSpot.position.set(lerp(-0.4, -0.18, smoothstep(3.5, 4.4, t)), lerp(2.0, 1.15, smoothstep(3.8, 4.5, t)), -3.95);
      }
      morningRoomLight.intensity = dayBlend * (0.62 + smoothstep(54.5, 55.5, t) * 0.24);
      mistMat.opacity = (t < 8.50) ? (1.0 - dayBlend) * 0.45 : (1.0 - dayBlend) * 0.28;
      mistPlane.position.x = 3.2 - (t % 20) * 0.25;

      // Extra room practical lights (strictly 0 during 0..8.5s!)
      kitchenLight.intensity = smoothstep(8.50, 9.10, t) * (1.0 - smoothstep(15.0, 15.6, t)) * 0.92;
      masterLight.intensity = smoothstep(25.6, 26.4, t) * (1.0 - smoothstep(30.4, 31.0, t)) * 0.88;
      nurseryMoonLight.intensity = smoothstep(30.5, 31.2, t) * (1.0 - smoothstep(34.8, 35.4, t)) * 0.65;
      campNightLight.intensity = smoothstep(34.8, 35.4, t) * (1.0 - dayBlend) * 0.95;
      porchLampLight.intensity = smoothstep(23.0, 23.6, t) * (1.0 - smoothstep(25.4, 26.0, t)) * 1.65;

      // Side Window Sash: opens 0.95..1.55s, closes firmly during Night Lock-Up 23.4..24.4s
      if (t < 23.2) {
        winSash.position.y = lerp(2.15, 2.88, smoothstep(0.95, 1.55, t));
      } else {
        winSash.position.y = lerp(2.88, 2.12, smoothstep(23.4, 24.4, t));
      }

      // Interior Blue Door on Right Wall: closed during 0..14.8s (Shot 2 intact!), swings wide open into corridor for Officer & Zero-Cut camera!
      blueDoorPivot.rotation.y = smoothstep(14.8, 15.4, t) * (Math.PI * 0.56);

      // -----------------------------------------------------------------------
      // PROPS CHOREOGRAPHY ACROSS ALL ROOMS (0.00s .. 58.37s)
      // -----------------------------------------------------------------------
      // 1) Red Couch Position & Rotation across timeline
      let couchX = 1.02 - smoothstep(3.20, 4.05, t) * 0.22; // 0..8.5s exact: 1.02 -> 0.80
      let couchZ = -4.55;
      let couchRotY = 0;
      if (t >= 40.40 && t < 43.15) {
        // Morning 1" creep left away from stationary blue slippers!
        const creep = smoothstep(40.40, 42.40, t);
        couchX = lerp(0.80, 0.52, creep);
      } else if (t >= 43.15 && t < 47.60) {
        // End of month: couch halfway across the Living Room!
        couchX = -1.65;
        couchZ = -3.65;
        couchRotY = 0.08;
      } else if (t >= 47.60) {
        // Buyer's triumph: couch comfortably back in its prime Living Room spot!
        couchX = 0.85;
        couchZ = -4.55;
        couchRotY = 0;
      }
      couch.position.set(couchX, 0.075, couchZ);
      couch.rotation.y = couchRotY;
      couchCollider.minX = couch.position.x - 1.30;
      couchCollider.maxX = couch.position.x + 1.32;
      couchCollider.minZ = couch.position.z - 0.58;
      couchCollider.maxZ = couch.position.z + 0.58;
      const armSurfaceX = couch.position.x + 1.33;

      // 2) Kitchen Fridge sliding left across back door (8.5..15.1s)
      if (rooms.fridge) {
        const fSlide = smoothstep(8.60, 11.40, t);
        const fWobble = (t > 8.60 && t < 11.40) ? Math.sin(t * 28.0) * 0.012 : 0;
        rooms.fridge.position.x = lerp(-7.20, -8.55, fSlide);
        rooms.fridge.rotation.z = fWobble;
      }

      // 3) Police Cruiser pulsing red/blue lights (15.1..23.5s)
      const sirenActive = t >= 15.0 && t <= 23.6;
      const sirenPhase = Math.sin(t * 24.0);
      setEmissiveOrLight(rooms.redLight, sirenActive ? (sirenPhase > 0 ? 3.2 : 0.25) : 0.0);
      setEmissiveOrLight(rooms.blueLight, sirenActive ? (sirenPhase <= 0 ? 3.2 : 0.25) : 0.0);

      // 4) Front Red Door #27, Door Bolt & Padlocks (Night Lock-Up 23.2..25.4s)
      if (rooms.frontDoorGroup && restTransforms.frontDoorGroup) {
        const doorOpen = smoothstep(21.2, 22.0, t) * (1.0 - smoothstep(23.20, 23.65, t));
        rooms.frontDoorGroup.rotation.y = restTransforms.frontDoorGroup.rot.y + doorOpen * 1.25;
      }
      if (rooms.doorBolt && restTransforms.doorBolt) {
        const boltLocked = smoothstep(23.65, 24.30, t);
        rooms.doorBolt.position.x = restTransforms.doorBolt.pos.x + boltLocked * 0.08;
        rooms.doorBolt.rotation.z = restTransforms.doorBolt.rot.z + boltLocked * Math.PI * 0.5;
        setEmissiveOrLight(rooms.doorBolt, smoothstep(23.5, 24.1, t) * (1.0 - smoothstep(25.2, 25.8, t)) * 1.4);
      }
      if (rooms.lockPadlocks) {
        const lockGlow = smoothstep(23.85, 24.40, t) * (1.0 - smoothstep(25.2, 25.8, t));
        const lockDrop = smoothstep(23.90, 24.60, t);
        const pads = Array.isArray(rooms.lockPadlocks) ? rooms.lockPadlocks : [rooms.lockPadlocks];
        for (const pad of pads) {
          if (!pad) continue;
          pad.visible = t >= 23.20 && t < 47.60;
          if (pad.scale) {
            const sc = lerp(0.85, 1.0, lockDrop);
            pad.scale.setScalar(sc);
          }
          setEmissiveOrLight(pad, lockGlow * 1.8);
        }
      }

      // 5) Master Bedroom Movable Double Bed & Covers (25.4..30.6s)
      const bedSlide = smoothstep(26.20, 29.80, t);
      const bedRatchet = (t > 26.20 && t < 29.80) ? Math.sin(bedSlide * Math.PI * 6) * 0.015 : 0;
      const bedX = lerp(-1.65, -3.55, bedSlide) + bedRatchet;
      if (rooms.masterBed && restTransforms.masterBed) {
        const deltaBedX = bedX - restTransforms.masterBed.pos.x;
        rooms.masterBed.position.x = bedX;
        if (rooms.bedCovers && restTransforms.bedCovers && rooms.bedCovers.parent !== rooms.masterBed) {
          rooms.bedCovers.position.x = restTransforms.bedCovers.pos.x + deltaBedX;
        }
      }

      // 6) Daughter's 3:00 AM Nursery: show nursery walls only during 30.2..35.6s so Living Room morning window shows clear sky!
      if (rooms.kidRoomGroup) rooms.kidRoomGroup.visible = t >= 30.20 && t <= 35.60;
      const inNursery = t >= 30.4 && t <= 35.5;
      const bunnyPulse = inNursery ? (1.15 + 0.45 * Math.sin(t * 3.2)) : 0.0;
      setEmissiveOrLight(rooms.bunnyLight, bunnyPulse);
      if (rooms.hallFloorGlow) {
        const scrapePulse = smoothstep(31.8, 32.6, t) * (1.0 - smoothstep(34.7, 35.3, t));
        const flicker = 0.72 + 0.28 * Math.sin(t * 7.5);
        rooms.hallFloorGlow.visible = inNursery;
        setEmissiveOrLight(rooms.hallFloorGlow, scrapePulse * flicker * 2.4, scrapePulse * flicker * 0.92);
      }

      // 7) Stationary Blue Slippers on Living Room Carpet (34.8..43.15s)
      if (rooms.slippers) {
        const showSlippers = t >= 34.80 && t < 43.15;
        if (rooms.slippers.left && rooms.slippers.right) {
          rooms.slippers.left.visible = showSlippers;
          rooms.slippers.right.visible = showSlippers;
          // Stationary right where Dad's feet start before the couch creeps 1" left!
          rooms.slippers.left.position.set(-0.28, 0.075, -3.72);
          rooms.slippers.right.position.set(-0.04, 0.075, -3.72);
          rooms.slippers.left.rotation.y = 0.06;
          rooms.slippers.right.rotation.y = -0.08;
        } else if (rooms.slippers.position) {
          rooms.slippers.visible = showSlippers;
          rooms.slippers.position.set(-0.16, 0.075, -3.72);
        }
      }

      // 8) FOR SALE -> SOLD Banner elastic snap at 48.55s+
      if (rooms.soldBanner && restTransforms.soldBanner) {
        const showSold = t >= 48.55;
        rooms.soldBanner.visible = showSold;
        if (showSold) {
          const uSnap = clamp((t - 48.55) / 0.35, 0, 1);
          const elastic = 1.0 + Math.sin(uSnap * Math.PI) * 0.22 * (1.0 - uSnap);
          rooms.soldBanner.scale.copy(restTransforms.soldBanner.scale).multiplyScalar(lerp(0.1, 1.0, smoothstep(0, 0.45, uSnap)) * elastic);
        }
      }

      // Reset phone handset, baseball bat & brass key to default rest states unless actively held below
      if (rooms.phoneHandset && restTransforms.phoneHandset && (t < 13.75 || t >= 15.12)) {
        rooms.phoneHandset.position.copy(restTransforms.phoneHandset.pos);
        rooms.phoneHandset.quaternion.copy(restTransforms.phoneHandset.quat);
      }
      if (rooms.baseballBat) {
        rooms.baseballBat.visible = t >= 34.80 && t < 47.60;
      }
      if (rooms.brassKey) {
        rooms.brassKey.visible = t >= 51.80;
      }

      // =======================================================================
      // CHARACTER 1: BURGLAR (0..5.25s EXACT ORIGINAL!) & BUYER/REALTOR (47.60..58.37s)
      // =======================================================================
      const isBuyerMode = t >= 47.60;
      if (burglar.buyerBeanie) burglar.buyerBeanie.visible = isBuyerMode;
      if (burglar.buyerVestGroup) burglar.buyerVestGroup.visible = isBuyerMode;
      if (burglar.burglarBeltGroup) burglar.burglarBeltGroup.visible = !isBuyerMode;
      burglar.torsoMat.color.set(isBuyerMode ? '#DFE5EC' : '#19202D');

      burglar.root.visible = (t < 5.25) || isBuyerMode;
      if (t < 5.25) {
        // --- EXACT UNTOUCHED 0.00s -> 5.25s BURGLAR ANIMATION ---
        const breath = Math.sin(t * 3.4) * 0.018;
        burglar.torso.scale.set(1 + breath, 1 - breath * 0.5, 1 + breath);
        resetRigArms(burglar);

        if ((t >= 0.45 && t < 0.58) || (t >= 1.75 && t < 1.88) || (t >= 4.18 && t < 4.29)) {
          burglar.headMat.map = burglarFaces.blink;
        } else if (t < 0.45) {
          burglar.headMat.map = burglarFaces.lookL;
        } else if (t < 1.05) {
          burglar.headMat.map = burglarFaces.lookR;
        } else if (t < 2.15) {
          burglar.headMat.map = burglarFaces.ooh;
        } else if (t < 2.95) {
          burglar.headMat.map = t < 2.6 ? burglarFaces.lookL : burglarFaces.sneak;
        } else if (t < 4.05) {
          burglar.headMat.map = burglarFaces.push;
        } else if (t < 4.70) {
          burglar.headMat.map = burglarFaces.ooh;
        } else {
          burglar.headMat.map = (Math.floor(t * 3.2) % 2 === 0) ? burglarFaces.lookL : burglarFaces.lookR;
        }

        const soleOff = 0.021;
        let fL = new THREE.Vector3(), fR = new THREE.Vector3(), baseY = 0.02;

        if (t < 2.25) {
          if (t < 0.85) {
            const u = t / 0.85;
            const ph = t * 7.8;
            const rx = lerp(0.26, 0.04, u);
            const rz = lerp(2.22, 1.86, u);
            const gY = P.getSupportY(rx, rz, supportSurfaces, 0.2);
            burglar.root.position.set(rx, gY, rz);
            burglar.root.rotation.set(0, lerp(-0.18, -0.35, u), 0);
            burglar.bodyPivot.rotation.set(0.20, 0, 0);
            burglar.headGroup.rotation.set(-0.08, Math.sin(t * 4.6) * 0.28, Math.sin(t * 3.1) * 0.06);

            const liftL = Math.max(0, Math.sin(ph)) * 0.14;
            const liftR = Math.max(0, Math.sin(ph + Math.PI)) * 0.14;
            const strideL = Math.cos(ph) * 0.18;
            const strideR = Math.cos(ph + Math.PI) * 0.18;
            fL.set(rx - 0.11, P.getSupportY(rx - 0.11, rz + strideL, supportSurfaces, 0.2) + soleOff + liftL, rz + strideL);
            fR.set(rx + 0.11, P.getSupportY(rx + 0.11, rz + strideR, supportSurfaces, 0.2) + soleOff + liftR, rz + strideR);
            baseY = gY - 0.04;
            solveCharacterLegs(burglar, baseY, fL, fR, contactBurglar, 0.25);

            burglar.armL.rotation.x = -0.38; burglar.forearmL.rotation.x = -1.10;
            burglar.armR.rotation.x = -0.38; burglar.forearmR.rotation.x = -1.10;
          } else if (t < 1.48) {
            const u = smoothstep(0.85, 1.48, t);
            const anticDip = Math.sin(clamp(u / 0.25, 0, 1) * Math.PI) * 0.11;
            const moveU = smoothstep(0.18, 1.0, u);
            const cx = lerp(0.04, -0.92, moveU);
            const cz = lerp(1.86, 0.85, moveU);
            const cy = P.ballisticStep(moveU, 0.02, 1.03, 0.26) - anticDip;

            burglar.root.position.set(cx, cy, cz);
            burglar.root.rotation.set(0, lerp(-0.35, Math.PI * 0.94, moveU), 0);
            burglar.bodyPivot.rotation.set(lerp(0.22, 0.26, moveU), 0, 0);
            burglar.headGroup.rotation.set(-0.22, Math.sin(u * 4.0) * 0.14, 0);

            const rStep = smoothstep(0.15, 0.65, u);
            const lStep = smoothstep(0.45, 0.95, u);
            fR.set(lerp(0.15, -0.82, rStep), P.ballisticStep(rStep, soleOff, 1.03 + soleOff, 0.28), lerp(1.88, 0.82, rStep));
            fL.set(lerp(-0.07, -1.04, lStep), P.ballisticStep(lStep, soleOff, 1.03 + soleOff, 0.26), lerp(1.84, 0.88, lStep));
            solveCharacterLegs(burglar, cy, fL, fR, contactBurglar, 1.5);

            _vPoleElbow.set(0, -0.5, 0.8).normalize();
            if (u > 0.55) {
              const reach = smoothstep(0.55, 0.95, u);
              const sillL = new THREE.Vector3(lerp(cx - 0.18, -1.14, reach), lerp(1.78, 1.66, reach), lerp(cz - 0.15, 0.22, reach));
              const sillR = new THREE.Vector3(lerp(cx + 0.18, -0.70, reach), lerp(1.78, 1.66, reach), lerp(cz - 0.15, 0.22, reach));
              P.solveTwoBoneIK(burglar.armL, burglar.forearmL, 0.28, 0.28, sillL, _vPoleElbow);
              P.solveTwoBoneIK(burglar.armR, burglar.forearmR, 0.28, 0.28, sillR, _vPoleElbow);
            } else {
              burglar.armL.rotation.x = lerp(-0.38, -0.95, u / 0.55); burglar.forearmL.rotation.x = -0.95;
              burglar.armR.rotation.x = lerp(-0.38, -0.95, u / 0.55); burglar.forearmR.rotation.x = -0.95;
            }
          } else {
            const u = smoothstep(1.48, 2.25, t);
            const cy = P.ballisticStep(u, 1.03, 1.24, 0.44);
            burglar.root.position.set(-0.92, cy, lerp(0.85, -0.45, u));
            burglar.root.rotation.set(0, Math.PI * 0.94, 0);
            burglar.bodyPivot.rotation.set(0.28 + u * 0.38, 0, 0);
            burglar.headGroup.rotation.set(-0.28, 0, 0);

            fR.set(-0.82, P.ballisticStep(u, 1.05, 1.82, 0.45), lerp(0.82, -0.18, u));
            fL.set(-1.04, P.ballisticStep(clamp((u - 0.15) / 0.85, 0, 1), 1.05, 1.78, 0.45), lerp(0.88, -0.05, u));
            burglar.root.updateMatrixWorld(true);
            _vFwd.set(0, 0, 1).applyQuaternion(burglar.root.quaternion).normalize();
            _vPoleKnee.copy(_vFwd).add(new THREE.Vector3(0, 0.95, 0)).normalize();
            P.autoSeatPelvis(burglar, cy, fL, fR, 0.34, 0.34);
            P.solveTwoBoneIK(burglar.legL, burglar.shinL, 0.34, 0.34, fL, _vPoleKnee);
            P.solveTwoBoneIK(burglar.legR, burglar.shinR, 0.34, 0.34, fR, _vPoleKnee);
            P.keepFootLevel(burglar.footL, burglar.shinL, burglar.root);
            P.keepFootLevel(burglar.footR, burglar.shinR, burglar.root);
            contactBurglar.update(fL, 1.65, fR, 1.65, false);

            _vPoleElbow.set(0, -0.4, 0.8).normalize();
            P.solveTwoBoneIK(burglar.armL, burglar.forearmL, 0.28, 0.28, new THREE.Vector3(-1.14, 1.66, 0.14), _vPoleElbow);
            P.solveTwoBoneIK(burglar.armR, burglar.forearmR, 0.28, 0.28, new THREE.Vector3(-0.70, 1.66, 0.14), _vPoleElbow);
          }
          if (burglar.backRuler) burglar.backRuler.visible = true;
          activeRuler.visible = false;
        } else if (t < 4.05) {
          if (t < 3.00) {
            const u = smoothstep(2.25, 3.00, t);
            const ph = t * 11.0;
            const bx = lerp(-0.95, armSurfaceX + 0.50, u);
            const bz = lerp(-1.25, -4.32, u);
            burglar.root.position.set(bx, 0.075, bz);
            P.resolveSolidCollisions(burglar.root.position, 0.34, [couchCollider]);
            burglar.root.rotation.set(0, lerp(0.25, -1.46, u), 0);
            burglar.bodyPivot.rotation.set(0.24, 0, 0);
            burglar.headGroup.rotation.set(-0.10, Math.sin(t * 5.0) * 0.16, 0);

            const liftL = Math.max(0, Math.sin(ph)) * 0.16;
            const liftR = Math.max(0, Math.sin(ph + Math.PI)) * 0.16;
            fL.set(burglar.root.position.x - 0.10, 0.075 + soleOff + liftL, burglar.root.position.z + Math.cos(ph) * 0.18);
            fR.set(burglar.root.position.x + 0.10, 0.075 + soleOff + liftR, burglar.root.position.z + Math.cos(ph + Math.PI) * 0.18);
            solveCharacterLegs(burglar, 0.04, fL, fR, contactBurglar, 0.25);

            burglar.armL.rotation.x = -0.45 + Math.sin(ph + Math.PI) * 0.35; burglar.forearmL.rotation.x = -1.0;
            burglar.armR.rotation.x = -0.45 + Math.sin(ph) * 0.35; burglar.forearmR.rotation.x = -1.0;
          } else {
            const u = smoothstep(3.00, 4.05, t);
            const heave = Math.sin((t - 3.00) * 10.0) * 0.032 * Math.sin(u * Math.PI);
            burglar.root.position.set(armSurfaceX + 0.62, 0.075, -4.22);
            P.resolveSolidCollisions(burglar.root.position, 0.34, [couchCollider]);
            burglar.root.rotation.set(0, -1.46, 0);
            burglar.bodyPivot.rotation.set(0.32 + heave, 0, 0);
            burglar.headGroup.rotation.set(-0.22, 0.28, Math.sin(t * 14.0) * 0.03);

            fL.set(armSurfaceX + 0.86, 0.075 + soleOff, -4.38);
            fR.set(armSurfaceX + 0.44, 0.075 + soleOff, -4.06);
            solveCharacterLegs(burglar, 0.06, fL, fR, contactBurglar, 0.25);

            P.solveTwoBoneIK(burglar.armR, burglar.forearmR, 0.28, 0.28, new THREE.Vector3(armSurfaceX + 0.035, 0.64, -3.95), new THREE.Vector3(0.55, -0.25, 0.80).normalize());
            P.solveTwoBoneIK(burglar.armL, burglar.forearmL, 0.28, 0.28, new THREE.Vector3(armSurfaceX + 0.035, 0.64, -4.42), new THREE.Vector3(0.55, -0.35, -0.75).normalize());
          }
          if (burglar.backRuler) burglar.backRuler.visible = true;
          activeRuler.visible = false;
        } else {
          const measureIn = smoothstep(4.05, 4.45, t);
          const checkBob = Math.sin(t * 4.5) * 0.025;
          burglar.root.position.set(0.30, 0.075, -3.48);
          P.resolveSolidCollisions(burglar.root.position, 0.34, [couchCollider]);
          burglar.root.rotation.set(0, -0.82, 0);
          burglar.bodyPivot.rotation.set(0.54, 0, lerp(0.02, 0.06, measureIn));
          burglar.headGroup.rotation.set(-0.20 + checkBob, Math.sin(t * 3.8) * 0.14, -0.04);

          fL.set(0.18, 0.075 + soleOff, -3.32);
          fR.set(0.44, 0.075 + soleOff, -3.60);
          solveCharacterLegs(burglar, -0.26, fL, fR, contactBurglar, 0.25);

          if (burglar.backRuler) burglar.backRuler.visible = false;
          activeRuler.visible = true;
          const rulerX = lerp(-0.18, -0.26, smoothstep(4.35, 4.95, t));
          activeRuler.position.set(rulerX, 0.095, -2.98);
          activeRuler.rotation.set(0, 0.26, 0);

          P.solveTwoBoneIK(burglar.armR, burglar.forearmR, 0.28, 0.28, new THREE.Vector3(rulerX + 0.20, 0.145, -2.96), new THREE.Vector3(0.45, 0.20, 0.90).normalize());
          P.solveTwoBoneIK(burglar.armL, burglar.forearmL, 0.28, 0.28, new THREE.Vector3(-0.04, 0.32, -3.64), new THREE.Vector3(0.35, 0.25, -0.85).normalize());
        }
      } else if (isBuyerMode) {
        // --- BUYER / REALTOR CHOREOGRAPHY (47.60s .. 58.37s) ---
        const breathB = Math.sin(t * 2.9) * 0.015;
        burglar.torso.scale.set(1 + breathB, 1 - breathB * 0.5, 1 + breathB);
        resetRigArms(burglar);
        const soleOff = 0.021;

        if (t < 54.45) {
          // Sunny Front Lawn: Handshake with Dad (49.4..50.6s) -> Smug Turn & Brass Key Lift (52.2..54.45s)!
          const turnToCam = smoothstep(50.90, 52.35, t);
          const bx = lerp(6.42, 6.32, turnToCam);
          const bz = 3.25;
          const bRot = lerp(1.52, 0.18, turnToCam);
          poseStandingChar(burglar, bx, bz, bRot, 0.02, contactBurglar, 0, 0, 1.0);
          burglar.headGroup.rotation.set(
            lerp(0.02, -0.05, turnToCam) + Math.sin(t * 2.4) * 0.03,
            Math.sin(t * 1.9) * 0.07,
            lerp(0, -0.06, smoothstep(52.2, 53.5, t))
          );

          // Facial acting: friendly realtor smile -> smug smirk -> cheeky wink!
          if ((t >= 49.0 && t < 49.12) || (t >= 52.85 && t < 52.97)) {
            burglar.headMat.map = buyerFaces.blink;
          } else if (t < 51.40) {
            burglar.headMat.map = buyerFaces.smile;
          } else if (t < 53.35) {
            burglar.headMat.map = buyerFaces.smug;
          } else {
            burglar.headMat.map = buyerFaces.wink;
          }

          if (t < 51.10) {
            // Handshake Arm IK with Exhausted Dad at shared palm point (6.94, 0.95, 3.28)!
            const hsBlend = smoothstep(49.15, 49.55, t) * (1.0 - smoothstep(50.55, 50.95, t));
            const pump = Math.sin((t - 49.4) * 11.5) * 0.045 * hsBlend;
            if (hsBlend > 0.02) {
              const hsTarget = new THREE.Vector3(lerp(bx + 0.25, 6.94, hsBlend), lerp(0.86, 0.95 + pump, hsBlend), lerp(bz + 0.12, 3.28, hsBlend));
              P.solveTwoBoneIK(burglar.armR, burglar.forearmR, 0.28, 0.28, hsTarget, new THREE.Vector3(0.2, -0.5, 0.85).normalize());
            } else {
              burglar.armR.rotation.x = -0.12; burglar.forearmR.rotation.x = -0.35;
            }
            burglar.armL.rotation.x = 0.08; burglar.forearmL.rotation.x = -0.45;
          } else {
            // Smug Brass Key Lift via Arm IK right into Shot 14 close-up target (6.28, 1.28, 3.55)!
            const lift = smoothstep(51.80, 53.20, t);
            const keyTarget = new THREE.Vector3(
              lerp(bx + 0.24, 6.28, lift),
              lerp(0.88, 1.28 + Math.sin(t * 3.8) * 0.022, lift),
              lerp(bz + 0.18, 3.55, lift)
            );
            P.solveTwoBoneIK(burglar.armR, burglar.forearmR, 0.28, 0.28, keyTarget, new THREE.Vector3(0.65, -0.35, 0.65).normalize());
            burglar.armL.rotation.x = -0.15; burglar.forearmL.rotation.x = -0.65;

            if (rooms.brassKey && t >= 51.80) {
              burglar.root.updateMatrixWorld(true);
              burglar.handR.getWorldPosition(_wPosA);
              _wPosA.y += 0.05;
              _eul.set(0.18, t * 4.8, 0.25);
              _wQ.setFromEuler(_eul);
              setObjectWorldPose(rooms.brassKey, _wPosA, _wQ);
            }
          }
          activeRuler.visible = false;
        } else {
          // 54.45..58.37s: FINAL HERO PUNCHLINE — Buyer lounging comfortably on Red Couch beside Cat twirling Brass Key + Yellow Ruler!
          const settle = smoothstep(54.45, 55.25, t);
          const bx = 0.85;
          const bz = -4.12;
          const by = -0.18 - Math.sin(t * 2.2) * 0.008;
          burglar.root.position.set(bx, by, bz);
          burglar.root.rotation.set(0, 0.04, 0);
          burglar.bodyPivot.rotation.set(-0.10, 0, Math.sin(t * 1.5) * 0.02);
          burglar.headGroup.rotation.set(
            Math.sin(t * 2.0) * 0.05,
            Math.sin(t * 1.3) * 0.14 - 0.05,
            Math.sin(t * 1.7) * 0.05
          );

          const bFL = new THREE.Vector3(bx - 0.13, 0.075 + soleOff, -3.74);
          const bFR = new THREE.Vector3(bx + 0.13, 0.075 + soleOff, -3.74);
          solveSeatedLegs(burglar, by, bFL, bFR, contactBurglar, 0.075, 0.34);

          // Twirling gleaming Brass Key in right hand via Arm IK!
          const twirlX = bx + 0.34 + Math.cos(t * 4.2) * 0.045;
          const twirlY = 1.06 + Math.sin(t * 4.2) * 0.045;
          const twirlZ = -3.70;
          P.solveTwoBoneIK(burglar.armR, burglar.forearmR, 0.28, 0.28, new THREE.Vector3(twirlX, twirlY, twirlZ), new THREE.Vector3(0.7, -0.35, 0.6).normalize());

          // Left arm resting relaxed along cushion beside yellow ruler!
          burglar.armL.rotation.x = -0.32; burglar.armL.rotation.z = 0.24;
          burglar.forearmL.rotation.x = -0.72;

          if (rooms.brassKey) {
            burglar.root.updateMatrixWorld(true);
            burglar.handR.getWorldPosition(_wPosA);
            _wPosA.y += 0.045;
            _eul.set(0.25, t * 6.2, Math.sin(t * 5.0) * 0.3);
            _wQ.setFromEuler(_eul);
            setObjectWorldPose(rooms.brassKey, _wPosA, _wQ);
          }

          // Yellow measuring ruler prominently visible on couch left cushion!
          activeRuler.visible = true;
          activeRuler.position.set(0.28, 0.405, -4.18);
          activeRuler.rotation.set(0, 0.35, 0);

          if ((t >= 55.65 && t < 55.78) || (t >= 57.65 && t < 57.77)) {
            burglar.headMat.map = buyerFaces.blink;
          } else if (t >= 56.35 && t < 57.45) {
            burglar.headMat.map = buyerFaces.wink;
          } else {
            burglar.headMat.map = settle > 0.2 ? buyerFaces.smug : buyerFaces.smile;
          }
        }
      } else {
        activeRuler.visible = false;
        contactBurglar.update(_vZero, 0, _vZero, 0, false);
      }

      // =======================================================================
      // CHARACTER 2: DAD (5.20..8.50s EXACT ORIGINAL! + 8.50..52.80s FULL STORY!)
      // =======================================================================
      const dadInSlippers = t >= 34.80 && t < 43.15;
      dad.footL.visible = !dadInSlippers;
      dad.footR.visible = !dadInSlippers;
      const dadVisible = (t >= 5.20 && t < 30.65) || (t >= 34.80 && t < 52.80);
      dad.root.visible = dadVisible;
      if (dadVisible) {
        const breathD = Math.sin(t * 2.8) * 0.016;
        dad.torso.scale.set(1 + breathD, 1 - breathD * 0.5, 1 + breathD);
        resetRigArms(dad);
        const soleOff = 0.021;

        if (t <= 8.50) {
          // --- EXACT UNTOUCHED 5.20s -> 8.50s MORNING DAD ---
          const dL = new THREE.Vector3(), dR = new THREE.Vector3();
          if (t < 5.95) {
            const w = smoothstep(5.20, 5.95, t);
            const ph = t * 7.5;
            const placeMug = smoothstep(5.52, 5.95, t);
            const dx = lerp(-0.30, -0.52, w);
            const dz = lerp(-3.60, -4.18, w);
            dad.root.position.set(dx, 0.075, dz);
            dad.root.rotation.set(0, lerp(0.15, -0.52 * placeMug, w), 0);
            dad.bodyPivot.rotation.set(0.05 + placeMug * 0.14, 0, 0);
            dad.headGroup.rotation.set(placeMug * 0.14, -0.22 * placeMug, 0);

            const walkAmp = 1.0 - placeMug;
            const liftL = Math.max(0, Math.sin(ph)) * 0.10 * walkAmp;
            const liftR = Math.max(0, Math.sin(ph + Math.PI)) * 0.10 * walkAmp;
            dL.set(dx - 0.11, 0.075 + soleOff + liftL, dz + Math.cos(ph) * 0.14 * walkAmp);
            dR.set(dx + 0.11, 0.075 + soleOff + liftR, dz + Math.cos(ph + Math.PI) * 0.14 * walkAmp);
            solveCharacterLegs(dad, 0.05, dL, dR, contactDad, 0.25);

            if (placeMug > 0.1) {
              _vPoleElbow.set(-0.4, -0.3, 0.6).normalize();
              P.solveTwoBoneIK(dad.armL, dad.forearmL, 0.28, 0.28, new THREE.Vector3(-0.84, 1.06, -4.47), _vPoleElbow);
            } else {
              dad.armL.rotation.x = -0.55; dad.forearmL.rotation.x = -1.05;
            }
            dad.armR.rotation.x = 0.12; dad.forearmR.rotation.x = -0.35;
            handMug.visible = placeMug < 0.85;
            tableMug.visible = placeMug >= 0.85;
            dad.headMat.map = placeMug > 0.5 ? dadFaces.glance : dadFaces.neutral;
          } else {
            const sitDown = smoothstep(5.95, 6.65, t);
            const bounce = Math.sin(clamp((t - 6.55) * 4.5, 0, Math.PI)) * 0.025;
            const dx = lerp(-0.52, 0.54, sitDown);
            const dz = lerp(-4.18, -4.12, sitDown);
            const dy = lerp(0.05, -0.18, sitDown) - bounce;
            dad.root.position.set(dx, dy, dz);
            dad.root.rotation.set(0, lerp(-0.35, 0.04, sitDown), 0);
            dad.bodyPivot.rotation.set(lerp(0.14, -0.08, sitDown), 0, 0);
            dad.headGroup.rotation.set(Math.sin(t * 2.2) * 0.06, Math.sin(t * 1.5) * 0.16, Math.sin(t * 1.8) * 0.05);

            dL.set(dx - 0.12, 0.075 + soleOff, lerp(-4.10, -3.76, sitDown));
            dR.set(dx + 0.12, 0.075 + soleOff, lerp(-4.10, -3.76, sitDown));
            dad.root.updateMatrixWorld(true);
            _vFwd.set(0, 0, 1).applyQuaternion(dad.root.quaternion).normalize();
            _vPoleKnee.copy(_vFwd).add(new THREE.Vector3(0, 0.72 * sitDown + 0.22, 0)).normalize();
            P.autoSeatPelvis(dad, dy, dL, dR, 0.34, 0.34);
            P.solveTwoBoneIK(dad.legL, dad.shinL, 0.34, 0.34, dL, _vPoleKnee);
            P.solveTwoBoneIK(dad.legR, dad.shinR, 0.34, 0.34, dR, _vPoleKnee);
            P.keepFootLevel(dad.footL, dad.shinL, dad.root);
            P.keepFootLevel(dad.footR, dad.shinR, dad.root);
            contactDad.update(dL, 0.075, dR, 0.075, true);

            dad.armL.rotation.x = lerp(-0.55, -0.42, sitDown);
            dad.forearmL.rotation.x = lerp(-0.45, -0.78, sitDown);
            dad.armR.rotation.x = lerp(0.10, -0.42, sitDown);
            dad.forearmR.rotation.x = lerp(-0.35, -0.78, sitDown);
            handMug.visible = false;
            tableMug.visible = true;

            if ((t >= 6.95 && t < 7.08) || (t >= 7.85 && t < 7.97)) {
              dad.headMat.map = dadFaces.blink;
            } else if (t < 6.80) {
              dad.headMat.map = dadFaces.happy;
            } else if (t < 7.45) {
              dad.headMat.map = dadFaces.glance;
            } else if (t < 8.10) {
              dad.headMat.map = dadFaces.chill;
            } else {
              dad.headMat.map = dadFaces.happy;
            }
          }
        } else if (t < 15.10) {
          // --- BEAT 2: KITCHEN FRIDGE PANIC (8.5..13.6s) & CALLING POLICE ON PHONE HANDSET (13.6..15.1s) ---
          handMug.visible = false;
          tableMug.visible = true;
          const callPhase = smoothstep(13.55, 14.05, t);
          const dx = lerp(-7.10, -6.92, callPhase);
          const dz = lerp(-3.78, -4.12, callPhase);
          const dRot = lerp(lerp(-0.95, -0.22, smoothstep(9.4, 12.2, t)), -0.38, callPhase);
          const stepAmp = Math.sin(callPhase * Math.PI);
          poseStandingChar(dad, dx, dz, dRot, 0.06 + Math.sin(t * 5.0) * 0.02, contactDad, stepAmp * 0.7, t * 9.5, 1.0);

          if ((t >= 10.75 && t < 10.88) || (t >= 12.60 && t < 12.72)) {
            dad.headMat.map = dadFaces.blink;
          } else if (t < 10.2) {
            dad.headMat.map = dadFaces.shocked;
          } else {
            dad.headMat.map = dadFaces.panic;
          }

          if (t < 13.75) {
            // Scratching head frantically in disbelief via 2-Bone Arm IK!
            const scratch = Math.sin(t * 14.0) * 0.035;
            dad.headGroup.rotation.set(0.05, Math.sin(t * 3.8) * 0.24, Math.sin(t * 7.0) * 0.06);
            dad.root.updateMatrixWorld(true);
            dad.head.getWorldPosition(_wPosA);
            const tL = new THREE.Vector3(_wPosA.x - 0.34, _wPosA.y + 0.12 + scratch, _wPosA.z + 0.10);
            const tR = new THREE.Vector3(_wPosA.x + 0.34, _wPosA.y + 0.12 - scratch, _wPosA.z + 0.10);
            P.solveTwoBoneIK(dad.armL, dad.forearmL, 0.28, 0.28, tL, new THREE.Vector3(-0.75, 0.1, 0.65).normalize());
            P.solveTwoBoneIK(dad.armR, dad.forearmR, 0.28, 0.28, tR, new THREE.Vector3(0.75, 0.1, 0.65).normalize());
          } else {
            // Grabbing & holding red retro phoneHandset to ear via Arm IK!
            const grabU = smoothstep(13.75, 14.18, t);
            dad.headGroup.rotation.set(0.04, -0.18 + Math.sin(t * 8.0) * 0.06, 0.08);
            dad.root.updateMatrixWorld(true);
            dad.head.getWorldPosition(_wPosA);
            const earPos = new THREE.Vector3(_wPosA.x + 0.34, _wPosA.y - 0.02, _wPosA.z + 0.14);
            P.solveTwoBoneIK(dad.armR, dad.forearmR, 0.28, 0.28, earPos, new THREE.Vector3(0.8, -0.2, 0.6).normalize());
            dad.armL.rotation.x = -0.42 + Math.sin(t * 9.0) * 0.15; dad.forearmL.rotation.x = -0.92;

            if (rooms.phoneHandset) {
              dad.root.updateMatrixWorld(true);
              dad.handR.getWorldPosition(_wPosB);
              if (restTransforms.phoneHandset && grabU < 1.0) {
                _wPosB.lerpVectors(restTransforms.phoneHandset.pos, _wPosB, grabU);
              }
              _eul.set(0.15, dRot + 0.3, Math.PI * 0.52);
              _wQ.setFromEuler(_eul);
              setObjectWorldPose(rooms.phoneHandset, _wPosB, _wQ);
            }
          }
        } else if (t < 23.20) {
          // --- BEAT 3: LIVING ROOM — WORRIED DAD EXPLAINING TO OFFICER ---
          handMug.visible = false;
          poseStandingChar(dad, -2.75, -3.48, 1.28, 0.05, contactDad, 0, 0, 1.0);
          const deflated = smoothstep(20.6, 22.0, t);
          dad.bodyPivot.rotation.x = lerp(0.06, 0.18, deflated);
          dad.headGroup.rotation.set(lerp(0.02, 0.22, deflated), Math.sin(t * 3.0) * 0.14, 0);
          dad.headMat.map = (t >= 18.8 && t < 18.92) ? dadFaces.blink : (deflated > 0.5 ? dadFaces.tired : dadFaces.panic);

          // Helpless pointing/pleading gestures while explaining -> arms drop deflated as Officer laughs away!
          const gWave = Math.sin(t * 6.5) * 0.18 * (1.0 - deflated);
          dad.armR.rotation.x = lerp(-0.68 + gWave, -0.05, deflated);
          dad.forearmR.rotation.x = lerp(-0.65, -0.25, deflated);
          dad.armL.rotation.x = lerp(-0.55 - gWave * 0.7, -0.05, deflated);
          dad.forearmL.rotation.x = lerp(-0.75, -0.25, deflated);
        } else if (t < 25.40) {
          // --- BEAT 4: NIGHT LOCK-UP AT RED FRONT DOOR #27 (3/4 view on porch deck y=0.24, door unobstructed!) ---
          handMug.visible = false;
          poseStandingChar(dad, 6.78, 0.92, 1.05, 0.06, contactDad, 0, 0, 1.0);
          dad.headGroup.rotation.set(0.05, -0.18 + Math.sin(t * 4.2) * 0.16, 0);
          dad.headMat.map = dadFaces.panic;

          // Arm IK reaching cleanly toward gleaming doorBolt & padlocks without blocking Red Door #27!
          const lockU = smoothstep(23.55, 24.45, t);
          const boltTarget = new THREE.Vector3(7.32, 1.24 + Math.sin(t * 10.0) * 0.025 * lockU, 0.42);
          P.solveTwoBoneIK(dad.armR, dad.forearmR, 0.28, 0.28, boltTarget, new THREE.Vector3(0.3, -0.5, 0.8).normalize());
          dad.armL.rotation.x = -0.35; dad.forearmL.rotation.x = -0.80;
        } else if (t < 30.65) {
          // --- BEAT 5: MASTER BEDROOM — STARTLED DAD IN SLIDING BED (flush on mattress y=0.635!) ---
          handMug.visible = false;
          const wakeUp = smoothstep(26.4, 27.6, t);
          const dx = bedX - 0.38;
          const dz = -9.05;
          const bedSeatY = -0.04; // hip at local 0.68 -> world y=0.64 flush on mattress top (0.635) under bedCovers!
          dad.root.position.set(dx, bedSeatY, dz);
          dad.root.rotation.set(0, lerp(0.08, -0.55, smoothstep(28.0, 29.6, t)), 0);
          dad.bodyPivot.rotation.set(lerp(-0.35, 0.14, wakeUp), 0, 0);
          dad.headGroup.rotation.set(lerp(-0.15, 0.08, wakeUp), lerp(0.1, -0.38, smoothstep(28.0, 29.5, t)), 0);

          // Legs extended horizontally under bedCovers
          dad.legL.quaternion.identity(); dad.legR.quaternion.identity();
          dad.shinL.quaternion.identity(); dad.shinR.quaternion.identity();
          dad.legL.rotation.x = -Math.PI * 0.48; dad.shinL.rotation.x = 0.08;
          dad.legR.rotation.x = -Math.PI * 0.48; dad.shinR.rotation.x = 0.08;
          contactDad.update(_vZero, 0, _vZero, 0, false);

          // Bracing hand against left wall (-4.32) as bed presses flush against it!
          const wallBrace = smoothstep(28.6, 29.8, t);
          if (wallBrace > 0.1) {
            P.solveTwoBoneIK(dad.armL, dad.forearmL, 0.28, 0.28, new THREE.Vector3(-4.32, 1.12, -8.65), new THREE.Vector3(-0.3, -0.5, 0.8).normalize());
          } else {
            dad.armL.rotation.x = -0.55; dad.forearmL.rotation.x = -0.85;
          }
          dad.armR.rotation.x = -0.52; dad.forearmR.rotation.x = -0.95;

          if (t >= 27.2 && t < 27.32) dad.headMat.map = dadFaces.blink;
          else if (t < 27.5) dad.headMat.map = dadFaces.sleepy;
          else dad.headMat.map = dadFaces.shocked;
        } else if (t < 43.15) {
          // --- BEAT 7A & 7B: DAD BAT CAMP (34.8..40.2s) & MORNING 1" SHIFT LEAVING SLIPPERS (40.2..43.15s) ---
          handMug.visible = false;
          // Seated on LEFT cushion so Dad & couch left leg match Shot 10 & 11 exact camera targets!
          const dx = couch.position.x - 0.85; // 0.80 - 0.85 = -0.05 -> creeps to 0.52 - 0.85 = -0.33!
          const dz = -4.12;
          const dy = -0.18;
          const nodOff = smoothstep(37.4, 39.2, t) * (1.0 - smoothstep(41.4, 41.95, t));
          const joltWake = smoothstep(41.4, 42.1, t);

          dad.root.position.set(dx, dy, dz);
          dad.root.rotation.set(0, 0.04, 0);
          dad.bodyPivot.rotation.set(lerp(-0.04, 0.14, nodOff) - joltWake * 0.08, 0, Math.sin(t * 1.4) * 0.04 * nodOff);
          dad.headGroup.rotation.set(
            lerp(0.02, 0.34, nodOff) + lerp(0, 0.28, joltWake), // snaps looking DOWN at slippers gap!
            (1.0 - nodOff) * (1.0 - joltWake) * Math.sin(t * 2.4) * 0.36 + joltWake * 0.16,
            Math.sin(t * 1.5) * 0.10 * nodOff
          );

          // Both feet ride WITH the couch so they creep cleanly left of stationary blue slippers!
          const dFL = new THREE.Vector3(dx - 0.12, 0.075 + soleOff, -3.72);
          const dFR = new THREE.Vector3(dx + 0.12, 0.075 + soleOff, -3.72);
          solveSeatedLegs(dad, dy, dFL, dFR, contactDad, 0.075, 0.34);

          // 2-HAND BASEBALL BAT IK!
          const batHoldY = lerp(0.92, 0.78, nodOff) + joltWake * 0.12;
          const gripR = new THREE.Vector3(dx + 0.15, batHoldY, -3.74);
          const gripL = new THREE.Vector3(dx - 0.03, batHoldY + 0.10, -3.72);
          P.solveTwoBoneIK(dad.armR, dad.forearmR, 0.28, 0.28, gripR, new THREE.Vector3(0.65, -0.4, 0.65).normalize());
          P.solveTwoBoneIK(dad.armL, dad.forearmL, 0.28, 0.28, gripL, new THREE.Vector3(-0.65, -0.4, 0.65).normalize());

          if (rooms.baseballBat) {
            dad.root.updateMatrixWorld(true);
            dad.handR.getWorldPosition(_wPosA);
            dad.handL.getWorldPosition(_wPosB);
            _wDir.copy(_wPosB).sub(_wPosA).normalize();
            _wQ.setFromUnitVectors(_wUp, _wDir);
            _wPosA.addScaledVector(_wDir, -0.06); // pommel slightly below right hand
            setObjectWorldPose(rooms.baseballBat, _wPosA, _wQ);
          }

          if (t >= 36.2 && t < 36.32) dad.headMat.map = dadFaces.blink;
          else if (t < 37.4) dad.headMat.map = (Math.floor(t * 1.2) % 2 === 0) ? dadFaces.glance : dadFaces.neutral;
          else if (t < 41.55) dad.headMat.map = (t >= 38.8 && t < 40.6) ? dadFaces.blink : dadFaces.sleepy;
          else dad.headMat.map = dadFaces.shocked;
        } else if (t < 47.60) {
          // --- BEAT 7C: END OF MONTH — COUCH MID-ROOM MELTDOWN (43.15..47.60s) ---
          handMug.visible = false;
          poseStandingChar(dad, -0.22, -3.15, -0.95, 0.08, contactDad, 0, 0, 1.0);
          dad.headGroup.rotation.set(0.05, Math.sin(t * 5.0) * 0.25, Math.sin(t * 6.5) * 0.06);
          dad.headMat.map = (t >= 45.2 && t < 45.32) ? dadFaces.blink : dadFaces.panic;

          // Left hand thrown up exasperated at couch; right hand holding baseball bat lowered!
          dad.armL.rotation.x = -1.65 + Math.sin(t * 7.0) * 0.16; dad.forearmL.rotation.x = -0.35;
          dad.armR.rotation.x = -0.25; dad.forearmR.rotation.x = -0.35;
          if (rooms.baseballBat) {
            dad.root.updateMatrixWorld(true);
            dad.handR.getWorldPosition(_wPosA);
            _wDir.set(-0.25, -0.92, 0.28).normalize();
            _wQ.setFromUnitVectors(_wUp, _wDir);
            setObjectWorldPose(rooms.baseballBat, _wPosA, _wQ);
          }
        } else {
          // --- BEAT 8A: SUNNY FRONT LAWN SALE — EXHAUSTED DAD HANDSHAKE (47.60..52.80s) ---
          handMug.visible = false;
          const walkOff = smoothstep(50.95, 52.70, t);
          const dx = lerp(7.46, 8.95, walkOff);
          const dz = lerp(3.25, 3.40, walkOff);
          const dRot = lerp(-1.52, 1.35, smoothstep(50.95, 51.50, t));
          poseStandingChar(dad, dx, dz, dRot, 0.10, contactDad, Math.sin(walkOff * Math.PI) * 0.85, t * 7.5, 1.0);
          dad.headGroup.rotation.set(0.10, Math.sin(t * 2.0) * 0.08, 0);
          dad.headMat.map = (t >= 49.8 && t < 49.92) ? dadFaces.blink : dadFaces.tired;

          const hsBlend = smoothstep(49.15, 49.55, t) * (1.0 - smoothstep(50.55, 50.95, t));
          const pump = Math.sin((t - 49.4) * 11.5) * 0.045 * hsBlend;
          if (hsBlend > 0.02) {
            const hsTarget = new THREE.Vector3(lerp(dx - 0.24, 6.94, hsBlend), lerp(0.86, 0.95 + pump, hsBlend), lerp(dz + 0.10, 3.28, hsBlend));
            P.solveTwoBoneIK(dad.armR, dad.forearmR, 0.28, 0.28, hsTarget, new THREE.Vector3(-0.2, -0.5, 0.85).normalize());
          } else {
            dad.armR.rotation.x = 0.08 + Math.sin(t * 7.5) * 0.25 * walkOff; dad.forearmR.rotation.x = -0.25;
          }
          dad.armL.rotation.x = 0.08 - Math.sin(t * 7.5) * 0.25 * walkOff; dad.forearmL.rotation.x = -0.25;
        }
      } else {
        contactDad.update(_vZero, 0, _vZero, 0, false);
      }

      // =======================================================================
      // CHARACTER 3: POLICE OFFICER (15.05s .. 23.40s)
      // =======================================================================
      officer.root.visible = t >= 15.05 && t <= 23.40;
      if (officer.root.visible) {
        const breathO = Math.sin(t * 3.1) * 0.015;
        officer.torso.scale.set(1 + breathO, 1 - breathO * 0.5, 1 + breathO);
        resetRigArms(officer);

        if (t < 16.95) {
          // Inspecting Red Couch left armrest & front leg closely via Arm IK!
          const inspectU = smoothstep(15.10, 15.65, t);
          poseStandingChar(officer, -0.88, -3.65, 2.55, lerp(0.10, 0.44, inspectU), contactOfficer, 0, 0, 1.0);
          officer.headGroup.rotation.set(0.18, Math.sin(t * 3.2) * 0.14, 0);
          officer.headMat.map = (t >= 16.05 && t < 16.17) ? officerFaces.blink : officerFaces.serious;

          // Touch near left armrest of Red Couch cleanly via Arm IK!
          const armTouch = new THREE.Vector3(-0.50, 0.56, -4.06);
          P.solveTwoBoneIK(officer.armR, officer.forearmR, 0.28, 0.28, armTouch, new THREE.Vector3(0.4, 0.2, 0.85).normalize());
          officer.armL.rotation.x = -0.35; officer.forearmL.rotation.x = -0.75;
        } else if (t < 21.10) {
          // Straightens up, steps slightly left & gestures/chuckles skeptically at worried Dad!
          const riseU = smoothstep(16.95, 17.65, t);
          const ox = lerp(-0.88, -1.62, riseU);
          const oz = lerp(-3.65, -3.52, riseU);
          const oRot = lerp(2.55, -1.25, riseU);
          const stepA = Math.sin(riseU * Math.PI);
          const laughShake = smoothstep(19.6, 21.1, t) * Math.sin(t * 16.0) * 0.06;
          poseStandingChar(officer, ox, oz, oRot, lerp(0.44, -0.04, riseU) + laughShake, contactOfficer, stepA * 0.7, t * 8.0, 1.0);
          officer.headGroup.rotation.set(lerp(0.18, -0.10, smoothstep(19.5, 21.0, t)) + laughShake, Math.sin(t * 2.8) * 0.12, laughShake);

          // Expressive "one inch" pinching hand gesture + belt hand!
          const talkWave = Math.sin(t * 7.2) * 0.18;
          officer.armR.rotation.x = -0.82 + talkWave; officer.forearmR.rotation.x = -0.85;
          officer.armL.rotation.x = -0.38 - talkWave * 0.5; officer.forearmL.rotation.x = -0.92;

          if (t >= 18.05 && t < 18.17) officer.headMat.map = officerFaces.blink;
          else if (t < 18.50) officer.headMat.map = officerFaces.squint;
          else if (t < 20.15) officer.headMat.map = officerFaces.chuckle;
          else officer.headMat.map = officerFaces.laugh;
        } else {
          // Laughing smoothly through portals: Living Room doorway (3.2,-2.5) -> Foyer (7.4,-1.2) -> open Red Front Door (7.4,+1.8) -> Cruiser (10.2,4.45)!
          let ox, oz, oRot;
          if (t < 21.65) {
            const u = smoothstep(21.10, 21.65, t);
            ox = lerp(-1.62, 3.20, u);
            oz = lerp(-3.52, -2.50, u);
            oRot = lerp(-1.25, 1.38, smoothstep(21.10, 21.35, t));
          } else if (t < 22.15) {
            const u = smoothstep(21.65, 22.15, t);
            ox = lerp(3.20, 7.40, u);
            oz = lerp(-2.50, -1.20, u);
            oRot = lerp(1.38, 0.42, u);
          } else if (t < 22.65) {
            const u = smoothstep(22.15, 22.65, t);
            ox = 7.40;
            oz = lerp(-1.20, 1.80, u);
            oRot = lerp(0.42, 0.06, u);
          } else {
            const u = smoothstep(22.65, 23.25, t);
            ox = lerp(7.40, 10.20, u);
            oz = lerp(1.80, 4.45, u);
            oRot = lerp(0.06, 0.78, u);
          }
          const laughBob = Math.sin(t * 15.0) * 0.06;
          poseStandingChar(officer, ox, oz, oRot, -0.06 + laughBob, contactOfficer, 1.0, t * 9.5, 1.0);
          officer.headGroup.rotation.set(-0.22 + laughBob, Math.sin(t * 5.0) * 0.18, laughBob * 0.8);
          officer.headMat.map = officerFaces.laugh;

          // Swinging arms + hand slapping/waving as he laughs away!
          const ph = t * 9.5;
          officer.armL.rotation.x = Math.sin(ph) * 0.48 - 0.15; officer.forearmL.rotation.x = -0.55;
          officer.armR.rotation.x = -0.75 + Math.sin(t * 12.0) * 0.25; officer.forearmR.rotation.x = -0.85;
        }
      } else {
        contactOfficer.update(_vZero, 0, _vZero, 0, false);
      }

      // =======================================================================
      // CHARACTER 4: MOM (23.20..30.65s, 43.15..52.80s)
      // =======================================================================
      const momVisible = (t >= 23.20 && t < 30.65) || (t >= 43.15 && t < 52.80);
      mom.root.visible = momVisible;
      if (momVisible) {
        const breathM = Math.sin(t * 3.0) * 0.015;
        mom.torso.scale.set(1 + breathM, 1 - breathM * 0.5, 1 + breathM);
        resetRigArms(mom);

        if (t < 25.40) {
          // Night Lock-Up beside Dad at Red Front Door #27 (3/4 view on porch deck y=0.24!)
          poseStandingChar(mom, 8.15, 0.92, -0.95, 0.04, contactMom, 0, 0, 1.0);
          mom.headGroup.rotation.set(0.02, Math.sin(t * 3.2) * 0.25, 0);
          mom.headMat.map = (t >= 24.4 && t < 24.52) ? momFaces.blink : momFaces.worried;
          mom.armL.rotation.x = -0.68; mom.forearmL.rotation.x = -1.15;
          mom.armR.rotation.x = -0.68; mom.forearmR.rotation.x = -1.15;
        } else if (t < 30.65) {
          // Master Bedroom: sitting up startled beside Dad flush on mattress under bedCovers!
          const wakeU = smoothstep(26.6, 27.9, t);
          mom.root.position.set(bedX + 0.38, -0.04, -9.05);
          mom.root.rotation.set(0, lerp(-0.10, -0.36, smoothstep(28.0, 29.6, t)), 0);
          mom.bodyPivot.rotation.set(lerp(-0.32, 0.12, wakeU), 0, 0);
          mom.headGroup.rotation.set(lerp(-0.12, 0.06, wakeU), -0.25 * wakeU, 0);
          mom.legL.quaternion.identity(); mom.legR.quaternion.identity();
          mom.shinL.quaternion.identity(); mom.shinR.quaternion.identity();
          mom.legL.rotation.x = -Math.PI * 0.48; mom.shinL.rotation.x = 0.08;
          mom.legR.rotation.x = -Math.PI * 0.48; mom.shinR.rotation.x = 0.08;
          contactMom.update(_vZero, 0, _vZero, 0, false);

          mom.armL.rotation.x = -0.78; mom.forearmL.rotation.x = -1.20;
          mom.armR.rotation.x = -0.78; mom.forearmR.rotation.x = -1.20;
          mom.headMat.map = (t >= 28.5 && t < 28.62) ? momFaces.blink : (t < 27.6 ? momFaces.worried : momFaces.startled);
        } else if (t < 47.60) {
          // Mid-room couch meltdown (43.15..47.60s)
          poseStandingChar(mom, -3.05, -3.20, 0.72, 0.06, contactMom, 0, 0, 1.0);
          mom.headGroup.rotation.set(0.04, Math.sin(t * 4.2) * 0.22, Math.sin(t * 5.0) * 0.05);
          mom.headMat.map = (t >= 45.8 && t < 45.92) ? momFaces.blink : momFaces.startled;
          // Hands pressed to cheeks in disbelief!
          mom.root.updateMatrixWorld(true);
          mom.head.getWorldPosition(_wPosA);
          P.solveTwoBoneIK(mom.armL, mom.forearmL, 0.28, 0.28, new THREE.Vector3(_wPosA.x - 0.28, _wPosA.y - 0.08, _wPosA.z + 0.16), new THREE.Vector3(-0.6, -0.4, 0.7).normalize());
          P.solveTwoBoneIK(mom.armR, mom.forearmR, 0.28, 0.28, new THREE.Vector3(_wPosA.x + 0.28, _wPosA.y - 0.08, _wPosA.z + 0.16), new THREE.Vector3(0.6, -0.4, 0.7).normalize());
        } else {
          // Sunny Front Lawn behind Dad during House Sale -> walking off
          const walkOff = smoothstep(50.95, 52.70, t);
          poseStandingChar(mom, lerp(8.35, 9.65, walkOff), lerp(2.85, 3.10, walkOff), lerp(-0.85, 1.30, smoothstep(50.95, 51.5, t)), 0.04, contactMom, Math.sin(walkOff * Math.PI) * 0.85, t * 7.8 + 1.0, 1.0);
          mom.headGroup.rotation.set(0.02, Math.sin(t * 2.2) * 0.12, 0);
          mom.headMat.map = momFaces.worried;
          mom.armL.rotation.x = -0.42; mom.forearmL.rotation.x = -0.85;
          mom.armR.rotation.x = -0.42; mom.forearmR.rotation.x = -0.85;
        }
      } else {
        contactMom.update(_vZero, 0, _vZero, 0, false);
      }

      // =======================================================================
      // CHARACTER 5: DAUGHTER (30.55..35.30s 3:00 AM NURSERY, 43.15..52.80s)
      // =======================================================================
      const daughterVisible = (t >= 30.55 && t <= 35.30) || (t >= 43.15 && t < 52.80);
      daughter.root.visible = daughterVisible;
      if (daughterVisible) {
        const breathK = Math.sin(t * 3.6) * 0.014;
        daughter.torso.scale.set(1 + breathK, 1 - breathK * 0.5, 1 + breathK);
        resetRigArms(daughter);

        if (t <= 35.30) {
          // 3:00 AM Dark Nursery: Peeking wide-eyed over kidBed quilt (flush on mattress y=0.595!)
          const shiver = (t >= 32.2 && t <= 34.8) ? Math.sin(t * 24.0) * 0.018 : 0;
          const peekUp = smoothstep(31.2, 32.5, t);
          daughter.root.position.set(2.45 + shiver, 0.08 + peekUp * 0.06, -8.85);
          daughter.root.rotation.set(0, -0.34, 0);
          daughter.bodyPivot.rotation.set(lerp(0.04, 0.16, peekUp), 0, shiver * 1.4);
          daughter.headGroup.rotation.set(
            lerp(-0.04, 0.14, smoothstep(32.5, 33.8, t)),
            lerp(-0.15, -0.32, smoothstep(32.2, 34.0, t)),
            shiver * 2.0
          );
          daughter.legL.quaternion.identity(); daughter.legR.quaternion.identity();
          daughter.shinL.quaternion.identity(); daughter.shinR.quaternion.identity();
          daughter.legL.rotation.x = -Math.PI * 0.48; daughter.shinL.rotation.x = 0.08;
          daughter.legR.rotation.x = -Math.PI * 0.48; daughter.shinR.rotation.x = 0.08;
          contactDaughter.update(_vZero, 0, _vZero, 0, false);

          // Tiny hands gripping top edge of polka-dot quilt under chin!
          daughter.armL.rotation.x = -0.85; daughter.forearmL.rotation.x = -1.25;
          daughter.armR.rotation.x = -0.85; daughter.forearmR.rotation.x = -1.25;

          if (t >= 31.65 && t < 31.76) daughter.headMat.map = daughterFaces.blink;
          else if (t < 32.35) daughter.headMat.map = daughterFaces.wide;
          else daughter.headMat.map = daughterFaces.scared;
        } else if (t < 47.60) {
          // Living Room mid-room couch shock (grounded cleanly with scaled leg IK!)
          poseStandingChar(daughter, -2.05, -2.50, 0.35, 0.05, contactDaughter, 0, 0, DAUGHTER_SCALE);
          daughter.headGroup.rotation.set(0.05, Math.sin(t * 3.8) * 0.24, 0);
          daughter.headMat.map = (t >= 44.8 && t < 44.92) ? daughterFaces.blink : daughterFaces.scared;
          daughter.armL.rotation.x = -0.62; daughter.forearmL.rotation.x = -1.10;
          daughter.armR.rotation.x = -0.62; daughter.forearmR.rotation.x = -1.10;
        } else {
          // Front Lawn with family during sale -> walking away
          const walkOff = smoothstep(50.95, 52.70, t);
          poseStandingChar(daughter, lerp(7.95, 9.20, walkOff), lerp(2.65, 2.95, walkOff), lerp(-0.55, 1.30, smoothstep(50.95, 51.5, t)), 0.03, contactDaughter, Math.sin(walkOff * Math.PI) * 0.9, t * 9.2, DAUGHTER_SCALE);
          daughter.headGroup.rotation.set(0.02, Math.sin(t * 2.5) * 0.14, 0);
          daughter.headMat.map = daughterFaces.wide;
          daughter.armL.rotation.x = -0.20 + Math.sin(t * 9.2) * 0.35 * walkOff; daughter.forearmL.rotation.x = -0.45;
          daughter.armR.rotation.x = -0.20 - Math.sin(t * 9.2) * 0.35 * walkOff; daughter.forearmR.rotation.x = -0.45;
        }
      } else {
        contactDaughter.update(_vZero, 0, _vZero, 0, false);
      }

      // =======================================================================
      // CHARACTER 6: SHARED ORANGE TABBY CAT (5.20..8.50s EXACT + MULTI-ROOM!)
      // =======================================================================
      const catActive = (t >= 5.20 && t < 23.20) || (t >= 30.60 && t < 47.60) || (t >= 54.45);
      cat.visible = catActive;
      if (catActive) {
        if (t <= 8.50) {
          // EXACT UNTOUCHED 5.20..8.50s CAT
          cat.position.set(-0.92, 0.08, -3.75);
          cat.rotation.y = 0.22;
          if ((t >= 6.18 && t < 6.32) || (t >= 7.08 && t < 7.20)) {
            catHeadMat.map = catFaces.blink;
          } else if (t < 6.55) {
            catHeadMat.map = catFaces.normal;
          } else if (t < 7.35) {
            catHeadMat.map = catFaces.side;
          } else {
            catHeadMat.map = catFaces.sus;
          }
          catHeadGroup.rotation.set(
            Math.sin(t * 2.1) * 0.04,
            lerp(0.18, -0.12, smoothstep(6.4, 7.6, t)) + Math.sin(t * 1.4) * 0.06,
            Math.sin(t * 2.2) * 0.05
          );
          const earTwitch = Math.pow(Math.max(0, Math.sin(t * 6.5)), 8) * 0.22;
          catEarL.rotation.z = 0.22 + earTwitch;
          catEarR.rotation.z = -0.22 - earTwitch * 0.6;
          catTail.rotation.x = Math.sin(t * 3.8) * 0.18;
        } else {
          // Multi-room grounded cat across Kitchen, Living Room, Hallway Sentry & Final Couch!
          let cx = -0.92, cy = 0.08, cz = -3.75, cRot = 0.22;
          let cFace = catFaces.sus;
          let tailSpd = 3.8;

          if (t < 10.60) {
            // Still in Living Room until camera has whipped cleanly into Kitchen
            cx = -0.92; cy = 0.08; cz = -3.75; cRot = 0.22;
          } else if (t < 15.10) {
            // Kitchen tiles watching Dad panic & Fridge block door!
            cx = -7.85; cy = 0.075; cz = -3.18; cRot = 0.65;
            cFace = (t >= 12.2 && t < 12.34) ? catFaces.blink : (t < 13.4 ? catFaces.side : catFaces.sus);
          } else if (t < 23.20) {
            // Living Room rug judging the Officer
            cx = -1.65; cy = 0.08; cz = -3.10; cRot = 0.45;
            cFace = (t >= 17.8 && t < 17.92) ? catFaces.blink : catFaces.sus;
          } else if (t < 35.30) {
            // Hallway Sentry at x=1.5, z=-5.4 listening to 3:00 AM scraping!
            cx = 1.50; cy = 0.075; cz = -5.40; cRot = -0.42;
            cFace = (t >= 32.5 && t < 34.4) ? catFaces.side : catFaces.sus;
            tailSpd = 7.2;
          } else if (t < 43.15) {
            // Living Room watching Dad bat camp & 1" couch creep!
            cx = -0.98; cy = 0.08; cz = -3.38; cRot = 0.45;
            cFace = (t >= 41.0) ? catFaces.side : catFaces.normal;
          } else if (t < 47.60) {
            // Living Room watching mid-room couch chaos
            cx = -0.95; cy = 0.08; cz = -2.55; cRot = -0.45;
            cFace = catFaces.sus;
          } else {
            // Final Hero Punchline (54.45..58.37s) sitting happily right beside Buyer on Red Couch!
            cx = 0.22; cy = 0.08; cz = -3.72; cRot = 0.35;
            cFace = (t >= 56.1 && t < 56.24) ? catFaces.blink : (t < 57.0 ? catFaces.normal : catFaces.sus);
          }

          cat.position.set(cx, cy, cz);
          cat.rotation.y = cRot;
          catHeadMat.map = cFace;
          catHeadGroup.rotation.set(
            Math.sin(t * 2.2) * 0.05,
            Math.sin(t * 1.7) * 0.16,
            Math.sin(t * 2.3) * 0.05
          );
          const earTwitch = Math.pow(Math.max(0, Math.sin(t * (tailSpd + 2.5))), 8) * 0.24;
          catEarL.rotation.z = 0.22 + earTwitch;
          catEarR.rotation.z = -0.22 - earTwitch * 0.6;
          catTail.rotation.x = Math.sin(t * tailSpd) * 0.22;
        }
      }
    }

    return { group, rooms, burglar, dad, officer, mom, daughter, cat, couch, update };
  }

  window.BURGLAR_RICKSCLIP = { buildBurglarWorld };
})();
