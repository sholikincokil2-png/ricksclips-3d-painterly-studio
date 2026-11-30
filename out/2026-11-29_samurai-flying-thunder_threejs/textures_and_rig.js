// RicksClips3000 High-Fidelity Three.js Replica (v2) — "Why Samurai Feared The Flying Thunder"
// Hybrid Shader System:
//   - Characters: Painterly warm-to-cool shaded 2.5D capsules + crisp inverted-hull ink outlines + curved limbs with feet
//   - World & Props: PBR MeshStandardMaterial with procedural Albedo + Bump + Roughness + Soft Shadows

(function () {
  const INK_COLOR = 0x151314;

  // Smooth painterly 4-step cel ramp for characters (richer falloff than harsh flat bands)
  let _charRamp = null;
  function getCharRamp() {
    if (_charRamp) return _charRamp;
    const data = new Uint8Array([
      138, 138, 148, 255,
      184, 184, 192, 255,
      226, 224, 224, 255,
      252, 250, 246, 255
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
      roughness: 0.85,
      metalness: 0.04
    }, opts));
  }

  function addInkOutline(mesh, scaleX = 1.06, scaleY = null, scaleZ = null) {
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

  // Soft warm-gray spherical falloff texture for RicksClips white cartoon heads
  function createHeadShadingTex() {
    return makeCanvasTex(512, 512, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0.0, '#FFFDF9');
      g.addColorStop(0.62, '#FAF8F4');
      g.addColorStop(0.84, '#E7E1DA');
      g.addColorStop(1.0, '#CFC8C0');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
  }

  // =========================================================================
  // 1. HIGH-CRAFT 512x512 FACE EXPRESSION PACK (Tapered brows, blush, sweat)
  // =========================================================================
  function createFaceTexture(expr, hasGoatee = false) {
    return makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = '#141212';
      ctx.fillStyle = '#141212';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const cx = w * 0.5;
      const eyeY = h * 0.44;
      const eyeGap = 54;
      const mouthY = h * 0.64;

      function drawWedgeBrow(x1, y1, x2, y2, thick = 14) {
        ctx.fillStyle = '#141212';
        const dx = x2 - x1, dy = y2 - y1;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        ctx.beginPath();
        ctx.moveTo(x1 + nx * thick * 0.55, y1 + ny * thick * 0.55);
        ctx.lineTo(x2 + nx * thick * 0.20, y2 + ny * thick * 0.20);
        ctx.lineTo(x2 - nx * thick * 0.20, y2 - ny * thick * 0.20);
        ctx.lineTo(x1 - nx * thick * 0.55, y1 - ny * thick * 0.55);
        ctx.closePath();
        ctx.fill();
      }

      function drawGoatee() {
        if (!hasGoatee) return;
        ctx.fillStyle = '#1A181C';
        ctx.beginPath();
        ctx.moveTo(cx - 26, mouthY + 46);
        ctx.lineTo(cx + 26, mouthY + 46);
        ctx.quadraticCurveTo(cx + 16, mouthY + 106, cx, mouthY + 124);
        ctx.quadraticCurveTo(cx - 16, mouthY + 106, cx - 26, mouthY + 46);
        ctx.closePath();
        ctx.fill();
      }

      if (expr === 'determined_sneak') {
        // Exact frame_0001.jpg: soft rosy cheek blush, angled tapered brows, half-lidded eyes, small side oval mouth!
        ctx.fillStyle = 'rgba(235, 148, 138, 0.34)';
        ctx.beginPath(); ctx.ellipse(cx - 102, eyeY + 46, 30, 16, 0.15, 0, Math.PI * 2); ctx.fill();
        drawWedgeBrow(cx - eyeGap - 34, eyeY - 40, cx - eyeGap + 24, eyeY - 22, 15);
        drawWedgeBrow(cx + eyeGap + 34, eyeY - 36, cx + eyeGap - 24, eyeY - 24, 15);
        for (const s of [-1, 1]) {
          ctx.fillStyle = '#141212';
          ctx.beginPath(); ctx.arc(cx + s * eyeGap, eyeY + 8, 17, 0, Math.PI * 2); ctx.fill();
          ctx.lineWidth = 11;
          ctx.beginPath(); ctx.moveTo(cx + s * eyeGap - 28, eyeY - 4); ctx.lineTo(cx + s * eyeGap + 28, eyeY - 2); ctx.stroke();
        }
        ctx.fillStyle = '#141212';
        ctx.beginPath(); ctx.ellipse(cx + 12, mouthY + 6, 19, 9, 0.28, 0, Math.PI * 2); ctx.fill();
      } else if (expr === 'squint_effort') {
        drawWedgeBrow(cx - eyeGap - 34, eyeY - 34, cx - eyeGap + 26, eyeY - 12, 16);
        drawWedgeBrow(cx + eyeGap + 34, eyeY - 34, cx + eyeGap - 26, eyeY - 12, 16);
        ctx.beginPath(); ctx.arc(cx - eyeGap, eyeY + 6, 17, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + eyeGap, eyeY + 6, 17, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.lineWidth = 9;
        ctx.beginPath(); ctx.roundRect(cx - 56, mouthY - 14, 112, 36, 12); ctx.fill(); ctx.stroke();
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(cx - 50, mouthY + 4); ctx.lineTo(cx + 50, mouthY + 4); ctx.stroke();
      } else if (expr === 'happy_laugh') {
        // Exact frame_0005 / frame_0021: crisp ^ ^ closed happy eyes + joyful open D grin with white teeth + soft blush!
        ctx.fillStyle = 'rgba(235, 145, 140, 0.28)';
        ctx.beginPath(); ctx.ellipse(cx - 104, eyeY + 34, 24, 13, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx + 104, eyeY + 34, 24, 13, 0, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 14;
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(cx + s * eyeGap, eyeY + 14, 26, Math.PI * 1.12, Math.PI * 1.88);
          ctx.stroke();
        }
        ctx.fillStyle = '#2B1318';
        ctx.strokeStyle = '#141212';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(cx - 52, mouthY - 10);
        ctx.lineTo(cx + 52, mouthY - 10);
        ctx.quadraticCurveTo(cx + 46, mouthY + 44, cx, mouthY + 44);
        ctx.quadraticCurveTo(cx - 46, mouthY + 44, cx - 52, mouthY - 10);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(cx - 40, mouthY - 6, 80, 14);
      } else if (expr === 'wide_shock') {
        // Exact frame_0009.jpg: 3 Samurai shocked wide-eyed O O looking down at silent bomb!
        for (const s of [-1, 1]) {
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#141212';
          ctx.lineWidth = 10;
          ctx.beginPath(); ctx.arc(cx + s * (eyeGap - 6), eyeY, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#141212';
          ctx.beginPath(); ctx.arc(cx + s * (eyeGap - 6), eyeY + 9, 8.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#8A2B36';
        ctx.strokeStyle = '#141212';
        ctx.lineWidth = 10;
        ctx.beginPath(); ctx.ellipse(cx, mouthY + 18, 24, 25, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (expr === 'worried_gaze') {
        // Exact frame_0017.jpg: thick flat solemn brows, half-lidded dark eyes, tiny flat oval mouth
        drawWedgeBrow(cx - eyeGap - 30, eyeY - 36, cx - eyeGap + 24, eyeY - 38, 15);
        drawWedgeBrow(cx + eyeGap + 30, eyeY - 36, cx + eyeGap - 24, eyeY - 38, 15);
        for (const s of [-1, 1]) {
          ctx.lineWidth = 11;
          ctx.beginPath(); ctx.moveTo(cx + s * eyeGap - 26, eyeY - 4); ctx.lineTo(cx + s * eyeGap + 26, eyeY - 4); ctx.stroke();
          ctx.beginPath(); ctx.arc(cx + s * eyeGap, eyeY + 8, 15, 0, Math.PI * 2); ctx.fill();
        }
        ctx.beginPath(); ctx.ellipse(cx + 6, mouthY + 8, 18, 7, 0.14, 0, Math.PI * 2); ctx.fill();
      } else if (expr === 'proud_idea') {
        drawWedgeBrow(cx - eyeGap - 28, eyeY - 34, cx - eyeGap + 24, eyeY - 26, 14);
        drawWedgeBrow(cx + eyeGap + 28, eyeY - 34, cx + eyeGap - 24, eyeY - 26, 14);
        ctx.beginPath(); ctx.arc(cx - eyeGap, eyeY + 4, 18, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + eyeGap, eyeY + 4, 18, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(cx - 34, mouthY);
        ctx.quadraticCurveTo(cx + 4, mouthY + 26, cx + 38, mouthY - 6);
        ctx.stroke();
      } else if (expr === 'smug_chill') {
        // Exact frame_0024.jpg (left Hero): relaxed cool half-lidded eyes + cheeky little smirk + rosy blush
        ctx.fillStyle = 'rgba(235, 145, 140, 0.30)';
        ctx.beginPath(); ctx.ellipse(cx - 94, eyeY + 48, 22, 12, 0, 0, Math.PI * 2); ctx.fill();
        for (const s of [-1, 1]) {
          ctx.lineWidth = 11;
          ctx.beginPath(); ctx.moveTo(cx + s * eyeGap - 25, eyeY - 6); ctx.lineTo(cx + s * eyeGap + 25, eyeY - 6); ctx.stroke();
          ctx.beginPath(); ctx.arc(cx + s * eyeGap, eyeY + 5, 14, 0, Math.PI * 2); ctx.fill();
        }
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(cx - 22, mouthY + 4);
        ctx.quadraticCurveTo(cx + 4, mouthY + 22, cx + 30, mouthY - 2);
        ctx.stroke();
      } else if (expr === 'unimpressed') {
        // Exact frame_0021.jpg (Captain): thick flat unimpressed brows, flat lids, tiny flat mouth, triangular goatee
        drawWedgeBrow(cx - eyeGap - 30, eyeY - 38, cx - eyeGap + 26, eyeY - 32, 16);
        drawWedgeBrow(cx + eyeGap + 30, eyeY - 38, cx + eyeGap - 26, eyeY - 32, 16);
        for (const s of [-1, 1]) {
          ctx.lineWidth = 12;
          ctx.beginPath(); ctx.moveTo(cx + s * eyeGap - 28, eyeY); ctx.lineTo(cx + s * eyeGap + 28, eyeY); ctx.stroke();
          ctx.beginPath(); ctx.arc(cx + s * eyeGap, eyeY + 10, 14, 0, Math.PI * 2); ctx.fill();
        }
        ctx.lineWidth = 12;
        ctx.beginPath(); ctx.moveTo(cx - 22, mouthY + 4); ctx.lineTo(cx + 20, mouthY + 4); ctx.stroke();
        drawGoatee();
      } else if (expr === 'curious_squint') {
        drawWedgeBrow(cx - eyeGap - 28, eyeY - 36, cx - eyeGap + 24, eyeY - 24, 15);
        drawWedgeBrow(cx + eyeGap + 28, eyeY - 46, cx + eyeGap - 24, eyeY - 36, 15);
        ctx.beginPath(); ctx.arc(cx - eyeGap, eyeY + 8, 17, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + eyeGap, eyeY + 8, 17, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 11;
        ctx.beginPath(); ctx.arc(cx, mouthY + 14, 14, 0, Math.PI * 2); ctx.stroke();
        drawGoatee();
      } else {
        // Exact frame_0024.jpg (Captain panic_sweat): HUGE bug-out white eyes, clenched trembling oval teeth, glossy cyan sweat drop!
        drawWedgeBrow(cx - eyeGap - 38, eyeY - 48, cx - eyeGap + 20, eyeY - 70, 15);
        drawWedgeBrow(cx + eyeGap + 38, eyeY - 48, cx + eyeGap - 20, eyeY - 70, 15);
        for (const s of [-1, 1]) {
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#141212';
          ctx.lineWidth = 10;
          ctx.beginPath(); ctx.arc(cx + s * (eyeGap - 4), eyeY + 4, 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#141212';
          ctx.beginPath(); ctx.arc(cx + s * (eyeGap - 4), eyeY + 11, 9, 0, Math.PI * 2); ctx.fill();
        }
        // Clenched anxious oval teeth
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#141212';
        ctx.lineWidth = 9;
        ctx.beginPath(); ctx.ellipse(cx, mouthY + 10, 62, 24, -0.07, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(cx - 56, mouthY + 12); ctx.lineTo(cx + 56, mouthY + 8); ctx.stroke();
        for (let tx = -36; tx <= 36; tx += 18) {
          ctx.beginPath(); ctx.moveTo(cx + tx, mouthY - 12); ctx.lineTo(cx + tx, mouthY + 32); ctx.stroke();
        }
        // Glossy cyan cartoon sweat drop on temple
        const sg = ctx.createLinearGradient(cx - 170, eyeY - 45, cx - 125, eyeY + 28);
        sg.addColorStop(0, '#E4F9FF');
        sg.addColorStop(0.55, '#9CE0F7');
        sg.addColorStop(1, '#5EBBE0');
        ctx.fillStyle = sg;
        ctx.strokeStyle = '#141212';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(cx - 148, eyeY - 46);
        ctx.quadraticCurveTo(cx - 118, eyeY + 12, cx - 148, eyeY + 30);
        ctx.quadraticCurveTo(cx - 178, eyeY + 12, cx - 148, eyeY - 46);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // White shine dot on sweat drop
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.ellipse(cx - 156, eyeY - 4, 5, 11, 0.2, 0, Math.PI * 2); ctx.fill();
        drawGoatee();
      }
    });
  }

  // =========================================================================
  // 2. HIGH-DETAIL PAINTERLY WARDROBE TEXTURES (u = 0.25 is +Z FRONT!)
  // =========================================================================
  function createHeroHanbokTex() {
    return makeCanvasTex(1024, 512, (ctx, w, h) => {
      // Soft painterly mint-emerald base with gentle bottom-edge shadow gradient
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0.0, '#62D09C');
      bg.addColorStop(0.55, '#42B37F');
      bg.addColorStop(1.0, '#277D56');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Crisp fine vertical hanbok fabric ribs & woven texture
      for (let x = 0; x < w; x += 14) {
        ctx.fillStyle = (x % 28 === 0) ? 'rgba(255,255,255,0.10)' : 'rgba(15, 65, 42, 0.24)';
        ctx.fillRect(x, 0, 5, h);
      }

      const fx = w * 0.25;
      // Traditional white wrap collar (dongjeong) + dark ink seam
      ctx.fillStyle = '#FAF6EB';
      ctx.strokeStyle = '#181414';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(fx - 76, 30);
      ctx.lineTo(fx + 22, 198);
      ctx.lineTo(fx + 82, 30);
      ctx.lineTo(fx + 46, 30);
      ctx.lineTo(fx + 14, 140);
      ctx.lineTo(fx - 42, 30);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // White chest ribbon bow (goreum) with hanging ties
      ctx.fillStyle = '#FFFDF5';
      ctx.beginPath(); ctx.ellipse(fx - 14, 194, 28, 13, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(fx + 28, 200, 26, 12, 0.28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(fx + 2, 204); ctx.lineTo(fx - 20, 272); ctx.lineTo(fx + 2, 278); ctx.lineTo(fx + 18, 206); ctx.closePath(); ctx.fill(); ctx.stroke();

      // Diagonal woven brown leather shoulder strap with brass-studded stitch pattern (frame_0001.jpg!)
      ctx.save();
      ctx.strokeStyle = '#1A130E';
      ctx.lineWidth = 44;
      ctx.beginPath(); ctx.moveTo(fx + 140, 82); ctx.lineTo(fx - 145, 420); ctx.stroke();
      ctx.strokeStyle = '#6B4222';
      ctx.lineWidth = 34;
      ctx.beginPath(); ctx.moveTo(fx + 140, 82); ctx.lineTo(fx - 145, 420); ctx.stroke();
      ctx.strokeStyle = '#DFBA7E';
      ctx.lineWidth = 8;
      ctx.setLineDash([12, 10]);
      ctx.beginPath(); ctx.moveTo(fx + 140, 82); ctx.lineTo(fx - 145, 420); ctx.stroke();
      ctx.restore();
    });
  }

  function createCaptainRobeTex() {
    return makeCanvasTex(1024, 512, (ctx, w, h) => {
      // Rich royal plum-burgundy gradient with subtle dark cloth fold lines (frame_0021.jpg!)
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0.0, '#8A2866');
      bg.addColorStop(0.55, '#6C1E52');
      bg.addColorStop(1.0, '#451235');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const fx = w * 0.25;
      // Cream-gold inner robe lapels + ink outline
      ctx.fillStyle = '#EFE4C2';
      ctx.strokeStyle = '#181414';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(fx - 92, 28);
      ctx.lineTo(fx - 18, 255);
      ctx.lineTo(fx + 56, 28);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Vertical inner cream-gold placket down to hem
      ctx.fillStyle = '#DEC272';
      ctx.fillRect(fx - 38, 224, 48, 286);
      ctx.strokeRect(fx - 38, 224, 48, 286);

      // Vertical shadow seam line on purple tunic
      ctx.strokeStyle = 'rgba(25, 6, 18, 0.35)';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(fx + 95, 110); ctx.lineTo(fx + 108, 490); ctx.stroke();

      // Bold crimson officer waist sash belt with hanging sash tails on left!
      const sashGrad = ctx.createLinearGradient(0, 272, 0, 338);
      sashGrad.addColorStop(0, '#E22C32');
      sashGrad.addColorStop(1, '#A81A20');
      ctx.fillStyle = sashGrad;
      ctx.fillRect(0, 274, w, 60);
      ctx.strokeStyle = '#181414';
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(0, 274); ctx.lineTo(w, 274); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 334); ctx.lineTo(w, 334); ctx.stroke();
      // Knotted bow + hanging crimson ribbon tails
      ctx.fillStyle = '#DC262C';
      ctx.beginPath(); ctx.ellipse(fx - 102, 304, 30, 18, 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(fx - 115, 322); ctx.lineTo(fx - 134, 425); ctx.lineTo(fx - 104, 430); ctx.lineTo(fx - 96, 324); ctx.closePath(); ctx.fill(); ctx.stroke();
    });
  }

  function createSamuraiArmorTex(style) {
    return makeCanvasTex(512, 512, (ctx, w, h) => {
      const fx = w * 0.25;
      if (style === 'red') {
        // Authentic horizontal laced red-lacquer O-Yoroi lamellar armor (frame_0009.jpg!)
        ctx.fillStyle = '#7E281C';
        ctx.fillRect(0, 0, w, h);
        for (let y = 36; y < h - 24; y += 40) {
          ctx.fillStyle = (y % 80 === 36) ? '#C64C32' : '#963424';
          ctx.fillRect(0, y, w, 30);
          ctx.strokeStyle = '#1E100C';
          ctx.lineWidth = 5;
          ctx.strokeRect(0, y, w, 30);
          ctx.fillStyle = '#ECC864';
          for (let x = 14; x < w; x += 32) ctx.fillRect(x, y + 11, 10, 6);
        }
      } else if (style === 'teal') {
        // Teal samurai haori vest + crimson center band + gold braided chest cords
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#38B2AC');
        g.addColorStop(1, '#1E6E6A');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#B83C2E';
        ctx.strokeStyle = '#181414';
        ctx.lineWidth = 6;
        ctx.fillRect(fx - 26, 70, 52, 360);
        ctx.strokeRect(fx - 26, 70, 52, 360);
        ctx.strokeStyle = '#F2CF56';
        ctx.lineWidth = 14;
        ctx.beginPath(); ctx.arc(fx, 130, 66, 0.08, Math.PI - 0.08); ctx.stroke();
      } else {
        // White samurai padded tunic with red-brown armor trim & waist belt
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#F5F2EB');
        g.addColorStop(1, '#CBC5BA');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#9E4228';
        ctx.strokeStyle = '#181414';
        ctx.lineWidth = 5;
        ctx.fillRect(0, 105, w, 34); ctx.strokeRect(0, 105, w, 34);
        ctx.fillRect(0, 315, w, 38); ctx.strokeRect(0, 315, w, 38);
      }
    });
  }

  // =========================================================================
  // 3. HIGH-DETAIL RICKSCLIPS CHARACTER RIG (Sleek capsule torso + feet!)
  // =========================================================================
  const sharedHeadShading = createHeadShadingTex();

  function buildCharacterRig(role = 'hero') {
    const root = new THREE.Group();
    const squashGroup = new THREE.Group();
    root.add(squashGroup);

    const bodyGroup = new THREE.Group();
    bodyGroup.position.set(0, 0.68, 0);
    squashGroup.add(bodyGroup);

    // Sleek RicksClips vertical-rounded-capsule torso (closer to frame_0001 / frame_0021 than a fat sphere!)
    let torsoTex;
    if (role === 'hero') torsoTex = createHeroHanbokTex();
    else if (role === 'captain') torsoTex = createCaptainRobeTex();
    else if (role === 'samurai_red') torsoTex = createSamuraiArmorTex('red');
    else if (role === 'samurai_teal') torsoTex = createSamuraiArmorTex('teal');
    else torsoTex = createSamuraiArmorTex('white');

    const torsoGeo = new THREE.SphereGeometry(0.36, 30, 26);
    const sx = role === 'captain' ? 1.12 : 0.94;
    const sy = role === 'captain' ? 1.38 : 1.32;
    torsoGeo.scale(sx, sy, 0.80);
    const torso = new THREE.Mesh(torsoGeo, charMat(0xffffff, { map: torsoTex }));
    torso.position.set(0, 0.42, 0);
    torso.castShadow = true;
    addInkOutline(torso, 1.075, 1.055, 1.075);
    bodyGroup.add(torso);

    // Head Group
    const headGroup = new THREE.Group();
    headGroup.position.set(0, role === 'captain' ? 1.24 : 1.16, 0);
    bodyGroup.add(headGroup);

    const headGeo = new THREE.SphereGeometry(0.44, 34, 28);
    headGeo.scale(1.05, 0.95, 0.88);
    const headMesh = new THREE.Mesh(headGeo, charMat(0xffffff, { map: sharedHeadShading }));
    headMesh.castShadow = true;
    addInkOutline(headMesh, 1.068);
    headGroup.add(headMesh);

    // Dark hair cap with fine radial brush-stroke hair texture!
    const hairTex = makeCanvasTex(512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#252122';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(95, 86, 82, 0.35)';
      ctx.lineWidth = 4;
      for (let x = 0; x < w; x += 22) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 12, h); ctx.stroke();
      }
    });
    const hairMat = charMat(0xffffff, { map: hairTex });
    const hairCapGeo = new THREE.SphereGeometry(0.456, 30, 18, 0, Math.PI * 2, 0, Math.PI * 0.48);
    hairCapGeo.scale(1.05, 0.96, 0.89);
    const hairCap = new THREE.Mesh(hairCapGeo, hairMat);
    hairCap.rotation.x = -0.34;
    addInkOutline(hairCap, 1.055);
    headGroup.add(hairCap);

    // Role-specific detailed historical headwear
    const shockLines = new THREE.Group();
    if (role === 'hero') {
      // Authentic Joseon Manggeon woven horsehair cap + radial rib lines + gold forehead bead + topknot & golden Binyeo pin!
      const capRim = new THREE.Mesh(new THREE.TorusGeometry(0.435, 0.028, 10, 36), charMat(0x2E2826));
      capRim.rotation.x = Math.PI / 2 - 0.16;
      capRim.position.set(0, 0.23, -0.02);
      addInkOutline(capRim, 1.06);
      headGroup.add(capRim);

      // Gold forehead bead (gwanja)
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 12), charMat(0xF0CC52));
      bead.position.set(-0.08, 0.25, 0.39);
      addInkOutline(bead, 1.25);
      headGroup.add(bead);

      // Topknot (sangtu) + golden hairpin (binyeo) with round end knobs!
      const bun = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.105, 0.16, 16), hairMat);
      bun.position.set(0, 0.45, -0.05);
      addInkOutline(bun, 1.15);
      headGroup.add(bun);

      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.36, 8), charMat(0xF2CB50));
      pin.rotation.z = Math.PI / 2;
      pin.position.set(0, 0.47, -0.05);
      addInkOutline(pin, 1.28);
      headGroup.add(pin);
      for (const sxKnob of [-0.18, 0.18]) {
        const k = new THREE.Mesh(new THREE.SphereGeometry(0.030, 8, 8), charMat(0xF2CB50));
        k.position.set(sxKnob, 0.47, -0.05);
        addInkOutline(k, 1.25);
        headGroup.add(k);
      }
    } else if (role === 'captain') {
      // Detailed Joseon Officer Jeonrip Hat: wide flat brim + crimson tasseled dome + gold finial + emerald peacock feather!
      const hat = new THREE.Group();
      hat.position.set(0, 0.33, -0.02);
      hat.rotation.x = -0.14;

      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.042, 32), charMat(0x262326));
      addInkOutline(brim, 1.04);
      hat.add(brim);

      // Crimson tasseled dome texture
      const domeTex = makeCanvasTex(256, 256, (ctx, w, h) => {
        ctx.fillStyle = '#C42228';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#6E1014';
        ctx.lineWidth = 4;
        for (let x = 0; x < w; x += 14) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
        }
        ctx.fillStyle = '#E8C248';
        ctx.fillRect(0, h - 24, w, 16);
      });
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.36, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
        charMat(0xffffff, { map: domeTex })
      );
      dome.scale.set(1.0, 0.76, 1.0);
      dome.position.y = 0.01;
      addInkOutline(dome, 1.06);
      hat.add(dome);

      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), charMat(0xECC850));
      finial.position.y = 0.29;
      addInkOutline(finial, 1.2);
      hat.add(finial);

      // Emerald peacock feather plume with dark eye tip!
      const plume = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.020, 0.34, 10), charMat(0x2EA892));
      plume.position.set(0.11, 0.37, -0.04);
      plume.rotation.z = -0.22;
      addInkOutline(plume, 1.18);
      hat.add(plume);
      headGroup.add(hat);

      // 4 Bold Comic Shock Lines (frame_0024.jpg!)
      const lineMat = new THREE.MeshBasicMaterial({ color: INK_COLOR });
      [[-0.64, 0.16, 0.35], [-0.62, -0.10, -0.32], [0.64, 0.16, -0.35], [0.62, -0.10, 0.32]].forEach(([lx, ly, rz]) => {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.036, 0.03), lineMat);
        bar.position.set(lx, ly, 0.22);
        bar.rotation.z = rz;
        shockLines.add(bar);
      });
      shockLines.visible = false;
      headGroup.add(shockLines);
    } else if (role === 'samurai_red') {
      const knot = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 0.22, 12), hairMat);
      knot.position.set(0, 0.43, -0.04);
      knot.rotation.x = 0.55;
      addInkOutline(knot, 1.16);
      headGroup.add(knot);
    } else if (role === 'samurai_teal') {
      const jingasa = new THREE.Mesh(new THREE.ConeGeometry(0.64, 0.22, 28), charMat(0x262B34));
      jingasa.position.set(0, 0.38, -0.04);
      jingasa.rotation.x = -0.16;
      addInkOutline(jingasa, 1.05);
      headGroup.add(jingasa);
    } else {
      const hachi = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.032, 10, 32), charMat(0xF2EFE6));
      hachi.rotation.x = Math.PI / 2 - 0.18;
      hachi.position.set(0, 0.24, 0);
      addInkOutline(hachi, 1.06);
      headGroup.add(hachi);
      // Fluttering headband knot tail on back-right!
      const knotTail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.04), charMat(0xF2EFE6));
      knotTail.position.set(0.42, 0.26, -0.16);
      knotTail.rotation.z = 0.42;
      addInkOutline(knotTail, 1.15);
      headGroup.add(knotTail);
    }

    // Swappable curved front face patch
    const hasGoatee = (role === 'captain');
    const faceTextures = {};
    [
      'determined_sneak', 'squint_effort', 'happy_laugh', 'wide_shock',
      'worried_gaze', 'proud_idea', 'smug_chill', 'unimpressed',
      'curious_squint', 'panic_sweat'
    ].forEach(e => { faceTextures[e] = createFaceTexture(e, hasGoatee); });

    const faceGeo = new THREE.SphereGeometry(0.456, 26, 22, -Math.PI * 0.34, Math.PI * 0.68, Math.PI * 0.22, Math.PI * 0.58);
    faceGeo.scale(1.05, 0.95, 0.88);
    faceGeo.rotateY(Math.PI / 2);
    const faceMat = new THREE.MeshBasicMaterial({
      map: faceTextures.determined_sneak,
      transparent: true,
      depthWrite: false
    });
    headGroup.add(new THREE.Mesh(faceGeo, faceMat));

    // Articulated slim ink-black stick limbs WITH real little horizontal feet on legs!
    const stickMat = new THREE.MeshBasicMaterial({ color: INK_COLOR });
    function makeLimb(upperLen, lowerLen, radius = 0.025, hasFoot = false) {
      const shoulder = new THREE.Group();
      const uMesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, upperLen, 10), stickMat);
      uMesh.position.y = -upperLen / 2;
      shoulder.add(uMesh);
      const elbow = new THREE.Group();
      elbow.position.y = -upperLen;
      elbow.add(new THREE.Mesh(new THREE.SphereGeometry(radius * 1.18, 8, 8), stickMat));
      const lMesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, lowerLen, 10), stickMat);
      lMesh.position.y = -lowerLen / 2;
      elbow.add(lMesh);
      const tip = new THREE.Group();
      tip.position.y = -lowerLen;
      if (hasFoot) {
        // Authentic RicksClips little horizontal stick foot!
        const foot = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.95, radius * 0.95, 0.16, 8), stickMat);
        foot.rotation.x = Math.PI / 2;
        foot.position.set(0, 0.015, 0.065);
        tip.add(foot);
      } else {
        tip.add(new THREE.Mesh(new THREE.SphereGeometry(radius * 1.65, 8, 8), stickMat));
      }
      elbow.add(tip);
      shoulder.add(elbow);
      return { root: shoulder, elbow, tip };
    }

    const armL = makeLimb(0.32, 0.30, 0.024, false);
    armL.root.position.set(-0.31, 0.62, 0.04);
    bodyGroup.add(armL.root);

    const armR = makeLimb(0.32, 0.30, 0.024, false);
    armR.root.position.set(0.31, 0.62, 0.04);
    bodyGroup.add(armR.root);

    const legL = makeLimb(0.36, 0.36, 0.026, true);
    legL.root.position.set(-0.15, -0.01, 0);
    bodyGroup.add(legL.root);

    const legR = makeLimb(0.36, 0.36, 0.026, true);
    legR.root.position.set(0.15, -0.01, 0);
    bodyGroup.add(legR.root);

    // Soft grounded contact shadow blob beneath character feet!
    const shadowTex = makeCanvasTex(128, 128, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, 8, w / 2, h / 2, 58);
      g.addColorStop(0, 'rgba(10, 8, 12, 0.42)');
      g.addColorStop(1, 'rgba(10, 8, 12, 0.0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
    const footShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.55),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    );
    footShadow.rotation.x = -Math.PI / 2;
    footShadow.position.y = 0.018;
    root.add(footShadow);

    let currentExpr = 'determined_sneak';
    function setExpression(name) {
      if (currentExpr === name || !faceTextures[name]) return;
      currentExpr = name;
      faceMat.map = faceTextures[name];
      faceMat.needsUpdate = true;
      if (role === 'captain') {
        shockLines.visible = (name === 'panic_sweat');
      }
    }

    return {
      root, squashGroup, bodyGroup, headGroup, footShadow,
      armL, armR, legL, legR, shockLines,
      setExpression, getExpression: () => currentExpr
    };
  }

  // =========================================================================
  // 4. GLOSSY CAST-IRON FLYING THUNDER BOMB (PBR metallic + moonlit glints)
  // =========================================================================
  function buildFlyingThunderBomb(radius = 0.22) {
    const g = new THREE.Group();
    const bumpTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 600; i++) {
        const v = 100 + (i * 37) % 60;
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect((i * 73) % w, (i * 41) % h, 5, 5);
      }
    }, 1, 1, true);

    const ironMat = new THREE.MeshStandardMaterial({
      color: 0x252830,
      roughness: 0.30,
      metalness: 0.72,
      bumpMap: bumpTex,
      bumpScale: 0.012
    });
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(radius, 28, 22), ironMat);
    sphere.castShadow = true;
    addInkOutline(sphere, 1.065);
    g.add(sphere);

    const seam = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.01, radius * 0.04, 8, 30), pbrMat(0x1B1E24, { roughness: 0.45, metalness: 0.6 }));
    seam.rotation.x = Math.PI / 2;
    g.add(seam);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.25, radius * 0.30, radius * 0.22, 12), pbrMat(0x4E463A, { roughness: 0.5, metalness: 0.5 }));
    cap.position.y = radius * 0.96;
    g.add(cap);

    const fuse = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.055, radius * 0.055, radius * 0.26, 8), pbrMat(0xA68A62));
    fuse.position.set(radius * 0.06, radius * 1.14, 0);
    fuse.rotation.z = -0.35;
    g.add(fuse);

    // Soft bright specular reflection spot (iconic in frame_0001, 0005, 0017, 0024!)
    const glintTex = makeCanvasTex(128, 128, (ctx, w, h) => {
      const rg = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, 58);
      rg.addColorStop(0, 'rgba(255, 252, 240, 0.92)');
      rg.addColorStop(0.45, 'rgba(215, 228, 245, 0.32)');
      rg.addColorStop(1, 'rgba(215, 228, 245, 0.0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, w, h);
    });
    const glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    glint.scale.set(radius * 0.95, radius * 0.95, 1);
    glint.position.set(radius * 0.38, radius * 0.42, radius * 0.72);
    g.add(glint);

    return g;
  }

  window.RC = {
    INK_COLOR,
    charMat,
    pbrMat,
    addInkOutline,
    makeCanvasTex,
    buildCharacterRig,
    buildFlyingThunderBomb
  };
})();
