// RicksClips3000 2.5D Hybrid — 2D Hand-Drawn Flipbook Characters (12fps "on twos")
// Upgraded Point C (Grease Pencil 3D Feel):
//   1. Real alpha-cutout silhouette shadow casting (alphaTest + customDepthMaterial)
//   2. 12fps organic "Boiling Line" UV wobble shader (Grease Pencil Noise Modifier feel)
//   3. Hybrid 3D Outlined Props (inverted-hull outline ala pmndrs/drei Outlines):
//      - Rival Boss: 3D specular Top Hat with gold band + ink hull outline
//      - Young Engineer: 3D metallic Hacksaw with ink hull outline during sawing_crouch

(function () {
  const INK = '#161214';
  const boilUniforms = [];

  function setBoilTime(t) {
    const f12 = Math.floor(t * 12.0);
    for (let i = 0; i < boilUniforms.length; i++) {
      boilUniforms[i].value = f12;
    }
  }

  // Inverted-hull 3D outline helper (vanilla Three.js port of pmndrs/drei <Outlines />)
  function addInvertedHullOutline(mesh, thickness = 0.022, color = 0x161214) {
    const outlineMat = new THREE.ShaderMaterial({
      uniforms: {
        uThickness: { value: thickness },
        uColor: { value: new THREE.Color(color) }
      },
      vertexShader: /* glsl */ `
        uniform float uThickness;
        void main() {
          vec3 extruded = position + normalize(normal) * uThickness;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(extruded, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        void main() {
          gl_FragColor = vec4(uColor, 1.0);
        }
      `,
      side: THREE.BackSide,
      depthWrite: true
    });
    const hull = new THREE.Mesh(mesh.geometry, outlineMat);
    hull.castShadow = false;
    hull.receiveShadow = false;
    hull.userData.skipOutline = true;
    mesh.add(hull);
    return hull;
  }

  function build3DTopHat() {
    const g = new THREE.Group();

    const silkMat = new THREE.MeshStandardMaterial({
      color: 0x1a1c26,
      roughness: 0.34,
      metalness: 0.18
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf0be38,
      roughness: 0.28,
      metalness: 0.65
    });

    // Tall silk crown with subtle top flare (ref_023!)
    const crownGeo = new THREE.CylinderGeometry(0.20, 0.175, 0.30, 20);
    const crown = new THREE.Mesh(crownGeo, silkMat);
    crown.position.y = 0.16;
    crown.castShadow = true;
    crown.receiveShadow = true;
    addInvertedHullOutline(crown, 0.015, 0x141016);
    g.add(crown);

    // Gold satin ribbon band
    const bandGeo = new THREE.CylinderGeometry(0.183, 0.180, 0.048, 20);
    const band = new THREE.Mesh(bandGeo, goldMat);
    band.position.y = 0.045;
    band.castShadow = true;
    g.add(band);

    // Wide sculpted brim
    const brimGeo = new THREE.CylinderGeometry(0.29, 0.295, 0.028, 24);
    const brim = new THREE.Mesh(brimGeo, silkMat);
    brim.position.y = 0.014;
    brim.castShadow = true;
    brim.receiveShadow = true;
    addInvertedHullOutline(brim, 0.014, 0x141016);
    g.add(brim);

    return g;
  }

  function build3DHacksaw() {
    const g = new THREE.Group();

    const frameMat = new THREE.MeshStandardMaterial({ color: 0x245da0, roughness: 0.35, metalness: 0.55 });
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0xe2eaf2, roughness: 0.22, metalness: 0.82 });
    const handleMat = new THREE.MeshStandardMaterial({ color: 0xc93a2b, roughness: 0.55, metalness: 0.05 });

    // Top bar
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.032, 0.028), frameMat);
    topBar.position.set(0.02, 0.12, 0);
    topBar.castShadow = true;
    addInvertedHullOutline(topBar, 0.008, 0x141016);
    g.add(topBar);

    // Front & back vertical struts
    const frontStrut = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.026), frameMat);
    frontStrut.position.set(0.235, 0.06, 0);
    frontStrut.castShadow = true;
    addInvertedHullOutline(frontStrut, 0.007, 0x141016);
    g.add(frontStrut);

    const backStrut = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.026), frameMat);
    backStrut.position.set(-0.195, 0.06, 0);
    backStrut.castShadow = true;
    addInvertedHullOutline(backStrut, 0.007, 0x141016);
    g.add(backStrut);

    // Silver serrated blade
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.018, 0.008), bladeMat);
    blade.position.set(0.02, 0.0, 0);
    blade.castShadow = true;
    addInvertedHullOutline(blade, 0.005, 0x141016);
    g.add(blade);

    // Red wooden grip handle
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.065, 0.042), handleMat);
    handle.position.set(-0.25, 0.06, 0);
    handle.castShadow = true;
    addInvertedHullOutline(handle, 0.008, 0x141016);
    g.add(handle);

    return g;
  }

  function make2DPlane(width, height, canvasW = 512, canvasH = 704) {
    const canvas = document.createElement('canvas');
    canvas.width = canvasW;
    canvas.height = canvasH;
    const ctx = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;

    // 12fps Grease-Pencil Boiling Line UV wobble via onBeforeCompile
    const uBoilFrame = { value: 0.0 };
    boilUniforms.push(uBoilFrame);

    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: false,
      alphaTest: 0.32,
      side: THREE.DoubleSide,
      depthWrite: true
    });
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uBoilFrame = uBoilFrame;
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform float uBoilFrame;`
        )
        .replace(
          '#include <map_fragment>',
          `#ifdef USE_MAP
            vec2 boilUv = vUv;
            float bPhase = uBoilFrame * 1.73;
            boilUv.x += sin(vUv.y * 42.0 + bPhase) * 0.0014;
            boilUv.y += cos(vUv.x * 38.0 - bPhase * 1.27) * 0.0014;
            vec4 sampledDiffuseColor = texture2D( map, boilUv );
            #ifdef DECODE_VIDEO_TEXTURE
              sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
            #endif
            diffuseColor *= sampledDiffuseColor;
          #endif`
        );
    };

    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
    mesh.position.y = height * 0.5;
    mesh.castShadow = true;
    mesh.receiveShadow = false;
    mesh.userData.is2DCard = true;
    mesh.layers.enable(2); // Layer 2 used by Depth/Normal pass to mask out background 3D edges behind 2D faces!
    mesh.userData.normalCutoutMaterial = new THREE.ShaderMaterial({
      uniforms: { uMap: { value: tex } },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap;
        varying vec2 vUv;
        void main() {
          if (texture2D(uMap, vUv).a < 0.32) discard;
          gl_FragColor = vec4(0.5, 0.5, 1.0, 1.0);
        }
      `,
      side: THREE.DoubleSide,
      depthWrite: true,
      depthTest: true
    });
    // Real alpha-cutout silhouette shadow map material (casts exact character shape onto 3D ground!)
    mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: tex,
      alphaTest: 0.32
    });

    const root = new THREE.Group();
    root.add(mesh);

    // Subtle soft contact AO shadow directly under boots (complements the real directional silhouette shadow!)
    const shCanvas = document.createElement('canvas');
    shCanvas.width = 256; shCanvas.height = 128;
    const sctx = shCanvas.getContext('2d');
    const sg = sctx.createRadialGradient(112, 64, 10, 128, 64, 114);
    sg.addColorStop(0, 'rgba(18, 16, 36, 0.56)');
    sg.addColorStop(0.55, 'rgba(22, 20, 44, 0.26)');
    sg.addColorStop(1, 'rgba(18, 16, 36, 0.0)');
    sctx.fillStyle = sg;
    sctx.fillRect(0, 0, 256, 128);
    const shTex = new THREE.CanvasTexture(shCanvas);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(width * 1.15, width * 0.50),
      new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.rotation.z = -0.32;
    shadow.position.set(width * 0.14, 0.025, -width * 0.08);
    shadow.userData.skipOutline = true;
    root.add(shadow);

    return { root, mesh, shadow, canvas, ctx, tex, lastKey: '' };
  }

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
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1 + footDir * 24, y1 + 4);
      ctx.stroke();
    } else {
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(x1, y1, lw * 0.70, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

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

  function drawCartoonHeadBase(ctx, hx, hy, rx, ry, rimTint = 'rgba(195, 200, 224, 0.52)') {
    ctx.save();
    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath();
    ctx.ellipse(hx, hy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cool-tinted crescent cel shadow on lower-right side (Blender warm-cool look)
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(hx, hy, rx, ry, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = rimTint;
    ctx.beginPath();
    ctx.ellipse(hx + rx * 0.36, hy + ry * 0.28, rx * 0.92, ry * 0.92, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath();
    ctx.ellipse(hx - rx * 0.14, hy - ry * 0.16, rx * 0.94, ry * 0.92, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.ellipse(hx, hy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawFace(ctx, hx, hy, expr, talkOpen = 0) {
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const lx = hx - 28;
    const rx = hx + 28;
    const ey = hy - 4;
    const my = hy + 34;

    if (expr === 'happy_squint' || expr === 'big_grin') {
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(lx, ey + 4, 14, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
      ctx.beginPath(); ctx.arc(rx, ey + 4, 14, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    } else if (expr === 'annoyed_wince') {
      ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.moveTo(lx - 12, ey - 9); ctx.lineTo(lx + 9, ey); ctx.lineTo(lx - 12, ey + 9); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(rx + 12, ey - 9); ctx.lineTo(rx - 9, ey); ctx.lineTo(rx + 12, ey + 9); ctx.stroke();
    } else if (expr === 'wink_grin') {
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.ellipse(lx, ey, 8, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.moveTo(rx - 14, ey + 2); ctx.lineTo(rx + 14, ey + 2); ctx.stroke();
      drawWedgeBrow(ctx, lx - 14, ey - 20, lx + 12, ey - 18, 7.5);
      drawWedgeBrow(ctx, rx + 14, ey - 14, rx - 12, ey - 16, 7.5);
    } else if (expr === 'nervous') {
      ctx.fillStyle = '#FFFFFF';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(lx, ey, 14, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(rx, ey, 14, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(lx, ey + 5, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(rx, ey + 5, 4.5, 0, Math.PI * 2); ctx.fill();
      drawWedgeBrow(ctx, lx - 16, ey - 20, lx + 12, ey - 26, 7);
      drawWedgeBrow(ctx, rx + 16, ey - 20, rx - 12, ey - 26, 7);
    } else if (expr === 'smug_grin' || expr === 'big_laugh') {
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(lx, ey + 2, 11, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(rx, ey + 2, 11, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(lx, ey + 2, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(rx, ey + 2, 4, 0, Math.PI * 2); ctx.fill();
      drawWedgeBrow(ctx, lx - 16, ey - 18, lx + 12, ey - 14, 8);
      drawWedgeBrow(ctx, rx + 16, ey - 18, rx - 12, ey - 14, 8);
    } else {
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.ellipse(lx, ey, 8, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(rx, ey, 8, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(lx - 2, ey - 3, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(rx - 2, ey - 3, 2.5, 0, Math.PI * 2); ctx.fill();
      const browSlope = expr === 'smirk' ? 5 : 2;
      drawWedgeBrow(ctx, lx - 16, ey - 18 - browSlope, lx + 13, ey - 14, 8.5);
      drawWedgeBrow(ctx, rx + 16, ey - 18 + browSlope, rx - 13, ey - 14, 8.5);
    }

    if (expr === 'big_grin' || expr === 'smug_grin' || expr === 'big_laugh' || expr === 'wink_grin') {
      ctx.fillStyle = '#FFFFFF';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(hx - 28, my - 4);
      ctx.quadraticCurveTo(hx, my + 24 + talkOpen * 8, hx + 28, my - 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (expr === 'annoyed_wince') {
      ctx.fillStyle = '#FFFFFF';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(hx - 20, my - 8, 40, 20, 6); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(hx - 20, my + 2); ctx.lineTo(hx + 20, my + 2);
      ctx.moveTo(hx - 7, my - 8); ctx.lineTo(hx - 7, my + 12);
      ctx.moveTo(hx + 7, my - 8); ctx.lineTo(hx + 7, my + 12);
      ctx.stroke();
    } else if (expr === 'nervous') {
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(hx - 18, my + 6);
      ctx.quadraticCurveTo(hx, my - 8, hx + 18, my + 6);
      ctx.stroke();
    } else {
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(hx - 14, my);
      ctx.quadraticCurveTo(hx, my + 12 + talkOpen * 6, hx + 18, my - 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawEngineerCap(ctx, hx, hy, rx, ry) {
    ctx.save();
    ctx.fillStyle = '#563924';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(hx - rx * 0.56, hy - ry * 0.28, rx * 0.38, ry * 0.32, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const capCy = hy - ry * 0.72;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(hx, capCy, rx * 0.96, ry * 0.46, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#F6F8FC';
    ctx.fillRect(hx - rx, capCy - ry, rx * 2, ry * 2);
    ctx.fillStyle = '#244A82';
    for (let i = -5; i <= 5; i++) {
      ctx.fillRect(hx + i * 18 - 4, capCy - ry, 8, ry * 2);
    }
    ctx.restore();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(hx, capCy, rx * 0.96, ry * 0.46, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#244A82';
    ctx.beginPath();
    ctx.ellipse(hx + rx * 0.28, hy - ry * 0.42, rx * 0.62, ry * 0.14, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // -------------------------------------------------------------------------
  // 1. YOUNG RAILROAD ENGINEER (2D 12fps Flipbook + Hybrid 3D Outlined Hacksaw)
  // -------------------------------------------------------------------------
  function createYoungEngineer2D() {
    const plane = make2DPlane(1.38, 1.90, 512, 704);
    const hacksaw3D = build3DHacksaw();
    hacksaw3D.position.set(0.24, 0.50, 0.08);
    hacksaw3D.rotation.y = 0.25;
    plane.root.add(hacksaw3D);

    function drawPose(pose, f12, expr = 'focused', talkOpen = 0) {
      // Sync Hybrid 3D Hacksaw visibility & motion
      const isSawing = (pose === 'sawing_crouch');
      hacksaw3D.visible = isSawing;
      if (isSawing) {
        const sawSwing = Math.sin(f12 * 1.45) * 0.075;
        hacksaw3D.position.set(0.26 + sawSwing, 0.50, 0.09);
        hacksaw3D.rotation.z = Math.sin(f12 * 1.45) * 0.05;
      }

      const key = `${pose}|${Math.round(f12 * 5)}|${expr}|${Math.round(talkOpen * 4)}`;
      if (plane.lastKey === key) return;
      plane.lastKey = key;

      const { ctx, canvas, tex } = plane;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = 256;
      const bob = Math.sin(f12 * Math.PI) * -3.2;

      if (pose === 'sawing_crouch') {
        const sawSwing = Math.sin(f12 * 1.45) * 20;
        const hipX = cx - 42, hipY = 472;
        const torsoTopX = cx + 6, torsoTopY = 335 + bob;
        const hx = cx + 28, hy = 236 + bob;

        drawRubberLimb(ctx, hipX - 10, hipY, hipX - 60, 535, hipX - 78, 610, 12, 1);
        drawRubberLimb(ctx, hipX + 14, hipY, hipX + 42, 540, hipX + 26, 612, 12, 1);

        ctx.save();
        ctx.translate((hipX + torsoTopX) * 0.5, (hipY + torsoTopY) * 0.5);
        ctx.rotate(0.32);
        ctx.fillStyle = '#1D9A78';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.roundRect(-52, -74, 104, 148, 30);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#181E24';
        ctx.fillRect(-30, -70, 12, 138);
        ctx.fillRect(18, -70, 12, 138);
        ctx.fillStyle = '#C93228';
        ctx.beginPath();
        ctx.moveTo(-18, -70); ctx.lineTo(18, -70); ctx.lineTo(0, -34); ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Arms reaching to hold the 3D Hacksaw
        drawRubberLimb(ctx, torsoTopX + 28, torsoTopY + 18, cx + 68, 420, cx + 112 + sawSwing, 498, 11);
        drawRubberLimb(ctx, torsoTopX - 24, torsoTopY + 26, cx + 12, 435, cx + 52 + sawSwing * 0.8, 502, 11);

        drawCartoonHeadBase(ctx, hx, hy, 86, 82);
        drawFace(ctx, hx + 6, hy + 4, expr, talkOpen);
        drawEngineerCap(ctx, hx, hy, 86, 82);
      } else if (pose === 'beam_grin') {
        const hx = cx, hy = 212 + bob;
        drawRubberLimb(ctx, cx - 22, 430, cx - 32, 525, cx - 28, 616, 11, 1);
        drawRubberLimb(ctx, cx + 22, 430, cx + 32, 525, cx + 28, 616, 11, -1);

        ctx.fillStyle = '#1D9A78';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.roundRect(cx - 50, 294, 100, 140, 28);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#181E24';
        ctx.fillRect(cx - 28, 298, 11, 132);
        ctx.fillRect(cx + 17, 298, 11, 132);
        ctx.fillStyle = '#C93228';
        ctx.beginPath(); ctx.moveTo(cx - 16, 296); ctx.lineTo(cx + 16, 296); ctx.lineTo(cx, 330); ctx.closePath(); ctx.fill();

        drawRubberLimb(ctx, cx - 44, 326, cx - 84, 386, cx - 32, 408, 10);
        drawRubberLimb(ctx, cx + 44, 326, cx + 84, 386, cx + 32, 408, 10);

        drawCartoonHeadBase(ctx, hx, hy, 84, 80);
        drawFace(ctx, hx, hy + 4, 'big_grin', talkOpen);
        drawEngineerCap(ctx, hx, hy, 84, 80);
      } else {
        const tremble = (expr === 'annoyed_wince') ? ((f12 % 2 === 0 ? 1 : -1) * 4) : 0;
        const hx = cx + tremble, hy = 205 + bob;
        drawRubberLimb(ctx, cx - 22, 435, cx - 30, 528, cx - 34, 622, 11, -1);
        drawRubberLimb(ctx, cx + 22, 435, cx + 30, 528, cx + 34, 622, 11, 1);

        ctx.fillStyle = '#1D9A78';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.roundRect(cx - 48 + tremble, 292, 96, 146, 26);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#181E24';
        ctx.fillRect(cx - 26 + tremble, 296, 11, 138);
        ctx.fillRect(cx + 15 + tremble, 296, 11, 138);
        ctx.fillStyle = '#C93228';
        ctx.beginPath();
        ctx.moveTo(cx - 16 + tremble, 294);
        ctx.lineTo(cx + 16 + tremble, 294);
        ctx.lineTo(cx + tremble, 328);
        ctx.closePath();
        ctx.fill();

        drawRubberLimb(ctx, cx - 44 + tremble, 324, cx - 68, 392, cx - 54, 452, 10);
        drawRubberLimb(ctx, cx + 44 + tremble, 324, cx + 68, 392, cx + 54, 452, 10);

        drawCartoonHeadBase(ctx, hx, hy, 86, 82);
        drawFace(ctx, hx, hy + 4, expr, talkOpen);
        drawEngineerCap(ctx, hx, hy, 86, 82);
      }

      tex.needsUpdate = true;
    }

    return Object.assign(plane, { drawPose, hacksaw3D });
  }

  // -------------------------------------------------------------------------
  // 2. CANYON BEAM WORKER / CREWMATE (frame_0016 - frame_0018 & frame_0024)
  // -------------------------------------------------------------------------
  function createWorker2D(shirtColor = '#8B5232', hatColor = '#5C442E') {
    const plane = make2DPlane(1.28, 1.80, 512, 704);

    function drawPose(pose, f12, expr = 'nervous') {
      const key = `${pose}|${Math.round(f12 * 5)}|${expr}`;
      if (plane.lastKey === key) return;
      plane.lastKey = key;

      const { ctx, canvas, tex } = plane;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = 256;
      const sway = Math.sin(f12 * 0.8) * 4;
      const hx = cx + sway, hy = 212;

      drawRubberLimb(ctx, cx - 20, 435, cx - 30, 530, cx - 34, 622, 11, -1);
      drawRubberLimb(ctx, cx + 20, 435, cx + 30, 530, cx + 34, 622, 11, 1);

      ctx.fillStyle = shirtColor;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.roundRect(cx - 48 + sway, 294, 96, 144, 26);
      ctx.fill(); ctx.stroke();

      drawRubberLimb(ctx, cx - 44 + sway, 325, cx - 72, 390, cx - 54, 445, 10);
      drawRubberLimb(ctx, cx + 44 + sway, 325, cx + 72, 390, cx + 54, 445, 10);

      drawCartoonHeadBase(ctx, hx, hy, 82, 78);
      drawFace(ctx, hx, hy + 4, expr, 0);

      ctx.fillStyle = hatColor;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.ellipse(hx, hy - 64, 64, 34, 0, Math.PI, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(hx, hy - 58, 92, 16, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      tex.needsUpdate = true;
    }

    return Object.assign(plane, { drawPose });
  }

  // -------------------------------------------------------------------------
  // 3. RIVAL COMPANY BOSS (2D Flipbook + Hybrid 3D Outlined Specular Top Hat!)
  // -------------------------------------------------------------------------
  function createRivalBoss2D() {
    const plane = make2DPlane(1.45, 2.02, 512, 704);
    const topHat3D = build3DTopHat();
    topHat3D.position.set(0, 1.54, 0.02);
    topHat3D.rotation.z = -0.04;
    topHat3D.rotation.x = 0.08;
    plane.root.add(topHat3D);

    function drawPose(pose, f12, expr = 'smug_grin', talkOpen = 0) {
      const bouncePx = Math.sin(f12 * Math.PI) * -5.0;
      // Sync Hybrid 3D Top Hat height with 2D character head bounce!
      topHat3D.position.y = 1.535 - (bouncePx / 704) * 2.02;

      const key = `${pose}|${Math.round(f12 * 5)}|${expr}|${Math.round(talkOpen * 4)}`;
      if (plane.lastKey === key) return;
      plane.lastKey = key;

      const { ctx, canvas, tex } = plane;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = 256;
      const bounce = bouncePx;
      const hx = cx, hy = 228 + bounce;

      drawRubberLimb(ctx, cx - 22, 442, cx - 32, 535, cx - 42, 628, 12, -1);
      drawRubberLimb(ctx, cx + 22, 442, cx + 32, 535, cx + 42, 628, 12, 1);

      // Tailored charcoal black frock coat + red tie + gold buttons
      ctx.fillStyle = '#1E2028';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.roundRect(cx - 54, 306 + bounce, 108, 144, 28);
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#F8F9FA';
      ctx.beginPath();
      ctx.moveTo(cx - 22, 308 + bounce);
      ctx.lineTo(cx + 22, 308 + bounce);
      ctx.lineTo(cx, 378 + bounce);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#C82824';
      ctx.beginPath();
      ctx.moveTo(cx - 7, 314 + bounce);
      ctx.lineTo(cx + 7, 314 + bounce);
      ctx.lineTo(cx + 10, 388 + bounce);
      ctx.lineTo(cx, 404 + bounce);
      ctx.lineTo(cx - 10, 388 + bounce);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#F0C040';
      for (const by of [366, 396, 424]) {
        ctx.beginPath(); ctx.arc(cx - 22, by + bounce, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + 22, by + bounce, 5.5, 0, Math.PI * 2); ctx.fill();
      }

      const armLift = Math.sin(f12 * 1.1) * 14;
      drawRubberLimb(ctx, cx - 50, 336 + bounce, cx - 104, 310 + bounce, cx - 134, 266 + bounce + armLift, 11);
      drawRubberLimb(ctx, cx + 50, 336 + bounce, cx + 104, 310 + bounce, cx + 134, 266 + bounce - armLift, 11);

      drawCartoonHeadBase(ctx, hx, hy, 84, 80);
      drawFace(ctx, hx, hy + 4, expr, talkOpen);
      // Note: Top Hat is now a real 3D outlined specular mesh (`topHat3D`) parented to `plane.root`!

      tex.needsUpdate = true;
    }

    return Object.assign(plane, { drawPose, topHat3D });
  }

  window.RC_2D = {
    createYoungEngineer2D,
    createWorker2D,
    createRivalBoss2D,
    setBoilTime,
    addInvertedHullOutline
  };
})();
