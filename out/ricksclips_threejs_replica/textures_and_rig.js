// RicksClips3000 Three.js Replica — Procedural Textures, Toon Shaders & Prisoner Rig
// Modelled frame-by-frame after @RicksClips3000 "The Prisoner Who Tunneled Into a Bank" (7dGWuCeZ8Ic)

(function () {
  const INK_COLOR = 0x161414;

  // 3-step sharp cel-shading gradient map for MeshToonMaterial
  let _toonGrad = null;
  function getToonGradient() {
    if (_toonGrad) return _toonGrad;
    const data = new Uint8Array([
      118, 118, 118, 255,
      188, 188, 188, 255,
      248, 248, 248, 255
    ]);
    const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.needsUpdate = true;
    _toonGrad = tex;
    return tex;
  }

  function toonMat(color, opts = {}) {
    return new THREE.MeshToonMaterial(Object.assign({
      color,
      gradientMap: getToonGradient(),
    }, opts));
  }

  function inkOutlineMat() {
    return new THREE.MeshBasicMaterial({
      color: INK_COLOR,
      side: THREE.BackSide
    });
  }

  // Adds crisp inverted-hull black ink outline around a mesh (RicksClips signature look)
  function addInkOutline(mesh, scaleFactor = 1.06) {
    const out = new THREE.Mesh(mesh.geometry, inkOutlineMat());
    out.scale.setScalar(scaleFactor);
    out.renderOrder = -1;
    mesh.add(out);
    return out;
  }

  function makeCanvasTex(w, h, drawFn, repeatX = 1, repeatY = 1) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    if (repeatX !== 1 || repeatY !== 1) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeatX, repeatY);
    }
    tex.needsUpdate = true;
    return tex;
  }

  // =========================================================================
  // 1. PRISONER FACIAL EXPRESSION PACK (11 exact RicksClips expressions)
  // =========================================================================
  function createFaceTexture(expr) {
    return makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = '#141212';
      ctx.fillStyle = '#141212';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const cx = w * 0.5;
      const eyeY = h * 0.44;
      const eyeGap = 62;
      const mouthY = h * 0.65;

      function drawGrittedTeeth(x, y, rw, rh) {
        ctx.save();
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#141212';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.roundRect(x - rw / 2, y - rh / 2, rw, rh, 14);
        ctx.fill();
        ctx.stroke();
        // Horizontal center bite line
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(x - rw / 2 + 4, y);
        ctx.lineTo(x + rw / 2 - 4, y);
        ctx.stroke();
        // Vertical teeth dividers
        const cols = 4;
        for (let i = 1; i < cols; i++) {
          const tx = x - rw / 2 + (rw * i) / cols;
          ctx.beginPath();
          ctx.moveTo(tx, y - rh / 2 + 2);
          ctx.lineTo(tx, y + rh / 2 - 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (expr === 'angry_grit') {
        // Determined furrowed eyebrows + solid dot eyes + clenched rectangular teeth
        ctx.lineWidth = 14;
        // Left brow
        ctx.beginPath(); ctx.moveTo(cx - eyeGap - 34, eyeY - 38); ctx.lineTo(cx - eyeGap + 28, eyeY - 18); ctx.stroke();
        // Right brow
        ctx.beginPath(); ctx.moveTo(cx + eyeGap + 34, eyeY - 38); ctx.lineTo(cx + eyeGap - 28, eyeY - 18); ctx.stroke();
        // Eyes
        ctx.beginPath(); ctx.arc(cx - eyeGap, eyeY, 17, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + eyeGap, eyeY, 17, 0, Math.PI * 2); ctx.fill();
        drawGrittedTeeth(cx, mouthY, 132, 54);
      } else if (expr === 'wide_shock') {
        // Huge white wide-open eyes with tiny pupils + open surprised mouth (frame 0.8s)
        for (const s of [-1, 1]) {
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#141212';
          ctx.lineWidth = 11;
          ctx.beginPath(); ctx.arc(cx + s * eyeGap, eyeY, 38, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#141212';
          ctx.beginPath(); ctx.arc(cx + s * eyeGap, eyeY + 2, 10, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#2B1418';
        ctx.strokeStyle = '#141212';
        ctx.lineWidth = 10;
        ctx.beginPath(); ctx.ellipse(cx, mouthY + 8, 28, 36, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (expr === 'grit_wide') {
        // Wide white eyes with fierce pupils + wide clenched teeth (frame 1.0s)
        for (const s of [-1, 1]) {
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#141212';
          ctx.lineWidth = 10;
          ctx.beginPath(); ctx.ellipse(cx + s * eyeGap, eyeY, 34, 24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#141212';
          ctx.beginPath(); ctx.arc(cx + s * eyeGap, eyeY, 9, 0, Math.PI * 2); ctx.fill();
        }
        drawGrittedTeeth(cx, mouthY + 4, 140, 56);
      } else if (expr === 'smirk') {
        // Confident flat brow + solid eyes + cheeky curved smirk (frame 1.2s-1.6s)
        ctx.lineWidth = 13;
        ctx.beginPath(); ctx.moveTo(cx - eyeGap - 36, eyeY - 26); ctx.lineTo(cx - eyeGap + 30, eyeY - 18); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx + eyeGap - 30, eyeY - 18); ctx.lineTo(cx + eyeGap + 36, eyeY - 26); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx - eyeGap, eyeY + 4, 18, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + eyeGap, eyeY + 4, 18, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(cx - 40, mouthY - 4);
        ctx.quadraticCurveTo(cx + 8, mouthY + 34, cx + 48, mouthY - 10);
        ctx.stroke();
      } else if (expr === 'puffed_strain') {
        // Closed tight horizontal eyes + tiny scrunched mouth + red cheek blush (frame 1.8s-2.0s)
        ctx.fillStyle = 'rgba(255, 130, 120, 0.35)';
        ctx.beginPath(); ctx.arc(cx - 125, mouthY - 8, 34, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + 125, mouthY - 8, 34, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 14;
        ctx.beginPath(); ctx.moveTo(cx - eyeGap - 32, eyeY); ctx.lineTo(cx - eyeGap + 24, eyeY + 6); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx + eyeGap - 24, eyeY + 6); ctx.lineTo(cx + eyeGap + 32, eyeY); ctx.stroke();
        // Tiny scrunched 'w' / pinch mouth
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(cx - 18, mouthY + 8);
        ctx.lineTo(cx - 4, mouthY - 4);
        ctx.lineTo(cx + 6, mouthY + 8);
        ctx.lineTo(cx + 18, mouthY - 2);
        ctx.stroke();
      } else if (expr === 'wide_happy') {
        // Popping up out of vault floor: huge joyful white eyes + open D smile (frame 4.4s-4.6s)
        for (const s of [-1, 1]) {
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#141212';
          ctx.lineWidth = 11;
          ctx.beginPath(); ctx.arc(cx + s * eyeGap, eyeY, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#141212';
          ctx.beginPath(); ctx.arc(cx + s * eyeGap, eyeY, 12, 0, Math.PI * 2); ctx.fill();
        }
        // D-shaped smile
        ctx.fillStyle = '#2B1418';
        ctx.strokeStyle = '#141212';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(cx - 58, mouthY - 12);
        ctx.lineTo(cx + 58, mouthY - 12);
        ctx.quadraticCurveTo(cx + 54, mouthY + 52, cx, mouthY + 52);
        ctx.quadraticCurveTo(cx - 54, mouthY + 52, cx - 58, mouthY - 12);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Pink tongue
        ctx.fillStyle = '#E87382';
        ctx.beginPath(); ctx.ellipse(cx, mouthY + 34, 28, 12, 0, 0, Math.PI * 2); ctx.fill();
      } else if (expr === 'grit_strain') {
        // Holding golden manhole cover on head: tight shut eyes + clenched teeth (frame 4.8s-5.0s)
        ctx.lineWidth = 15;
        ctx.beginPath(); ctx.moveTo(cx - eyeGap - 34, eyeY + 4); ctx.lineTo(cx - eyeGap + 28, eyeY + 8); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx + eyeGap - 28, eyeY + 8); ctx.lineTo(cx + eyeGap + 34, eyeY + 4); ctx.stroke();
        drawGrittedTeeth(cx, mouthY + 4, 150, 62);
      } else if (expr === 'big_grin') {
        // Huge solid shiny dark eyes + big proud open smile with white top teeth + pink tongue (frame 5.2s-5.5s)
        for (const s of [-1, 1]) {
          ctx.fillStyle = '#141212';
          ctx.beginPath(); ctx.arc(cx + s * eyeGap, eyeY, 34, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.arc(cx + s * eyeGap - 10, eyeY - 10, 9, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#2B1418';
        ctx.strokeStyle = '#141212';
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(cx - 72, mouthY - 18);
        ctx.lineTo(cx + 72, mouthY - 18);
        ctx.quadraticCurveTo(cx + 68, mouthY + 62, cx, mouthY + 62);
        ctx.quadraticCurveTo(cx - 68, mouthY + 62, cx - 72, mouthY - 18);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // White top teeth bar
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(cx - 56, mouthY - 12, 112, 18);
        // Pink tongue
        ctx.fillStyle = '#EA6F80';
        ctx.beginPath(); ctx.ellipse(cx, mouthY + 38, 36, 16, 0, 0, Math.PI * 2); ctx.fill();
      } else if (expr === 'smug_grin') {
        // Stuffing cash into bag: sly lowered brows + shiny dark eyes + cocky toothy side-grin (frame 7.8s-8.1s)
        ctx.lineWidth = 12;
        ctx.beginPath(); ctx.moveTo(cx - eyeGap - 38, eyeY - 26); ctx.lineTo(cx - eyeGap + 32, eyeY - 24); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx + eyeGap - 32, eyeY - 24); ctx.lineTo(cx + eyeGap + 38, eyeY - 26); ctx.stroke();
        for (const s of [-1, 1]) {
          ctx.fillStyle = '#141212';
          ctx.beginPath(); ctx.arc(cx + s * eyeGap, eyeY + 6, 28, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.arc(cx + s * eyeGap - 8, eyeY - 3, 8, 0, Math.PI * 2); ctx.fill();
        }
        // Asymmetric toothy smirk
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#141212';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(cx - 66, mouthY - 6);
        ctx.quadraticCurveTo(cx + 12, mouthY + 12, cx + 74, mouthY - 20);
        ctx.quadraticCurveTo(cx + 58, mouthY + 42, cx - 10, mouthY + 38);
        ctx.quadraticCurveTo(cx - 58, mouthY + 34, cx - 66, mouthY - 6);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      } else if (expr === 'excited_teeth') {
        // Wide white eyes + big excited clenched grin (frame 8.2s)
        for (const s of [-1, 1]) {
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#141212';
          ctx.lineWidth = 10;
          ctx.beginPath(); ctx.arc(cx + s * eyeGap, eyeY, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#141212';
          ctx.beginPath(); ctx.arc(cx + s * eyeGap, eyeY + 2, 11, 0, Math.PI * 2); ctx.fill();
        }
        drawGrittedTeeth(cx, mouthY + 8, 154, 62);
      } else {
        // annoyed_frown (frame 10.6s-11.1s): flat heavy annoyed brows + small side-frown
        ctx.lineWidth = 14;
        ctx.beginPath(); ctx.moveTo(cx - eyeGap - 34, eyeY - 22); ctx.lineTo(cx - eyeGap + 30, eyeY - 14); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx + eyeGap - 30, eyeY - 14); ctx.lineTo(cx + eyeGap + 34, eyeY - 22); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx - eyeGap, eyeY + 6, 16, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + eyeGap, eyeY + 6, 16, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(cx - 32, mouthY + 12);
        ctx.quadraticCurveTo(cx, mouthY - 4, cx + 32, mouthY + 10);
        ctx.stroke();
      }
    });
  }

  // =========================================================================
  // 2. ORANGE PRISON JUMPSUIT TEXTURE (Front buttons + V-collar, Back "CFSP")
  // =========================================================================
  function createJumpsuitTexture() {
    return makeCanvasTex(1024, 512, (ctx, w, h) => {
      // Base vivid RicksClips orange (rich saturated orange under toon lighting)
      ctx.fillStyle = '#DF6612';
      ctx.fillRect(0, 0, w, h);

      // Subtle vertical cel highlight + side shading
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0.0, 'rgba(0,0,0,0.20)');
      g.addColorStop(0.25, 'rgba(255,210,140,0.16)');
      g.addColorStop(0.5, 'rgba(255,220,160,0.10)');
      g.addColorStop(0.75, 'rgba(0,0,0,0.16)');
      g.addColorStop(1.0, 'rgba(0,0,0,0.22)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // UV mapping on Sphere/Capsule: u=0.25 is +Z (front), u=0.75 is -Z (back)
      const frontX = w * 0.25;
      const backX = w * 0.75;

      // White undershirt V-neck triangle at front top
      ctx.fillStyle = '#FFFDF8';
      ctx.strokeStyle = '#181414';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(frontX - 58, 40);
      ctx.lineTo(frontX, 170);
      ctx.lineTo(frontX + 58, 40);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Orange lapels
      ctx.fillStyle = '#DE6B14';
      ctx.beginPath();
      ctx.moveTo(frontX - 58, 40);
      ctx.lineTo(frontX - 88, 120);
      ctx.lineTo(frontX, 175);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(frontX + 58, 40);
      ctx.lineTo(frontX + 88, 120);
      ctx.lineTo(frontX, 175);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Center placket seam line
      ctx.strokeStyle = '#7A3408';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(frontX, 175);
      ctx.lineTo(frontX, 460);
      ctx.stroke();

      // 4 crisp white buttons with black ink outline
      for (let i = 0; i < 4; i++) {
        const by = 225 + i * 56;
        ctx.fillStyle = '#FFF8EE';
        ctx.strokeStyle = '#1A1414';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(frontX, by, 13, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }

      // Breast pocket on right side of chest
      ctx.strokeStyle = '#7A3408';
      ctx.lineWidth = 5;
      ctx.strokeRect(frontX + 52, 165, 68, 56);
      ctx.beginPath();
      ctx.moveTo(frontX + 52, 185);
      ctx.lineTo(frontX + 120, 185);
      ctx.stroke();

      // Back stencil "CFSP" (seen in frame 9.0s - 10.6s!)
      ctx.fillStyle = '#5C2606';
      ctx.font = '900 66px "Arial Black", Impact, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('CFSP', backX, 230);
    });
  }

  // =========================================================================
  // 3. BUILD COMPLETE ARTICULATED RICKSCLIPS PRISONER RIG
  // =========================================================================
  function buildPrisonerRig() {
    const root = new THREE.Group();
    root.name = 'PrisonerRoot';

    // Squash & stretch wrapper grounded at feet (y = 0)
    const squashGroup = new THREE.Group();
    root.add(squashGroup);

    // Body pivot around waist/hips (y = 0.62)
    const bodyGroup = new THREE.Group();
    bodyGroup.position.set(0, 0.62, 0);
    squashGroup.add(bodyGroup);

    // --- TORSO (Chubby rounded orange jumpsuit egg with thick ink outline; u=0.25 is +Z front!) ---
    const torsoGeo = new THREE.SphereGeometry(0.39, 28, 24);
    torsoGeo.scale(1.12, 1.08, 0.84);
    const torsoMat = toonMat(0xffffff, { map: createJumpsuitTexture() });
    const torso = new THREE.Mesh(torsoGeo, torsoMat);
    torso.position.set(0, 0.34, 0);
    torso.castShadow = true;
    addInkOutline(torso, 1.075);
    bodyGroup.add(torso);

    // --- HEAD GROUP ---
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.04, 0);
    bodyGroup.add(headGroup);

    // Big iconic white cartoon head
    const headGeo = new THREE.SphereGeometry(0.45, 32, 26);
    headGeo.scale(1.06, 0.94, 0.88);
    const headMesh = new THREE.Mesh(headGeo, toonMat(0xfffdf8));
    headMesh.castShadow = true;
    addInkOutline(headMesh, 1.068);
    headGroup.add(headMesh);

    // 3D Puffed Cheeks (hidden unless puffed_strain beat 1.78s-2.12s!)
    const cheekGeo = new THREE.SphereGeometry(0.17, 18, 16);
    const cheekMat = toonMat(0xfffaf4);
    const cheekL = new THREE.Mesh(cheekGeo, cheekMat);
    cheekL.position.set(-0.30, -0.14, 0.16);
    addInkOutline(cheekL, 1.12);
    const cheekR = new THREE.Mesh(cheekGeo, cheekMat);
    cheekR.position.set(0.30, -0.14, 0.16);
    addInkOutline(cheekR, 1.12);
    cheekL.visible = false;
    cheekR.visible = false;
    headGroup.add(cheekL, cheekR);

    // Rich dark-brown hair cap (upper hemisphere tilted slightly backward so white face stays huge)
    const hairMat = toonMat(0x4E2C14);
    const hairCapGeo = new THREE.SphereGeometry(0.468, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.50);
    hairCapGeo.scale(1.06, 0.95, 0.89);
    const hairCap = new THREE.Mesh(hairCapGeo, hairMat);
    hairCap.rotation.x = -0.34;
    addInkOutline(hairCap, 1.055);
    headGroup.add(hairCap);

    // Signature pointy vertical cowlick tuft on top center!
    const tuftGeo = new THREE.ConeGeometry(0.10, 0.30, 14);
    const tuft = new THREE.Mesh(tuftGeo, hairMat);
    tuft.position.set(0, 0.51, -0.02);
    tuft.rotation.z = -0.08;
    addInkOutline(tuft, 1.14);
    headGroup.add(tuft);

    // Sideburns on left & right of face
    const sbGeo = new THREE.BoxGeometry(0.10, 0.22, 0.18);
    const sbL = new THREE.Mesh(sbGeo, hairMat);
    sbL.position.set(-0.43, 0.04, 0.08);
    sbL.rotation.z = 0.12;
    const sbR = new THREE.Mesh(sbGeo, hairMat);
    sbR.position.set(0.43, 0.04, 0.08);
    sbR.rotation.z = -0.12;
    headGroup.add(sbL, sbR);

    // Miner's Headlamp Strap (white elastic band around forehead)
    const strapGeo = new THREE.TorusGeometry(0.445, 0.032, 10, 36);
    strapGeo.scale(1.04, 0.90, 1.0);
    const strap = new THREE.Mesh(strapGeo, toonMat(0xf5f5f5));
    strap.rotation.x = Math.PI / 2 - 0.10;
    strap.position.set(0, 0.22, 0.01);
    addInkOutline(strap, 1.05);
    headGroup.add(strap);

    // Headlamp chrome lamp housing at front forehead
    const lampGroup = new THREE.Group();
    lampGroup.position.set(0, 0.21, 0.42);
    headGroup.add(lampGroup);
    const lampBody = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.08, 16), toonMat(0x9ea7b0));
    lampBody.rotation.x = Math.PI / 2;
    addInkOutline(lampBody, 1.16);
    lampGroup.add(lampBody);
    const lampLens = new THREE.Mesh(new THREE.CircleGeometry(0.062, 16), new THREE.MeshBasicMaterial({ color: 0xfff8c8 }));
    lampLens.position.z = 0.045;
    lampGroup.add(lampLens);

    // Curved Front Face Expression Patch (swappable textures!)
    const faceTextures = {};
    const exprNames = [
      'angry_grit', 'wide_shock', 'grit_wide', 'smirk', 'puffed_strain',
      'wide_happy', 'grit_strain', 'big_grin', 'smug_grin', 'excited_teeth', 'annoyed_frown'
    ];
    exprNames.forEach(e => { faceTextures[e] = createFaceTexture(e); });

    // Curved spherical patch sitting cleanly 0.008m in front of head surface
    const faceGeo = new THREE.SphereGeometry(0.464, 24, 20, -Math.PI * 0.34, Math.PI * 0.68, Math.PI * 0.22, Math.PI * 0.58);
    faceGeo.scale(1.04, 0.94, 0.88);
    faceGeo.rotateY(Math.PI / 2); // face +Z
    const faceMat = new THREE.MeshBasicMaterial({
      map: faceTextures.angry_grit,
      transparent: true,
      depthWrite: false
    });
    const facePatch = new THREE.Mesh(faceGeo, faceMat);
    headGroup.add(facePatch);

    // --- STICK LIMBS (Thin ink-black articulated arms & legs) ---
    const stickMat = new THREE.MeshBasicMaterial({ color: INK_COLOR });

    function makeLimb(upperLen, lowerLen, radius = 0.028) {
      const shoulder = new THREE.Group();
      const upperMesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, upperLen, 10), stickMat);
      upperMesh.position.y = -upperLen / 2;
      shoulder.add(upperMesh);

      const elbow = new THREE.Group();
      elbow.position.y = -upperLen;
      const jointBall = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.15, 10, 10), stickMat);
      elbow.add(jointBall);

      const lowerMesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, lowerLen, 10), stickMat);
      lowerMesh.position.y = -lowerLen / 2;
      elbow.add(lowerMesh);

      const tip = new THREE.Group();
      tip.position.y = -lowerLen;
      const handBall = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.55, 10, 10), stickMat);
      tip.add(handBall);
      elbow.add(tip);

      shoulder.add(elbow);
      return { root: shoulder, elbow, tip };
    }

    const armL = makeLimb(0.32, 0.30, 0.026);
    armL.root.position.set(-0.33, 0.56, 0.04);
    bodyGroup.add(armL.root);

    const armR = makeLimb(0.32, 0.30, 0.026);
    armR.root.position.set(0.33, 0.56, 0.04);
    bodyGroup.add(armR.root);

    const legL = makeLimb(0.34, 0.34, 0.028);
    legL.root.position.set(-0.15, -0.02, 0);
    bodyGroup.add(legL.root);

    const legR = makeLimb(0.34, 0.34, 0.028);
    legR.root.position.set(0.15, -0.02, 0);
    bodyGroup.add(legR.root);

    // --- PROP 1: PRISON SHOVEL ("D.O.C." on dark steel blade) ---
    const shovel = new THREE.Group();
    const handleMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.05, 10), toonMat(0xC9985A));
    addInkOutline(handleMesh, 1.15);
    shovel.add(handleMesh);

    const gripRing = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.018, 8, 16), toonMat(0x363A3F));
    gripRing.position.y = 0.55;
    shovel.add(gripRing);

    const bladeTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#3B4845';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#9AA8A4';
      ctx.lineWidth = 8;
      ctx.strokeRect(18, 18, w - 36, h - 36);
      ctx.fillStyle = '#EAEFEA';
      ctx.font = 'bold 46px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('D.O.C.', w / 2, h * 0.48);
      ctx.font = 'bold 22px Arial, sans-serif';
      ctx.fillText('PRISON', w / 2, h * 0.65);
    });
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(-0.14, 0.20);
    bladeShape.lineTo(0.14, 0.20);
    bladeShape.lineTo(0.12, -0.10);
    bladeShape.quadraticCurveTo(0, -0.26, 0, -0.26);
    bladeShape.quadraticCurveTo(-0.12, -0.10, -0.14, 0.20);
    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.022, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008 });
    bladeGeo.center();
    const bladeMesh = new THREE.Mesh(bladeGeo, toonMat(0xffffff, { map: bladeTex }));
    bladeMesh.position.y = -0.64;
    addInkOutline(bladeMesh, 1.10);
    shovel.add(bladeMesh);
    shovel.visible = false;
    bodyGroup.add(shovel);

    let currentExpr = 'angry_grit';
    function setExpression(name) {
      if (currentExpr === name || !faceTextures[name]) return;
      currentExpr = name;
      faceMat.map = faceTextures[name];
      faceMat.needsUpdate = true;
      const isPuffed = (name === 'puffed_strain');
      cheekL.visible = isPuffed;
      cheekR.visible = isPuffed;
    }

    return {
      root,
      squashGroup,
      bodyGroup,
      headGroup,
      headMesh,
      cheekL,
      cheekR,
      armL,
      armR,
      legL,
      legR,
      shovel,
      setExpression,
      getExpression: () => currentExpr
    };
  }

  // Build Money Sack ("$" + "No. 7")
  function buildMoneySack() {
    const g = new THREE.Group();
    const sackTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#E6D6A5';
      ctx.fillRect(0, 0, w, h);
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, 'rgba(255,250,220,0.2)');
      grad.addColorStop(1, 'rgba(120,90,45,0.35)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      // Draw front green "$" + "No. 7" on both sides so visible from front & angle
      for (const cx of [w * 0.25, w * 0.75]) {
        ctx.fillStyle = '#2E8B44';
        ctx.font = '900 138px "Arial Black", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('$', cx, h * 0.45);
        ctx.fillStyle = '#4B3A26';
        ctx.font = 'bold 46px Georgia, serif';
        ctx.fillText('No. 7', cx, h * 0.72);
      }
    });
    const bodyGeo = new THREE.SphereGeometry(0.42, 24, 18);
    bodyGeo.scale(1.06, 0.92, 0.95);
    const body = new THREE.Mesh(bodyGeo, toonMat(0xffffff, { map: sackTex }));
    body.position.y = 0.36;
    body.castShadow = true;
    addInkOutline(body, 1.055);
    g.add(body);

    // Open / gathered top collar of the bag
    const collarGeo = new THREE.CylinderGeometry(0.32, 0.22, 0.22, 16, 1, true);
    const collar = new THREE.Mesh(collarGeo, toonMat(0xDFCE98, { side: THREE.DoubleSide }));
    collar.position.y = 0.76;
    g.add(collar);

    // Dark interior when open
    const innerHole = new THREE.Mesh(new THREE.CircleGeometry(0.28, 16), new THREE.MeshBasicMaterial({ color: 0x1A130C }));
    innerHole.rotation.x = -Math.PI / 2;
    innerHole.position.y = 0.75;
    g.add(innerHole);

    // Rope tie ring
    const rope = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.032, 8, 20), toonMat(0x8C6239));
    rope.rotation.x = Math.PI / 2;
    rope.position.y = 0.70;
    g.add(rope);

    return { group: g, collar, innerHole, rope };
  }

  // Build Banded Cash Stack prop
  function buildCashBundle(scale = 1.0) {
    const tex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#D6E8CF';
      ctx.fillRect(0, 0, w, h);
      // Horizontal stacked bill lines
      ctx.strokeStyle = '#92B08A';
      ctx.lineWidth = 3;
      for (let y = 12; y < h; y += 14) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      // Yellow currency strap band
      ctx.fillStyle = '#F2E04E';
      ctx.fillRect(w * 0.36, 0, w * 0.28, h);
      ctx.strokeStyle = '#A8941B';
      ctx.lineWidth = 4;
      ctx.strokeRect(w * 0.36, 0, w * 0.28, h);
    });
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(0.42 * scale, 0.24 * scale, 0.26 * scale),
      toonMat(0xffffff, { map: tex })
    );
    addInkOutline(m, 1.05);
    return m;
  }

  window.RC = {
    INK_COLOR,
    getToonGradient,
    toonMat,
    inkOutlineMat,
    addInkOutline,
    makeCanvasTex,
    buildPrisonerRig,
    buildMoneySack,
    buildCashBundle
  };
})();
