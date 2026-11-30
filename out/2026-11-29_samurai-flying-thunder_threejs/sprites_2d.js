// RicksClips3000 Opsi 1 — 2D Hand-Drawn Frame-by-Frame Flipbook Characters (12fps "on twos")
// Mounted cleanly inside the 3D PBR Three.js World (Paper-Mario / Spider-Verse / RicksClips 2.5D Hybrid)
// Features: Organic variable-weight brush ink lines, curved rubber-hose limbs + feet, smear arcs, warm/cool spherical shading!

(function () {
  const INK = '#161214';

  function make2DPlane(width, height, canvasW = 512, canvasH = 704) {
    const canvas = document.createElement('canvas');
    canvas.width = canvasW;
    canvas.height = canvasH;
    const ctx = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;

    // MeshBasicMaterial keeps crisp hand-drawn 2D colors & ink lines immune to ugly 3D sphere shading seams;
    // warm/cool environmental lighting is painted directly onto the 2D character per shot!
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      alphaTest: 0.04,
      side: THREE.DoubleSide,
      depthWrite: true
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
    mesh.position.y = height * 0.5;

    const root = new THREE.Group();
    root.add(mesh);

    // Soft grounded contact shadow oval beneath feet
    const shCanvas = document.createElement('canvas');
    shCanvas.width = 128; shCanvas.height = 128;
    const sctx = shCanvas.getContext('2d');
    const sg = sctx.createRadialGradient(64, 64, 8, 64, 64, 58);
    sg.addColorStop(0, 'rgba(10, 8, 12, 0.48)');
    sg.addColorStop(1, 'rgba(10, 8, 12, 0.0)');
    sctx.fillStyle = sg;
    sctx.fillRect(0, 0, 128, 128);
    const shTex = new THREE.CanvasTexture(shCanvas);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(width * 0.72, width * 0.36),
      new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.022;
    root.add(shadow);

    return { root, mesh, shadow, canvas, ctx, tex, lastKey: '' };
  }

  // Helper: Draw smooth curved rubber-hose limb with optional little stick foot
  function drawRubberLimb(ctx, x0, y0, cx, cy, x1, y1, lw = 11, footDir = 0) {
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();
    if (footDir !== 0) {
      // Cute horizontal cartoon stick foot!
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1 + footDir * 24, y1 + 4);
      ctx.stroke();
    } else {
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(x1, y1, lw * 0.72, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // Helper: Tapered brush-stroke eyebrow
  function drawWedgeBrow(ctx, x1, y1, x2, y2, thick = 11) {
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.moveTo(x1 + nx * thick * 0.55, y1 + ny * thick * 0.55);
    ctx.lineTo(x2 + nx * thick * 0.18, y2 + ny * thick * 0.18);
    ctx.lineTo(x2 - nx * thick * 0.18, y2 - ny * thick * 0.18);
    ctx.lineTo(x1 - nx * thick * 0.55, y1 - ny * thick * 0.55);
    ctx.closePath();
    ctx.fill();
  }

  // Helper: Hand-drawn RicksClips cartoon head with warm-gray bottom-right crescent shade + thick brush ink outline!
  function drawCartoonHeadBase(ctx, hx, hy, rx, ry, rimTint = 'rgba(220,210,200,0.45)') {
    ctx.save();
    // Base off-white fill
    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath();
    ctx.ellipse(hx, hy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft spherical crescent falloff inside head (RicksClips signature!)
    ctx.save();
    ctx.clip();
    const grad = ctx.createRadialGradient(hx - rx * 0.25, hy - ry * 0.25, rx * 0.25, hx + rx * 0.18, hy + ry * 0.22, rx * 1.18);
    grad.addColorStop(0.0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.68, 'rgba(220,212,204,0.08)');
    grad.addColorStop(1.0, rimTint);
    ctx.fillStyle = grad;
    ctx.fillRect(hx - rx - 10, hy - ry - 10, rx * 2 + 20, ry * 2 + 20);
    ctx.restore();

    // Organic variable-weight brush ink outline (slightly thicker at bottom-right!)
    ctx.strokeStyle = INK;
    ctx.lineWidth = 11.5;
    ctx.beginPath();
    ctx.ellipse(hx, hy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Helper: Draw expressive RicksClips face features at (hx, hy)
  function drawFaceExpr(ctx, hx, hy, expr, lookX = 0, hasGoatee = false) {
    ctx.save();
    const ex = hx + lookX;
    const ey = hy + 6;
    const gap = 34;
    const my = hy + 46;
    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (expr === 'determined_sneak') {
      // Soft rosy cheek blush (frame_0001.jpg!)
      ctx.fillStyle = 'rgba(238, 152, 142, 0.36)';
      ctx.beginPath(); ctx.ellipse(ex - 54, ey + 28, 18, 10, 0.15, 0, Math.PI * 2); ctx.fill();
      drawWedgeBrow(ctx, ex - gap - 22, ey - 24, ex - gap + 15, ey - 12, 10);
      drawWedgeBrow(ctx, ex + gap + 22, ey - 22, ex + gap - 15, ey - 14, 10);
      for (const s of [-1, 1]) {
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.arc(ex + s * gap, ey + 4, 10.5, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 7.5;
        ctx.beginPath(); ctx.moveTo(ex + s * gap - 18, ey - 3); ctx.lineTo(ex + s * gap + 18, ey - 2); ctx.stroke();
      }
      ctx.beginPath(); ctx.ellipse(ex + 8, my - 2, 11, 5.5, 0.25, 0, Math.PI * 2); ctx.fill();
    } else if (expr === 'squint_effort') {
      drawWedgeBrow(ctx, ex - gap - 22, ey - 20, ex - gap + 16, ey - 6, 11);
      drawWedgeBrow(ctx, ex + gap + 22, ey - 20, ex + gap - 16, ey - 6, 11);
      ctx.beginPath(); ctx.arc(ex - gap, ey + 5, 10.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(ex + gap, ey + 5, 10.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.roundRect(ex - 32, my - 10, 64, 22, 8); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(ex - 28, my + 1); ctx.lineTo(ex + 28, my + 1); ctx.stroke();
    } else if (expr === 'happy_laugh') {
      // Joyful ^ ^ eyes + D smile + blush (frame_0005 & frame_0021!)
      ctx.fillStyle = 'rgba(238, 152, 145, 0.30)';
      ctx.beginPath(); ctx.ellipse(ex - 58, ey + 20, 14, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(ex + 58, ey + 20, 14, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 8.5;
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.arc(ex + s * gap, ey + 8, 16, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
      }
      ctx.fillStyle = '#2A1216';
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(ex - 30, my - 8);
      ctx.lineTo(ex + 30, my - 8);
      ctx.quadraticCurveTo(ex + 26, my + 24, ex, my + 24);
      ctx.quadraticCurveTo(ex - 26, my + 24, ex - 30, my - 8);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(ex - 22, my - 5, 44, 8);
    } else if (expr === 'wide_shock') {
      // Exact frame_0009.jpg: 3 Samurai shocked wide white eyes + tiny pupils + O mouth!
      for (const s of [-1, 1]) {
        ctx.fillStyle = '#FFFFFF';
        ctx.lineWidth = 6.5;
        ctx.beginPath(); ctx.arc(ex + s * (gap - 6), ey, 25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.arc(ex + s * (gap - 6), ey + 6, 5.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#8C2B36';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.ellipse(ex, my + 4, 15, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (expr === 'worried_gaze') {
      drawWedgeBrow(ctx, ex - gap - 18, ey - 22, ex - gap + 15, ey - 24, 9.5);
      drawWedgeBrow(ctx, ex + gap + 18, ey - 22, ex + gap - 15, ey - 24, 9.5);
      for (const s of [-1, 1]) {
        ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(ex + s * gap - 16, ey - 3); ctx.lineTo(ex + s * gap + 16, ey - 3); ctx.stroke();
        ctx.beginPath(); ctx.arc(ex + s * gap, ey + 5, 9.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.beginPath(); ctx.ellipse(ex + 5, my - 2, 11, 5, 0.14, 0, Math.PI * 2); ctx.fill();
    } else if (expr === 'proud_idea') {
      drawWedgeBrow(ctx, ex - gap - 18, ey - 22, ex - gap + 15, ey - 16, 9);
      drawWedgeBrow(ctx, ex + gap + 18, ey - 22, ex + gap - 15, ey - 16, 9);
      ctx.beginPath(); ctx.arc(ex - gap, ey + 2, 11, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(ex + gap, ey + 2, 11, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 7.5;
      ctx.beginPath(); ctx.moveTo(ex - 20, my - 4); ctx.quadraticCurveTo(ex + 4, my + 14, ex + 24, my - 8); ctx.stroke();
    } else if (expr === 'smug_chill') {
      ctx.fillStyle = 'rgba(238, 152, 145, 0.30)';
      ctx.beginPath(); ctx.ellipse(ex - 50, ey + 24, 14, 8, 0, 0, Math.PI * 2); ctx.fill();
      for (const s of [-1, 1]) {
        ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(ex + s * gap - 15, ey - 4); ctx.lineTo(ex + s * gap + 15, ey - 4); ctx.stroke();
        ctx.beginPath(); ctx.arc(ex + s * gap, ey + 3, 8.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.moveTo(ex - 14, my - 2); ctx.quadraticCurveTo(ex + 4, my + 12, ex + 18, my - 6); ctx.stroke();
    } else if (expr === 'unimpressed') {
      drawWedgeBrow(ctx, ex - gap - 18, ey - 24, ex - gap + 16, ey - 20, 10.5);
      drawWedgeBrow(ctx, ex + gap + 18, ey - 24, ex + gap - 16, ey - 20, 10.5);
      for (const s of [-1, 1]) {
        ctx.lineWidth = 7.5;
        ctx.beginPath(); ctx.moveTo(ex + s * gap - 17, ey - 1); ctx.lineTo(ex + s * gap + 17, ey - 1); ctx.stroke();
        ctx.beginPath(); ctx.arc(ex + s * gap, ey + 6, 9, 0, Math.PI * 2); ctx.fill();
      }
      ctx.lineWidth = 7.5;
      ctx.beginPath(); ctx.moveTo(ex - 14, my - 2); ctx.lineTo(ex + 14, my - 2); ctx.stroke();
    } else if (expr === 'curious_squint') {
      drawWedgeBrow(ctx, ex - gap - 18, ey - 22, ex - gap + 15, ey - 14, 10);
      drawWedgeBrow(ctx, ex + gap + 18, ey - 30, ex + gap - 15, ey - 24, 10);
      ctx.beginPath(); ctx.arc(ex - gap, ey + 5, 10.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(ex + gap, ey + 5, 10.5, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.arc(ex, my + 2, 8.5, 0, Math.PI * 2); ctx.stroke();
    } else if (expr === 'panic_sweat') {
      // Exact frame_0024.jpg: HUGE bug-out white eyes, clenched trembling oval teeth, glossy cyan sweat drop!
      drawWedgeBrow(ctx, ex - gap - 26, ey - 28, ex - gap + 12, ey - 44, 10);
      drawWedgeBrow(ctx, ex + gap + 26, ey - 28, ex + gap - 12, ey - 44, 10);
      for (const s of [-1, 1]) {
        ctx.fillStyle = '#FFFFFF';
        ctx.lineWidth = 6.5;
        ctx.beginPath(); ctx.arc(ex + s * (gap - 4), ey + 2, 27, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.arc(ex + s * (gap - 4), ey + 8, 5.5, 0, Math.PI * 2); ctx.fill();
      }
      // Nervous clenched teeth
      ctx.fillStyle = '#FFFFFF';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.ellipse(ex, my + 4, 38, 15, -0.07, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(ex - 34, my + 5); ctx.lineTo(ex + 34, my + 2); ctx.stroke();
      for (let tx = -22; tx <= 22; tx += 11) {
        ctx.beginPath(); ctx.moveTo(ex + tx, my - 9); ctx.lineTo(ex + tx, my + 17); ctx.stroke();
      }
      // Glossy cyan cartoon sweat drop on temple!
      const sx = ex - 88, sy = ey - 10;
      const sg = ctx.createLinearGradient(sx - 18, sy - 26, sx + 16, sy + 20);
      sg.addColorStop(0, '#E8FBFF'); sg.addColorStop(0.55, '#9CE0F8'); sg.addColorStop(1, '#58B6DC');
      ctx.fillStyle = sg;
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 28);
      ctx.quadraticCurveTo(sx + 20, sy + 8, sx, sy + 18);
      ctx.quadraticCurveTo(sx - 20, sy + 8, sx, sy - 28);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.ellipse(sx - 5, sy - 2, 3.5, 7, 0.2, 0, Math.PI * 2); ctx.fill();
    }

    if (hasGoatee) {
      ctx.fillStyle = '#1B181C';
      ctx.beginPath();
      ctx.moveTo(ex - 16, my + 22);
      ctx.lineTo(ex + 16, my + 22);
      ctx.quadraticCurveTo(ex + 9, my + 58, ex, my + 68);
      ctx.quadraticCurveTo(ex - 9, my + 58, ex - 16, my + 22);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Helper: Draw mini glossy 2D iron bomb inside hand (for crisp hand-drawn smear & hold alignment!)
  function draw2DBomb(ctx, bx, by, r = 34) {
    ctx.save();
    const g = ctx.createRadialGradient(bx - r * 0.28, by - r * 0.30, r * 0.12, bx, by, r);
    g.addColorStop(0.0, '#727A88');
    g.addColorStop(0.35, '#2E333E');
    g.addColorStop(0.85, '#181A20');
    g.addColorStop(1.0, '#0D0E12');
    ctx.fillStyle = g;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Equatorial band & brass cap
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(bx, by, r * 0.92, r * 0.24, 0.15, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#6A5D4B';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.fillRect(bx - r * 0.22, by - r - 8, r * 0.44, 12);
    ctx.strokeRect(bx - r * 0.22, by - r - 8, r * 0.44, 12);
    // Bright crisp moonlit highlight dot!
    ctx.fillStyle = 'rgba(255, 250, 232, 0.88)';
    ctx.beginPath(); ctx.ellipse(bx - r * 0.28, by - r * 0.28, r * 0.20, r * 0.14, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // =========================================================================
  // 1. JOSEON INVENTOR HERO (2D Hand-Drawn Flipbook @ 12fps)
  // =========================================================================
  function createHero2D() {
    const p = make2DPlane(2.35, 3.10, 512, 680);

    function drawPose(pose, phase12 = 0, expr = 'determined_sneak', warmTint = 0) {
      const key = `${pose}|${phase12}|${expr}|${warmTint}`;
      if (p.lastKey === key) return;
      p.lastKey = key;

      const ctx = p.ctx;
      const w = p.canvas.width, h = p.canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Subtle hand-drawn organic jitter at 12fps!
      const jit = ((phase12 % 2) === 0 ? 1 : -1) * 1.4;
      const cx = w * 0.5;
      const footY = h - 38;

      let lean = 0, bodyY = 420, headX = cx, headY = 232, sx = 1, sy = 1;
      let legL = [cx - 32, 495, cx - 72, 575, cx - 102, footY, -1];
      let legR = [cx + 28, 495, cx + 68, 570, cx + 48, footY, 1];
      let armL = [cx - 56, 390, cx - 115, 420, cx - 148, 395];
      let armR = [cx + 58, 390, cx + 118, 415, cx + 148, 405];
      let bombPos = null;
      let smearArc = null;
      let lookX = 10;

      if (pose === 'road_windup') {
        // Exact frame_0001.jpg! Dynamic forward lunge, left arm back holding gleaming iron bomb, right arm forward for balance!
        lean = 0.16; bodyY = 425 + jit; headX = cx + 18; headY = 236 + jit;
        legL = [cx - 26, 498, cx - 58, 572, cx - 110, footY - 8, 1];
        legR = [cx + 24, 498, cx + 64, 568, cx + 46, footY, 1];
        armL = [cx - 46, 395, cx - 102, 418, cx - 152, 412];
        armR = [cx + 56, 388, cx + 115, 422, cx + 160, 410];
        bombPos = [cx - 156, 412, 34];
        lookX = 12;
      } else if (pose === 'road_swing') {
        // Energetic bowling swing WITH 2D comic smear arc!
        const u = Math.min(1, phase12 / 5);
        lean = 0.24 + u * 0.14; sx = 1.06; sy = 0.94;
        bodyY = 438; headX = cx + 34; headY = 250;
        legL = [cx - 24, 505, cx - 64, 580, cx - 122, footY - 12, 1];
        legR = [cx + 28, 505, cx + 82, 572, cx + 66, footY, 1];
        const bx = cx - 145 + u * 270;
        const by = 415 + Math.sin(u * Math.PI) * 155;
        armL = [cx - 42, 402, (cx - 42 + bx) / 2, by + 18, bx, by];
        armR = [cx + 58, 392, cx + 110, 365, cx + 150, 340];
        if (u < 0.72) bombPos = [bx, by, 34];
        smearArc = { cx: cx - 10, cy: 420, r: 155, a0: Math.PI * 0.92, a1: Math.PI * 0.15 };
        lookX = 16;
      } else if (pose === 'wall_idle') {
        // Exact frame_0017.jpg! Standing tall on stone fortress wall holding iron bomb at waist!
        lean = 0.03; bodyY = 412 + jit * 0.5; headX = cx + 4; headY = 224 + jit * 0.5;
        legL = [cx - 22, 492, cx - 26, 568, cx - 28, footY, 1];
        legR = [cx + 18, 492, cx + 22, 568, cx + 18, footY, 1];
        armL = [cx - 46, 376, cx - 22, 456, cx + 38, 456];
        armR = [cx + 46, 376, cx + 64, 434, cx + 62, 456];
        bombPos = [cx + 68, 436, 34];
        lookX = 14;
      } else if (pose === 'wall_idea') {
        // Exact frame 8.0s-8.8s! Lifting black iron bomb UP cleanly to the right beside the bright full moon!
        lean = -0.02; bodyY = 408 + jit * 0.5; headX = cx; headY = 220 + jit * 0.5;
        legL = [cx - 22, 490, cx - 26, 568, cx - 28, footY, 1];
        legR = [cx + 18, 490, cx + 22, 568, cx + 18, footY, 1];
        armL = [cx - 46, 378, cx - 72, 436, cx - 64, 476];
        armR = [cx + 46, 372, cx + 108, 355, cx + 148, 298];
        bombPos = [cx + 154, 280, 36];
        lookX = 14;
      } else if (pose === 'tent_show') {
        // Exact frame_0021.jpg! Cheerfully walking & holding bomb forward toward tall Captain!
        const bob = (phase12 % 2) * 8;
        lean = 0.05; bodyY = 416 - bob; headX = cx + 8; headY = 230 - bob;
        legL = [cx - 22, 494 - bob, cx - 36, 568, cx - 44, footY, 1];
        legR = [cx + 20, 494 - bob, cx + 32, 568, cx + 24, footY, 1];
        armL = [cx - 38, 384 - bob, cx + 22, 424 - bob, cx + 92, 404 - bob];
        armR = [cx + 48, 384 - bob, cx + 82, 418 - bob, cx + 114, 404 - bob];
        lookX = 14;
      } else if (pose === 'tent_chill') {
        // Exact frame_0024.jpg! Standing relaxed & smug while Captain panics!
        lean = 0.0; bodyY = 418; headX = cx + 4; headY = 232;
        legL = [cx - 22, 495, cx - 26, 570, cx - 28, footY, 1];
        legR = [cx + 18, 495, cx + 24, 570, cx + 22, footY, 1];
        armL = [cx - 42, 386, cx + 16, 432, cx + 82, 426];
        armR = [cx + 46, 386, cx + 76, 428, cx + 106, 424];
        lookX = 12;
      }

      // Draw smear arc behind action if bowling
      if (smearArc) {
        ctx.save();
        ctx.strokeStyle = 'rgba(235, 240, 255, 0.42)';
        ctx.lineWidth = 22;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(smearArc.cx, smearArc.cy, smearArc.r, smearArc.a0, smearArc.a1, true);
        ctx.stroke();
        ctx.restore();
      }

      // 1. Back Arm (if behind) & Rubber-Hose Legs with Feet!
      drawRubberLimb(ctx, legL[0], legL[1], legL[2], legL[3], legL[4], legL[5], 11, legL[6]);
      drawRubberLimb(ctx, legR[0], legR[1], legR[2], legR[3], legR[4], legR[5], 11, legR[6]);
      if (pose === 'road_windup') {
        drawRubberLimb(ctx, armL[0], armL[1], armL[2], armL[3], armL[4], armL[5], 10.5, 0);
      }

      // 2. Ribbed Mint-Emerald Joseon Hanbok Capsule Torso!
      ctx.save();
      ctx.translate(cx, bodyY);
      ctx.rotate(lean);
      ctx.scale(sx, sy);

      const tw = 64, th = 104;
      ctx.beginPath();
      ctx.roundRect(-tw, -th, tw * 2, th * 2, [60, 60, 48, 48]);
      ctx.save();
      ctx.clip();
      const tg = ctx.createLinearGradient(-tw, -th, tw, th);
      tg.addColorStop(0.0, '#6CE0A6');
      tg.addColorStop(0.55, '#44B882');
      tg.addColorStop(1.0, '#257650');
      ctx.fillStyle = tg;
      ctx.fillRect(-tw - 5, -th - 5, tw * 2 + 10, th * 2 + 10);
      // Vertical fine hanbok pleat ribs!
      for (let x = -tw; x <= tw; x += 11) {
        ctx.strokeStyle = (x % 22 === 0) ? 'rgba(255,255,255,0.16)' : 'rgba(18, 72, 46, 0.34)';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x, -th); ctx.lineTo(x, th); ctx.stroke();
      }
      // White traditional wrap collar + white ribbon bow (goreum)
      ctx.fillStyle = '#FAF6EB';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(-20, -th); ctx.lineTo(14, -36); ctx.lineTo(44, -th); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(2, -32, 16, 8, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(26, -28, 15, 7.5, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Iconic diagonal woven brown leather strap across chest!
      ctx.strokeStyle = INK; ctx.lineWidth = 24;
      ctx.beginPath(); ctx.moveTo(tw + 6, -68); ctx.lineTo(-tw - 6, 82); ctx.stroke();
      ctx.strokeStyle = '#6E4524'; ctx.lineWidth = 17;
      ctx.beginPath(); ctx.moveTo(tw + 6, -68); ctx.lineTo(-tw - 6, 82); ctx.stroke();
      ctx.strokeStyle = '#E6C282'; ctx.lineWidth = 4.5;
      ctx.setLineDash([7, 6]);
      ctx.beginPath(); ctx.moveTo(tw + 6, -68); ctx.lineTo(-tw - 6, 82); ctx.stroke();
      ctx.setLineDash([]);

      // Warm lantern/tent rim light wash on left/top edge
      if (warmTint > 0) {
        const wg = ctx.createLinearGradient(-tw, -th, tw, 0);
        wg.addColorStop(0, `rgba(255, 210, 120, ${0.28 * warmTint})`);
        wg.addColorStop(0.5, 'rgba(255, 210, 120, 0)');
        ctx.fillStyle = wg;
        ctx.fillRect(-tw, -th, tw * 2, th * 2);
      }
      ctx.restore();

      // Bold ink outline around torso
      ctx.strokeStyle = INK;
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.roundRect(-tw, -th, tw * 2, th * 2, [60, 60, 48, 48]);
      ctx.stroke();
      ctx.restore();

      // 3. Head + Joseon Woven Manggeon Cap + Topknot + Gold Hairpin!
      ctx.save();
      ctx.translate(headX, headY);
      ctx.rotate(lean * 0.65);
      const rx = 86, ry = 80;
      drawCartoonHeadBase(ctx, 0, 0, rx, ry, warmTint > 0 ? 'rgba(225,195,180,0.42)' : 'rgba(185,198,220,0.45)');

      // Hair cap + dark woven Joseon manggeon top dome with crisp radial lines (exact frame_0001.jpg!)
      ctx.save();
      ctx.beginPath(); ctx.ellipse(0, 0, rx + 2, ry + 2, 0, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = '#2B2424';
      ctx.beginPath(); ctx.ellipse(0, -56, rx * 1.08, 44, -0.05, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Conical woven horsehair cap dome + gold forehead bead + topknot + golden binyeo pin!
      ctx.fillStyle = '#332C28';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-78, -36);
      ctx.quadraticCurveTo(0, -98, 78, -32);
      ctx.quadraticCurveTo(0, -48, -78, -36);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Radial cap rib lines
      ctx.strokeStyle = 'rgba(175, 165, 150, 0.55)';
      ctx.lineWidth = 3;
      for (let rxLine = -48; rxLine <= 48; rxLine += 16) {
        ctx.beginPath(); ctx.moveTo(rxLine * 0.25, -76); ctx.lineTo(rxLine, -42); ctx.stroke();
      }
      // Headband trim + golden forehead bead (gwanja)
      ctx.strokeStyle = '#9C8E7E'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-76, -36); ctx.quadraticCurveTo(0, -48, 76, -32); ctx.stroke();
      ctx.fillStyle = '#F5CF4E'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(-44, -44, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Topknot (sangtu) + golden hairpin (binyeo)
      ctx.fillStyle = '#282220'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.roundRect(-18, -104, 36, 26, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#F5CE4E'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.roundRect(-36, -96, 72, 10, 5); ctx.fill(); ctx.stroke();

      drawFaceExpr(ctx, 0, 0, expr, lookX, false);
      ctx.restore();

      // 4. Foreground Arms & Held 2D Glossy Iron Bomb
      if (pose !== 'road_windup') {
        drawRubberLimb(ctx, armL[0], armL[1], armL[2], armL[3], armL[4], armL[5], 10.5, 0);
      }
      drawRubberLimb(ctx, armR[0], armR[1], armR[2], armR[3], armR[4], armR[5], 10.5, 0);
      if (bombPos) draw2DBomb(ctx, bombPos[0], bombPos[1], bombPos[2]);

      p.tex.needsUpdate = true;
    }

    return { root: p.root, mesh: p.mesh, shadow: p.shadow, drawPose };
  }

  // =========================================================================
  // 2. THREE CAMPFIRE SAMURAI (2D Hand-Drawn Flipbook @ 12fps)
  // =========================================================================
  function createSamurai2D(style) {
    const p = make2DPlane(1.95, 2.55, 448, 580);

    function drawPose(shocked, phase12 = 0) {
      const key = `${style}|${shocked ? 1 : 0}|${phase12 % 4}`;
      if (p.lastKey === key) return;
      p.lastKey = key;

      const ctx = p.ctx;
      const w = p.canvas.width, h = p.canvas.height;
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const bob = shocked ? 0 : ((phase12 % 2) * 5);
      const popY = shocked ? -14 : 0;
      const bodyY = 345 + bob + popY;
      const headY = 178 + bob + popY;
      const footY = h - 22;

      // Seated slim rubber-hose legs hanging cleanly down from bench/stool!
      drawRubberLimb(ctx, cx - 26, 410 + popY, cx - 32, 492, cx - 34, footY, 10, 1);
      drawRubberLimb(ctx, cx + 26, 410 + popY, cx + 32, 492, cx + 34, footY, 10, 1);

      // Torso capsule with authentic Samurai armor texture (frame_0009.jpg!)
      const tw = 58, th = 84;
      ctx.save();
      ctx.translate(cx, bodyY);
      ctx.beginPath();
      ctx.roundRect(-tw, -th, tw * 2, th * 2, [52, 52, 42, 42]);
      ctx.save();
      ctx.clip();
      if (style === 'red') {
        ctx.fillStyle = '#82281C';
        ctx.fillRect(-tw, -th, tw * 2, th * 2);
        for (let y = -th + 8; y < th; y += 22) {
          ctx.fillStyle = (Math.abs(y) % 44 < 22) ? '#CC4E32' : '#963424';
          ctx.fillRect(-tw, y, tw * 2, 16);
          ctx.strokeStyle = '#1E100C'; ctx.lineWidth = 3.5;
          ctx.strokeRect(-tw, y, tw * 2, 16);
          ctx.fillStyle = '#F2CC66';
          for (let x = -tw + 10; x < tw; x += 22) ctx.fillRect(x, y + 6, 7, 4);
        }
      } else if (style === 'teal') {
        const g = ctx.createLinearGradient(0, -th, 0, th);
        g.addColorStop(0, '#3AB8B2'); g.addColorStop(1, '#1E6E6A');
        ctx.fillStyle = g; ctx.fillRect(-tw, -th, tw * 2, th * 2);
        ctx.fillStyle = '#BD3E2E'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
        ctx.fillRect(-16, -th, 32, th * 2); ctx.strokeRect(-16, -th, 32, th * 2);
        ctx.strokeStyle = '#F5D258'; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.arc(0, -44, 40, 0.1, Math.PI - 0.1); ctx.stroke();
      } else {
        const g = ctx.createLinearGradient(0, -th, 0, th);
        g.addColorStop(0, '#FAF7F0'); g.addColorStop(1, '#D4CEC2');
        ctx.fillStyle = g; ctx.fillRect(-tw, -th, tw * 2, th * 2);
        ctx.fillStyle = '#A4442A'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.fillRect(-tw, -48, tw * 2, 20); ctx.strokeRect(-tw, -48, tw * 2, 20);
        ctx.fillRect(-tw, 36, tw * 2, 22); ctx.strokeRect(-tw, 36, tw * 2, 22);
      }
      // Warm orange campfire rim highlight on right edge of torso!
      const fg = ctx.createLinearGradient(-tw, 0, tw, 0);
      fg.addColorStop(0.5, 'rgba(255,165,65,0)');
      fg.addColorStop(1.0, 'rgba(255,165,65,0.34)');
      ctx.fillStyle = fg; ctx.fillRect(-tw, -th, tw * 2, th * 2);
      ctx.restore();

      ctx.strokeStyle = INK; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.roundRect(-tw, -th, tw * 2, th * 2, [52, 52, 42, 42]); ctx.stroke();
      ctx.restore();

      // Head + Samurai headwear
      ctx.save();
      ctx.translate(cx, headY);
      const rx = 74, ry = 68;
      drawCartoonHeadBase(ctx, 0, 0, rx, ry, 'rgba(235,190,155,0.42)');

      // Hair cap
      ctx.save();
      ctx.beginPath(); ctx.ellipse(0, 0, rx + 2, ry + 2, 0, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = '#252122';
      ctx.beginPath(); ctx.ellipse(0, -52, rx * 1.05, 36, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      if (style === 'red') {
        // Chonmage topknot
        ctx.fillStyle = '#242022'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.ellipse(8, -76, 16, 22, 0.55, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (style === 'teal') {
        // Wide conical Jingasa war hat!
        ctx.fillStyle = '#2A303B'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(-108, -26); ctx.lineTo(0, -92); ctx.lineTo(108, -26);
        ctx.quadraticCurveTo(0, -44, -108, -26); ctx.closePath();
        ctx.fill(); ctx.stroke();
      } else {
        // Tied white Hachimaki headband + fluttering side knot!
        ctx.fillStyle = '#F5F2EA'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.roundRect(-72, -48, 144, 18, 8); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(78, -42, 18, 9, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }

      drawFaceExpr(ctx, 0, 0, shocked ? 'wide_shock' : 'happy_laugh', shocked ? 4 : 0, false);
      ctx.restore();

      // Arms (relaxed/poking fire vs raised in shock!)
      if (!shocked) {
        drawRubberLimb(ctx, cx - 50, bodyY - 22, cx - 88, bodyY + 12, cx - 64, bodyY + 42, 9.5, 0);
        if (style === 'white') {
          drawRubberLimb(ctx, cx + 50, bodyY - 22, cx + 92, bodyY + 6, cx + 128, bodyY + 18, 9.5, 0);
        } else {
          drawRubberLimb(ctx, cx + 50, bodyY - 22, cx + 88, bodyY + 10, cx + 68, bodyY + 40, 9.5, 0);
        }
      } else {
        drawRubberLimb(ctx, cx - 50, bodyY - 24, cx - 102, bodyY - 38, cx - 86, bodyY - 76, 9.5, 0);
        drawRubberLimb(ctx, cx + 50, bodyY - 24, cx + 102, bodyY - 38, cx + 86, bodyY - 76, 9.5, 0);
      }

      p.tex.needsUpdate = true;
    }

    return { root: p.root, mesh: p.mesh, shadow: p.shadow, drawPose };
  }

  // =========================================================================
  // 3. TALL JOSEON CAPTAIN (2D Hand-Drawn Flipbook @ 12fps, frame_0021 & 0024!)
  // =========================================================================
  function createCaptain2D() {
    const p = make2DPlane(2.75, 3.65, 560, 740);

    function drawPose(pose, phase12 = 0, expr = 'unimpressed') {
      const key = `${pose}|${phase12 % 6}|${expr}`;
      if (p.lastKey === key) return;
      p.lastKey = key;

      const ctx = p.ctx;
      const w = p.canvas.width, h = p.canvas.height;
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.52;
      const footY = h - 34;
      const jitterX = (pose === 'panic' || pose === 'toss') ? ((phase12 % 2 === 0 ? 1 : -1) * 6) : 0;
      const lean = (pose === 'panic') ? 0.10 : ((pose === 'toss') ? 0.16 : 0.0);
      const bodyY = 456;
      const headX = cx + jitterX + (lean * 110);
      const headY = 236;

      // Tall authoritative legs with neat stick feet!
      drawRubberLimb(ctx, cx - 34, 540, cx - 38, 624, cx - 40, footY, 12, -1);
      drawRubberLimb(ctx, cx + 30, 540, cx + 36, 624, cx + 32, footY, 12, -1);

      // Hands behind back if stoic
      if (pose === 'stoic') {
        drawRubberLimb(ctx, cx + 72, 420, cx + 114, 466, cx + 78, 502, 11.5, 0);
      }

      // Tall Royal Plum-Burgundy Joseon Officer Robe!
      ctx.save();
      ctx.translate(cx + jitterX * 0.5, bodyY);
      ctx.rotate(lean);
      const tw = 76, th = 124;
      ctx.beginPath();
      ctx.roundRect(-tw, -th, tw * 2, th * 2, [68, 68, 54, 54]);
      ctx.save();
      ctx.clip();
      const rg = ctx.createLinearGradient(-tw, -th, tw, th);
      rg.addColorStop(0.0, '#962E70');
      rg.addColorStop(0.55, '#721F56');
      rg.addColorStop(1.0, '#451034');
      ctx.fillStyle = rg;
      ctx.fillRect(-tw - 5, -th - 5, tw * 2 + 10, th * 2 + 10);

      // Cream-gold inner lapel V + placket down front-left (exact frame_0021.jpg!)
      ctx.fillStyle = '#F2E7C6';
      ctx.strokeStyle = INK; ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(-54, -th); ctx.lineTo(-16, -24); ctx.lineTo(18, -th); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#E5CA78';
      ctx.fillRect(-38, -28, 30, th + 34);
      ctx.strokeRect(-38, -28, 30, th + 34);

      // Bold Crimson Officer Waist Sash Belt + Hanging Bow!
      const sg = ctx.createLinearGradient(0, 12, 0, 50);
      sg.addColorStop(0, '#EA2E34'); sg.addColorStop(1, '#AE1A20');
      ctx.fillStyle = sg;
      ctx.fillRect(-tw - 5, 10, tw * 2 + 10, 38);
      ctx.strokeStyle = INK; ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.moveTo(-tw - 5, 10); ctx.lineTo(tw + 5, 10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-tw - 5, 48); ctx.lineTo(tw + 5, 48); ctx.stroke();
      // Left bow knot & hanging sash ribbons
      ctx.fillStyle = '#E0282E';
      ctx.beginPath(); ctx.ellipse(-52, 29, 18, 12, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-58, 40); ctx.lineTo(-70, 96); ctx.lineTo(-48, 98); ctx.lineTo(-44, 40); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = INK; ctx.lineWidth = 12;
      ctx.beginPath(); ctx.roundRect(-tw, -th, tw * 2, th * 2, [68, 68, 54, 54]); ctx.stroke();
      ctx.restore();

      // Head + Ornate Joseon Officer Jeonrip Hat + Peacock Feather + Comic Shock Lines!
      ctx.save();
      ctx.translate(headX, headY);
      ctx.rotate(lean * 0.75);
      const rx = 98, ry = 90;
      drawCartoonHeadBase(ctx, 0, 0, rx, ry, 'rgba(225,205,195,0.44)');

      // Side hair temple
      ctx.save();
      ctx.beginPath(); ctx.ellipse(0, 0, rx + 2, ry + 2, 0, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = '#242022';
      ctx.beginPath(); ctx.ellipse(38, -56, 72, 42, 0.22, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Iconic Wide Flat Black Jeonrip Brim + Crimson Tasseled Crown + Gold Finial + Emerald Peacock Feather!
      ctx.save();
      ctx.translate(0, -68);
      ctx.rotate(-0.08);
      // Crimson ribbed dome crown
      ctx.fillStyle = '#CA2228';
      ctx.strokeStyle = INK; ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.ellipse(0, -4, 72, 42, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Decorative red fringe & gold band
      ctx.strokeStyle = '#7A1014'; ctx.lineWidth = 3;
      for (let fx = -52; fx <= 52; fx += 13) {
        ctx.beginPath(); ctx.moveTo(fx * 0.5, -40); ctx.lineTo(fx, -6); ctx.stroke();
      }
      // Emerald Peacock Feather Plume sticking up!
      ctx.fillStyle = '#2CA892'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(12, -38); ctx.lineTo(28, -98); ctx.lineTo(44, -92); ctx.lineTo(26, -34); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#F2CA4E';
      ctx.beginPath(); ctx.arc(0, -44, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Wide sleek flat black officer brim
      ctx.fillStyle = '#2A2628'; ctx.strokeStyle = INK; ctx.lineWidth = 7.5;
      ctx.beginPath(); ctx.ellipse(0, 2, 134, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();

      // 4 Bold Comic Black Shock Lines pulsing around head during panic/toss! (exact frame_0024.jpg!)
      if (pose === 'panic' || pose === 'toss') {
        const sPop = (phase12 % 2 === 0) ? 1.0 : 1.12;
        ctx.save();
        ctx.scale(sPop, sPop);
        ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineCap = 'round';
        const lines = [[-126, -24, -158, -42], [-126, 20, -154, 34], [126, -24, 158, -42], [126, 20, 154, 34]];
        lines.forEach(([x1, y1, x2, y2]) => {
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        });
        ctx.restore();
      }

      drawFaceExpr(ctx, 0, 4, expr, -14, true);
      ctx.restore();

      // Foreground arms (holding bomb / panicked trembling / frantic toss back with comic swooshes!)
      if (pose === 'inspect') {
        drawRubberLimb(ctx, cx - 68, 412, cx - 102, 466, cx - 128, 444, 11.5, 0);
        drawRubberLimb(ctx, cx + 56, 416, cx + 10, 468, cx - 72, 452, 11.5, 0);
      } else if (pose === 'panic') {
        drawRubberLimb(ctx, cx - 64 + jitterX, 412, cx - 118 + jitterX, 458, cx - 134 + jitterX, 434, 11.5, 0);
        drawRubberLimb(ctx, cx + 54 + jitterX, 416, cx - 6 + jitterX, 468, cx - 76 + jitterX, 444, 11.5, 0);
      } else if (pose === 'toss') {
        // Frantic throwing motion leftward with 2D comic swoosh lines!
        drawRubberLimb(ctx, cx - 60 + jitterX, 410, cx - 136, 426, cx - 178, 368, 11.5, 0);
        drawRubberLimb(ctx, cx + 54 + jitterX, 416, cx - 22, 444, cx - 110, 392, 11.5, 0);
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 250, 235, 0.55)';
        ctx.lineWidth = 8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(cx - 110, 415, 78, Math.PI * 0.75, Math.PI * 1.25); ctx.stroke();
        ctx.restore();
      }

      p.tex.needsUpdate = true;
    }

    return { root: p.root, mesh: p.mesh, shadow: p.shadow, drawPose };
  }

  window.RC_2D = {
    createHero2D,
    createSamurai2D,
    createCaptain2D
  };
})();
