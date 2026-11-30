// RicksClips3000 Three.js Replica — Complete 3D Worlds (Prison Cell + Continuous Town/Tunnel/Bank Vault)

(function () {
  const { toonMat, addInkOutline, makeCanvasTex, INK_COLOR } = window.RC;

  // =========================================================================
  // WORLD 1: PRISON CELL (0.00s - 2.55s)
  // =========================================================================
  function buildPrisonCellWorld() {
    const group = new THREE.Group();
    group.name = 'PrisonCellWorld';

    // Wall texture: upper off-white cinderblock + lower slate-teal brick wainscot + dark trim line
    const wallTex = makeCanvasTex(1024, 1024, (ctx, w, h) => {
      const splitY = Math.floor(h * 0.56);
      // Upper off-white painted cinderblock
      ctx.fillStyle = '#ECEAE2';
      ctx.fillRect(0, 0, w, splitY);
      ctx.strokeStyle = 'rgba(180,178,168,0.45)';
      ctx.lineWidth = 3;
      const bh = 64, bw = 128;
      for (let r = 0; r * bh < splitY; r++) {
        const y = r * bh;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        const off = (r % 2) * (bw / 2);
        for (let x = -bw; x < w + bw; x += bw) {
          ctx.beginPath(); ctx.moveTo(x + off, y); ctx.lineTo(x + off, Math.min(y + bh, splitY)); ctx.stroke();
        }
      }
      // Lower slate-teal brick wainscot
      ctx.fillStyle = '#5B8EA9';
      ctx.fillRect(0, splitY, w, h - splitY);
      ctx.strokeStyle = 'rgba(42,74,94,0.38)';
      ctx.lineWidth = 3;
      for (let r = 0; splitY + r * bh < h; r++) {
        const y = splitY + r * bh;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        const off = (r % 2) * (bw / 2);
        for (let x = -bw; x < w + bw; x += bw) {
          ctx.beginPath(); ctx.moveTo(x + off, y); ctx.lineTo(x + off, y + bh); ctx.stroke();
        }
      }
      // Crisp dark ink horizontal wainscot trim stripe
      ctx.fillStyle = '#1E2C36';
      ctx.fillRect(0, splitY - 6, w, 14);
    });

    const floorTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#6A344B';
      ctx.fillRect(0, 0, w, h);
      // Scuff streaks like reference frame_0001
      ctx.fillStyle = 'rgba(42, 16, 28, 0.35)';
      for (let i = 0; i < 42; i++) {
        const sx = (i * 97) % w;
        const sy = (i * 61) % h;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(-0.45);
        ctx.fillRect(0, 0, 26 + (i % 4) * 14, 7);
        ctx.restore();
      }
    });

    const wallMat = toonMat(0xffffff, { map: wallTex });
    const floorMat = toonMat(0xffffff, { map: floorTex });

    // Corner room: Back wall at Z=-2.4, Left wall at X=-2.4, Right wall at X=+2.4
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), wallMat);
    backWall.position.set(0, 2.6, -2.4);
    backWall.receiveShadow = true;
    group.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), wallMat);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-2.4, 2.6, 0.2);
    leftWall.receiveShadow = true;
    group.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), wallMat);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(2.4, 2.6, 0.2);
    rightWall.receiveShadow = true;
    group.add(rightWall);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.6), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    group.add(floor);

    // Corner vertical ink seam
    const cornerLine = new THREE.Mesh(new THREE.BoxGeometry(0.025, 5.2, 0.025), new THREE.MeshBasicMaterial({ color: 0x3b4d5a }));
    cornerLine.position.set(-2.38, 2.6, -2.38);
    group.add(cornerLine);

    // Air vent near top of back wall
    const ventGroup = new THREE.Group();
    ventGroup.position.set(0.35, 4.35, -2.36);
    const ventFrame = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.36, 0.06), toonMat(0x8899A8));
    addInkOutline(ventFrame, 1.06);
    ventGroup.add(ventFrame);
    for (let i = -3; i <= 3; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.022, 0.07), new THREE.MeshBasicMaterial({ color: 0x26323C }));
      slat.position.y = i * 0.042;
      ventGroup.add(slat);
    }
    group.add(ventGroup);

    // Tall narrow barred window on right wall + dramatic diagonal volumetric sunbeam!
    const winGroup = new THREE.Group();
    winGroup.position.set(2.36, 3.15, -0.55);
    winGroup.rotation.y = -Math.PI / 2;
    const winOuter = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.85, 0.08), toonMat(0x2F3742));
    winGroup.add(winOuter);
    const winGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 1.70), new THREE.MeshBasicMaterial({ color: 0xFFFFFF }));
    winGlow.position.z = 0.045;
    winGroup.add(winGlow);
    const winBar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.72, 0.06), new THREE.MeshBasicMaterial({ color: 0x2A323D }));
    winBar.position.z = 0.055;
    winGroup.add(winBar);
    group.add(winGroup);

    // Volumetric sunbeam shaft (bright translucent gradient quad slanting from window onto the floor X!)
    const beamTex = makeCanvasTex(256, 512, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0.0, 'rgba(255, 255, 255, 0.58)');
      g.addColorStop(0.65, 'rgba(232, 244, 255, 0.24)');
      g.addColorStop(1.0, 'rgba(220, 238, 255, 0.0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
    const beamMat = new THREE.MeshBasicMaterial({
      map: beamTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
    const sunBeam = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 4.35), beamMat);
    sunBeam.position.set(1.30, 1.60, -0.15);
    sunBeam.rotation.set(0.18, -0.22, -0.52);
    group.add(sunBeam);

    // --- LEFT METAL DOUBLE BUNK BED ---
    const bunk = new THREE.Group();
    bunk.position.set(-1.68, 0, -0.45);
    const steelMat = toonMat(0x8CA0B5);
    const mattTopMat = toonMat(0x3660A8);
    const mattBotMat = toonMat(0x74859A);
    const greenRailMat = toonMat(0x4DAA64);

    // 4 posts
    const postPositions = [[-0.65, -1.1], [0.65, -1.1], [-0.65, 1.1], [0.65, 1.1]];
    postPositions.forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.10, 3.15, 0.10), steelMat);
      post.position.set(px, 1.575, pz);
      addInkOutline(post, 1.08);
      bunk.add(post);
      // Base foot pad
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.04, 0.20), steelMat);
      pad.position.set(px, 0.02, pz);
      bunk.add(pad);
    });
    // Lower bunk frame + green under-trim + mattress
    const lowFrame = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.14, 2.26), greenRailMat);
    lowFrame.position.set(0, 0.56, 0);
    addInkOutline(lowFrame, 1.03);
    bunk.add(lowFrame);
    const lowMatt = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.22, 2.14), mattBotMat);
    lowMatt.position.set(0, 0.72, 0);
    bunk.add(lowMatt);

    // Upper bunk frame + blue mattress
    const topFrame = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.16, 2.26), steelMat);
    topFrame.position.set(0, 2.22, 0);
    addInkOutline(topFrame, 1.03);
    bunk.add(topFrame);
    const topMatt = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.24, 2.14), mattTopMat);
    topMatt.position.set(0, 2.40, 0);
    bunk.add(topMatt);

    // Ladder rungs on front-right side of bunk
    for (let y of [1.15, 1.65, 2.05]) {
      const rung = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.95), steelMat);
      rung.position.set(0.66, y, 0.52);
      bunk.add(rung);
    }

    // Iconic little curved gooseneck reading lamp on top-front bunk post!
    const gooseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.65, 3.15, 1.1),
      new THREE.Vector3(0.60, 3.45, 0.92),
      new THREE.Vector3(0.28, 3.50, 0.65),
      new THREE.Vector3(0.10, 3.38, 0.52)
    ]);
    const gooseMesh = new THREE.Mesh(new THREE.TubeGeometry(gooseCurve, 14, 0.022, 8, false), new THREE.MeshBasicMaterial({ color: INK_COLOR }));
    bunk.add(gooseMesh);
    const gooseHead = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.12, 12), new THREE.MeshBasicMaterial({ color: 0x262930 }));
    gooseHead.position.set(0.10, 3.34, 0.52);
    bunk.add(gooseHead);
    group.add(bunk);

    // --- FLOOR TAPED "X" (0.0s - 0.76s) ---
    const xTapeGroup = new THREE.Group();
    xTapeGroup.position.set(0.22, 0.015, 0.35);
    const tapeMat = new THREE.MeshBasicMaterial({ color: 0xEFECE4 });
    const t1 = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.075), tapeMat);
    t1.rotation.set(-Math.PI / 2, 0, Math.PI / 4);
    const t2 = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.075), tapeMat);
    t2.rotation.set(-Math.PI / 2, 0, -Math.PI / 4);
    const glowPatch = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.32), new THREE.MeshBasicMaterial({ color: 0xF5B996, transparent: true, opacity: 0.72 }));
    glowPatch.rotation.set(-Math.PI / 2, 0, Math.PI / 4);
    glowPatch.position.y = -0.004;
    xTapeGroup.add(glowPatch, t1, t2);
    group.add(xTapeGroup);

    // --- SMASHED FLOOR HOLE (0.78s - 2.55s) ---
    const holeGroup = new THREE.Group();
    holeGroup.position.set(0.25, 0.02, 0.42);
    holeGroup.visible = false;

    const holeTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2;
      // Soft dust halo around hole
      const halo = ctx.createRadialGradient(cx, cy, 90, cx, cy, 245);
      halo.addColorStop(0, 'rgba(235, 225, 215, 0.55)');
      halo.addColorStop(0.7, 'rgba(220, 200, 195, 0.22)');
      halo.addColorStop(1, 'rgba(220, 200, 195, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h);

      // Jagged radiating black cracks
      ctx.strokeStyle = '#181316';
      ctx.lineWidth = 6;
      const crackAngles = [0.2, 1.15, 2.0, 2.75, 3.6, 4.4, 5.2, 5.85];
      crackAngles.forEach((a, idx) => {
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 110, cy + Math.sin(a) * 100);
        const r1 = 155 + (idx % 3) * 28;
        const r2 = 215 + (idx % 2) * 32;
        ctx.lineTo(cx + Math.cos(a + 0.08) * r1, cy + Math.sin(a + 0.08) * r1);
        ctx.lineTo(cx + Math.cos(a - 0.05) * r2, cy + Math.sin(a - 0.05) * r2);
        ctx.stroke();
      });

      // Outer speckled grey concrete rim
      ctx.fillStyle = '#9E9A93';
      ctx.strokeStyle = '#1B1718';
      ctx.lineWidth = 8;
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const ang = (i / 24) * Math.PI * 2;
        const rad = 148 + Math.sin(i * 3.7) * 12;
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad * 0.88;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Gravel speckles on concrete rim
      ctx.fillStyle = '#EAE6DE';
      for (let i = 0; i < 65; i++) {
        const ang = (i * 0.63) % (Math.PI * 2);
        const rad = 115 + (i % 5) * 7;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad * 0.88, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Warm glowing orange-ochre dirt hole interior!
      const dirtGrad = ctx.createRadialGradient(cx, cy + 12, 20, cx, cy, 125);
      dirtGrad.addColorStop(0, '#E39742');
      dirtGrad.addColorStop(0.72, '#B86924');
      dirtGrad.addColorStop(1, '#582F12');
      ctx.fillStyle = dirtGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 12, 118, 98, 0, 0, Math.PI * 2);
      ctx.fill();

      // Little wooden shoring boards & dirt pebbles inside pit
      ctx.fillStyle = '#E6C262';
      ctx.fillRect(cx - 108, cy - 34, 48, 18);
      ctx.fillRect(cx + 58, cy - 22, 52, 18);
      ctx.fillStyle = '#F7E0B5';
      for (let i = 0; i < 18; i++) {
        const a = i * 1.9;
        const r = 25 + (i * 19) % 78;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * r, cy + 12 + Math.sin(a) * r * 0.7, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    const holePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.45, 2.35),
      new THREE.MeshBasicMaterial({ map: holeTex, transparent: true, depthWrite: false })
    );
    holePlane.rotation.x = -Math.PI / 2;
    holeGroup.add(holePlane);
    group.add(holeGroup);

    // Flying 3D rubble chunks & dust puffs (animated on shovel impacts!)
    const debris = [];
    const rockMat = toonMat(0xB9B5AE);
    const dustMat = new THREE.MeshBasicMaterial({ color: 0xF5F1EA, transparent: true, opacity: 0.8 });
    for (let i = 0; i < 18; i++) {
      const isDust = i >= 12;
      const geo = isDust ? new THREE.SphereGeometry(0.11 + (i % 3) * 0.04, 10, 10) : new THREE.DodecahedronGeometry(0.055 + (i % 3) * 0.025, 0);
      const m = new THREE.Mesh(geo, isDust ? dustMat.clone() : rockMat);
      if (!isDust) addInkOutline(m, 1.15);
      m.visible = false;
      group.add(m);
      const ang = (i / 18) * Math.PI * 2 + 0.3;
      debris.push({
        mesh: m,
        isDust,
        vx: Math.cos(ang) * (0.9 + (i % 4) * 0.42),
        vy: isDust ? (0.8 + (i % 3) * 0.35) : (1.8 + (i % 5) * 0.55),
        vz: Math.sin(ang) * (0.9 + (i % 4) * 0.42),
        rotSpd: 4 + (i % 4) * 2
      });
    }

    // Cell lighting (balanced toon exposure so orange jumpsuit, teal wainscot, and maroon floor stay rich!)
    const amb = new THREE.AmbientLight(0xffffff, 0.44);
    const key = new THREE.DirectionalLight(0xFFF6E6, 0.58);
    key.position.set(4.5, 6.0, 2.5);
    group.add(amb, key);

    return { group, xTapeGroup, holeGroup, debris, sunBeam };
  }

  // =========================================================================
  // WORLD 2: CONTINUOUS COBBLE FALLS TOWN + UNDERGROUND CUTAWAY + BANK VAULT
  // =========================================================================
  function buildDioramaAndVaultWorld() {
    const group = new THREE.Group();
    group.name = 'DioramaVaultWorld';

    // Balanced daylight + warm vault lights (prevents washed-out gold/orange!)
    const hemi = new THREE.HemisphereLight(0xCCE6FF, 0x7A664E, 0.48);
    const sun = new THREE.DirectionalLight(0xFFF3DC, 0.58);
    sun.position.set(-10, 24, 18);
    group.add(hemi, sun);

    // Sky backdrop plane far behind town
    const skyTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0.0, '#4F98DF');
      g.addColorStop(0.42, '#8BC4F2');
      g.addColorStop(0.65, '#DDF0FF');
      g.addColorStop(1.0, '#F5FAFF');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // Soft cartoon clouds
      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      const clouds = [[95, 110, 68], [150, 102, 52], [350, 95, 76], [420, 115, 55], [220, 165, 60]];
      clouds.forEach(([cx, cy, r]) => {
        ctx.beginPath(); ctx.ellipse(cx, cy, r * 1.6, r * 0.42, 0, 0, Math.PI * 2); ctx.fill();
      });
    });
    const skyPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 75),
      new THREE.MeshBasicMaterial({ map: skyTex })
    );
    skyPlane.position.set(0, 22, -55);
    group.add(skyPlane);

    // -----------------------------------------------------------------------
    // A. ABOVE-GROUND TOWN: PRISON (LEFT), MAIN STREET (CENTER), BANK (RIGHT)
    // -----------------------------------------------------------------------
    // Main Street asphalt road receding toward church
    const roadTex = makeCanvasTex(512, 1024, (ctx, w, h) => {
      ctx.fillStyle = '#606878';
      ctx.fillRect(0, 0, w, h);
      // Sidewalks on edges
      ctx.fillStyle = '#D8DDE4';
      ctx.fillRect(0, 0, 48, h);
      ctx.fillRect(w - 48, 0, 48, h);
      // Double yellow centerline
      ctx.fillStyle = '#E8C842';
      ctx.fillRect(w / 2 - 12, 0, 8, h);
      ctx.fillRect(w / 2 + 4, 0, 8, h);
      // White crosswalk stripes near foreground
      ctx.fillStyle = '#F7F8FA';
      for (let x = 72; x < w - 72; x += 58) {
        ctx.fillRect(x, h - 180, 34, 86);
      }
    });
    const street = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 44), toonMat(0xffffff, { map: roadTex }));
    street.rotation.x = -Math.PI / 2;
    street.position.set(0, 0.02, -20.5);
    group.add(street);

    // Town ground apron left & right
    const groundMat = toonMat(0xCFD6DE);
    const groundL = new THREE.Mesh(new THREE.PlaneGeometry(24, 46), groundMat);
    groundL.rotation.x = -Math.PI / 2;
    groundL.position.set(-16.2, 0.0, -21);
    group.add(groundL);
    const groundR = new THREE.Mesh(new THREE.PlaneGeometry(24, 46), groundMat);
    groundR.rotation.x = -Math.PI / 2;
    groundR.position.set(16.2, 0.0, -21);
    group.add(groundR);

    // LEFT: GREY CONCRETE PRISON BUILDING (X = -11.5 to -4.6)
    const prisonTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#D4D9DF';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#8C96A2';
      ctx.lineWidth = 4;
      for (let x = 0; x < w; x += 64) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(0, h * 0.5); ctx.lineTo(w, h * 0.5); ctx.stroke();
      // Narrow vertical dark cell slit windows
      ctx.fillStyle = '#2A333E';
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 4; c++) {
          ctx.fillRect(34 + c * 124, 64 + r * 220, 18, 86);
        }
      }
    });
    const prisonBldg = new THREE.Mesh(new THREE.BoxGeometry(7.0, 4.2, 16.0), toonMat(0xffffff, { map: prisonTex }));
    prisonBldg.position.set(-8.2, 2.1, -6.8);
    addInkOutline(prisonBldg, 1.015);
    group.add(prisonBldg);

    // Tall prison floodlight watch poles on left (seen in frame_0015 & frame_0024!)
    for (const [px, pz, ph] of [[-9.8, -1.5, 11.5], [-11.2, -5.5, 9.5]]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.16, ph, 10), toonMat(0x5A6A7A));
      pole.position.set(px, ph / 2, pz);
      group.add(pole);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.25, 0.45), toonMat(0x3B4652));
      head.position.set(px, ph, pz);
      group.add(head);
    }

    // RIGHT FRONT: WHITE NEOCLASSICAL BANK BUILDING (directly over the Bank Vault!)
    const bankFacadeTex = makeCanvasTex(1024, 512, (ctx, w, h) => {
      ctx.fillStyle = '#F4F5F7';
      ctx.fillRect(0, 0, w, h);
      // Stone blocks & cornice lines
      ctx.fillStyle = '#E0E4EA';
      ctx.fillRect(0, 0, w, 66);
      ctx.fillRect(0, h - 46, w, 46);
      ctx.strokeStyle = '#333A45';
      ctx.lineWidth = 6;
      ctx.strokeRect(12, 66, w - 24, h - 112);
      // 3 iconic dark arched windows with tiny gold banking text
      for (let i = 0; i < 3; i++) {
        const wx = 170 + i * 330;
        const wy = 290;
        ctx.fillStyle = '#363C38';
        ctx.strokeStyle = '#1C2024';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(wx, wy - 70, 86, Math.PI, 0);
        ctx.lineTo(wx + 86, wy + 120);
        ctx.lineTo(wx - 86, wy + 120);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Gold lettering glint inside window
        ctx.fillStyle = '#D8C276';
        ctx.font = 'bold 18px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('SAVINGS', wx, wy + 10);
        ctx.fillText('& TRUST', wx, wy + 34);
      }
    });
    const bankBldg = new THREE.Mesh(new THREE.BoxGeometry(8.6, 4.3, 8.2), toonMat(0xffffff, { map: bankFacadeTex }));
    bankBldg.position.set(8.8, 2.18, -2.7);
    addInkOutline(bankBldg, 1.012);
    group.add(bankBldg);

    // Iconic hanging vertical "BANK" sign on street side of bank building!
    const bankSignTex = makeCanvasTex(128, 384, (ctx, w, h) => {
      ctx.fillStyle = '#202830';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#ECEFF2';
      ctx.lineWidth = 8;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 58px "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ['B', 'A', 'N', 'K'].forEach((ch, idx) => ctx.fillText(ch, w / 2, 86 + idx * 78));
    });
    const bankSign = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.85, 0.16), toonMat(0xffffff, { map: bankSignTex }));
    bankSign.position.set(4.15, 2.45, 0.7);
    group.add(bankSign);

    // Brick townhouses receding along right side of street (behind the bank)
    const brickColors = [0xC97D6E, 0xA8584E, 0xB86A5B, 0x9C554C];
    for (let i = 0; i < 4; i++) {
      const h = 4.6 + (i % 2) * 0.9;
      const th = new THREE.Mesh(new THREE.BoxGeometry(6.0, h, 5.4), toonMat(brickColors[i]));
      th.position.set(7.6, h / 2, -10.8 - i * 6.0);
      addInkOutline(th, 1.015);
      group.add(th);
      // White-framed windows facing street
      for (let wz = -1.6; wz <= 1.6; wz += 1.6) {
        const wPane = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.15), toonMat(0x526A82));
        wPane.rotation.y = -Math.PI / 2;
        wPane.position.set(4.58, h * 0.62, -10.8 - i * 6.0 + wz);
        group.add(wPane);
      }
    }
    // Low buildings receding along left side behind prison
    for (let i = 0; i < 3; i++) {
      const lb = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.8, 5.8), toonMat(0xC6B7AE));
      lb.position.set(-7.6, 1.9, -18.5 - i * 6.4);
      group.add(lb);
    }

    // Center vanishing-point PINK-BRICK CHURCH WITH WHITE STEEPLE (frame_0007, 0015, 0024!)
    const churchGroup = new THREE.Group();
    churchGroup.position.set(0, 0, -40);
    const churchBody = new THREE.Mesh(new THREE.BoxGeometry(5.2, 5.0, 5.0), toonMat(0xC9787E));
    churchBody.position.y = 2.5;
    churchGroup.add(churchBody);
    const towerBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 3.2, 2.1), toonMat(0xC9787E));
    towerBase.position.y = 6.2;
    churchGroup.add(towerBase);
    const steepleMid = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.8, 1.6), toonMat(0xFAFBFD));
    steepleMid.position.y = 8.4;
    churchGroup.add(steepleMid);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(1.05, 6.2, 4), toonMat(0xFFFFFF));
    spire.position.y = 12.2;
    spire.rotation.y = Math.PI / 4;
    churchGroup.add(spire);
    group.add(churchGroup);

    // Iconic WHITE SPHERICAL WATER TOWER ("COBBLE FALLS") on stilts in upper-right sky!
    const wtGroup = new THREE.Group();
    wtGroup.position.set(9.2, 0, -24);
    const wtTank = new THREE.Mesh(new THREE.SphereGeometry(2.05, 22, 18), toonMat(0xEEF4FA));
    wtTank.scale.set(1.05, 0.88, 1.05);
    wtTank.position.y = 12.8;
    wtGroup.add(wtTank);
    for (const [lx, lz] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 12.2, 8), toonMat(0x9BAAB8));
      leg.position.set(lx, 6.1, lz);
      wtGroup.add(leg);
    }
    group.add(wtGroup);

    // Bare silhouetted winter trees & streetlamps along sidewalks!
    function addBareTree(x, z, scale = 1.0) {
      const t = new THREE.Group();
      t.position.set(x, 0, z);
      const bMat = new THREE.MeshBasicMaterial({ color: 0x201E22 });
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * scale, 0.10 * scale, 2.2 * scale, 6), bMat);
      trunk.position.y = 1.1 * scale;
      t.add(trunk);
      const branches = [
        [0, 1.8, 0, 0.55, 0.4, 0.1, 1.4],
        [0, 1.9, 0, -0.62, -0.3, -0.1, 1.3],
        [0.45, 2.4, 0, 0.35, 0.2, 0.3, 0.95],
        [-0.45, 2.3, 0, -0.4, 0.2, -0.25, 0.95],
        [0, 2.2, 0, 0.12, 0.0, 0.45, 1.1]
      ];
      branches.forEach(([bx, by, bz, rz, ry, rx, len]) => {
        const br = new THREE.Mesh(new THREE.CylinderGeometry(0.02 * scale, 0.04 * scale, len * scale, 5), bMat);
        br.position.set(bx * scale, by * scale, bz * scale);
        br.rotation.set(rx, ry, rz);
        t.add(br);
      });
      group.add(t);
    }
    addBareTree(3.6, -2.5, 1.05);
    addBareTree(3.6, -9.5, 0.95);
    addBareTree(-3.6, -6.5, 0.90);

    // Streetlamps & parked cars
    for (const [lx, lz] of [[-3.7, -1.2], [3.7, -1.2], [-3.7, -12.0], [3.7, -12.0]]) {
      const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 2.8, 8), new THREE.MeshBasicMaterial({ color: 0x22262C }));
      lp.position.set(lx, 1.4, lz);
      group.add(lp);
    }
    for (let i = 0; i < 3; i++) {
      const car = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 2.1), toonMat(i === 1 ? 0x567799 : 0x7A8B9C));
      car.position.set(2.8, 0.36, -8.5 - i * 4.5);
      addInkOutline(car, 1.06);
      group.add(car);
    }

    // -----------------------------------------------------------------------
    // B. UNDERGROUND GEOLOGICAL CROSS-SECTION CUTAWAY (Y = 0 to Y = -14.5)
    // -----------------------------------------------------------------------
    const strataTex = makeCanvasTex(2048, 1024, (ctx, w, h) => {
      // Layer heights across total depth 14.5m -> map Y=0..14.5 onto 0..h
      function drawWaveBand(yTop, yBot, fill, waveAmp = 14, freq = 0.008, phase = 0) {
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.moveTo(0, yTop);
        for (let x = 0; x <= w; x += 24) {
          ctx.lineTo(x, yTop + Math.sin(x * freq + phase) * waveAmp);
        }
        for (let x = w; x >= 0; x -= 24) {
          ctx.lineTo(x, yBot + Math.sin(x * freq + phase + 1.2) * waveAmp);
        }
        ctx.closePath();
        ctx.fill();
        // Crisp RicksClips black contour line along top edge
        ctx.strokeStyle = '#181414';
        ctx.lineWidth = 5;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 24) {
          const yy = yTop + Math.sin(x * freq + phase) * waveAmp;
          if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
        }
        ctx.stroke();
      }

      // Background dark cracked slate base
      ctx.fillStyle = '#6D7078';
      ctx.fillRect(0, 0, w, h);

      // 1. Road asphalt + red brick curb strip + grey gravel base
      ctx.fillStyle = '#33363E'; ctx.fillRect(0, 0, w, 18);
      ctx.fillStyle = '#C95D3A'; ctx.fillRect(0, 18, w, 22);
      ctx.fillStyle = '#B8B2A4'; ctx.fillRect(0, 40, w, 46);
      // Gravel dots
      ctx.fillStyle = '#686258';
      for (let i = 0; i < 650; i++) {
        ctx.fillRect((i * 73) % w, 42 + (i * 19) % 40, 5, 4);
      }

      // 2. Warm ochre clay layer (Y = -1.2 to -3.6)
      drawWaveBand(86, 285, '#DA963C', 10, 0.006, 0.4);
      // Pebbles & river-stone pocket inside ochre clay
      for (let i = 0; i < 95; i++) {
        const px = 260 + (i * 47) % 520;
        const py = 185 + Math.sin(i * 0.7) * 32;
        ctx.fillStyle = (i % 3 === 0) ? '#E8DFD0' : ((i % 3 === 1) ? '#9C8E7E' : '#C8B094');
        ctx.strokeStyle = '#2B221B';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(px, py, 10, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      // Dark circular cross-section sewer pipes
      for (const [px, py, r] of [[860, 185, 22], [1180, 195, 16], [420, 465, 20]]) {
        ctx.fillStyle = '#181A1E';
        ctx.strokeStyle = '#9EA4AA';
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }

      // 3. Pale sandy-yellow layer (Y = -3.6 to -5.2)
      drawWaveBand(275, 405, '#EFE398', 12, 0.005, 1.5);
      // 4. Rust-orange clay layer
      drawWaveBand(395, 510, '#DB7639', 16, 0.0045, 2.3);
      // 5. Pale yellow deep sand
      drawWaveBand(502, 645, '#EFE092', 14, 0.004, 0.9);
      // 6. Warm taupe-brown layer
      drawWaveBand(638, 735, '#C4A58C', 12, 0.005, 3.1);
      // 7. Terracotta layer with 3 gravel pockets
      drawWaveBand(728, 845, '#DD693F', 15, 0.0045, 1.8);
      for (const gx of [460, 1020, 1580]) {
        for (let i = 0; i < 45; i++) {
          ctx.fillStyle = (i % 2) ? '#EFE7DA' : '#BFA892';
          ctx.beginPath();
          ctx.arc(gx + Math.cos(i * 2.1) * (20 + (i % 5) * 16), 788 + Math.sin(i * 1.7) * 18, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // 8. Cool lilac-grey bedrock
      drawWaveBand(838, 955, '#BDB6C6', 10, 0.0035, 0.5);
      // 9. Dark cracked slate bottom
      drawWaveBand(948, 1024, '#70747D', 6, 0.003, 0);
    });

    // Cutaway geological front slab (with an exact rectangular cutout opening for the Bank Vault window at X=+4.8..+12.8, Y=-0.4..-5.2!)
    // Build it as 3 clean panels around the vault cutout so we can see straight INSIDE the 3D Bank Vault during the pull-out!
    const strataMat = new THREE.MeshBasicMaterial({ map: strataTex });
    function makeStrataPatch(x1, x2, y1, y2) {
      // Map world X in [-16, +16] -> u in [0, 1], world Y in [0, -14.5] -> v in [1, 0]
      const w = x2 - x1;
      const h = y1 - y2; // y1 > y2
      const geo = new THREE.PlaneGeometry(w, h);
      const uv = geo.attributes.uv;
      const u1 = (x1 + 16) / 32;
      const u2 = (x2 + 16) / 32;
      const vTop = 1.0 - (0 - y1) / 14.5;
      const vBot = 1.0 - (0 - y2) / 14.5;
      uv.setXY(0, u1, vTop);
      uv.setXY(1, u2, vTop);
      uv.setXY(2, u1, vBot);
      uv.setXY(3, u2, vBot);
      uv.needsUpdate = true;
      const mesh = new THREE.Mesh(geo, strataMat);
      mesh.position.set((x1 + x2) / 2, (y1 + y2) / 2, 1.38);
      return mesh;
    }
    // Left of vault (X=-16 to +4.6, full height)
    group.add(makeStrataPatch(-16, 4.6, 0, -14.5));
    // Right of vault (X=+13.0 to +16, full height)
    group.add(makeStrataPatch(13.0, 16.0, 0, -14.5));
    // Thin concrete lintel strip above vault (X=+4.6 to +13.0, Y=0 to -0.45)
    group.add(makeStrataPatch(4.6, 13.0, 0, -0.45));
    // Below vault (X=+4.6 to +13.0, Y=-5.25 to -14.5)
    group.add(makeStrataPatch(4.6, 13.0, -5.25, -14.5));
    // Deep bedrock extension below Y=-14.4 so wide pull-out never exposes blue sky at bottom edge
    const deepBedrock = new THREE.Mesh(
      new THREE.PlaneGeometry(42, 14),
      new THREE.MeshBasicMaterial({ color: 0x626670 })
    );
    deepBedrock.position.set(0, -21.3, 1.37);
    group.add(deepBedrock);

    // Crisp white/grey concrete cutaway frame surrounding the Bank Vault box!
    const vaultFrameMat = toonMat(0xE2E5EA);
    const vfTop = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.28, 0.5), vaultFrameMat);
    vfTop.position.set(8.8, -0.42, 1.32);
    const vfBot = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.28, 0.5), vaultFrameMat);
    vfBot.position.set(8.8, -5.22, 1.32);
    const vfLeft = new THREE.Mesh(new THREE.BoxGeometry(0.28, 5.05, 0.5), vaultFrameMat);
    vfLeft.position.set(4.58, -2.82, 1.32);
    const vfRight = new THREE.Mesh(new THREE.BoxGeometry(0.28, 5.05, 0.5), vaultFrameMat);
    vfRight.position.set(13.02, -2.82, 1.32);
    group.add(vfTop, vfBot, vfLeft, vfRight);

    // -----------------------------------------------------------------------
    // C. CONTINUOUS ILLUMINATED UNDERGROUND TUNNEL + VERTICAL BRICK SHAFT
    // -----------------------------------------------------------------------
    const tunnelGroup = new THREE.Group();
    // Vertical red-brick manhole shaft at X = -0.55 (center of Shot 2!)
    const brickTex = makeCanvasTex(256, 512, (ctx, w, h) => {
      ctx.fillStyle = '#9D3B2E';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#381612';
      ctx.lineWidth = 4;
      for (let r = 0; r < 24; r++) {
        const y = r * 22;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        const off = (r % 2) * 28;
        for (let x = -28; x < w + 28; x += 56) {
          ctx.beginPath(); ctx.moveTo(x + off, y); ctx.lineTo(x + off, y + 22); ctx.stroke();
        }
      }
      // Curved interior vignette shading
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, 'rgba(0,0,0,0.45)');
      g.addColorStop(0.5, 'rgba(255,220,200,0.12)');
      g.addColorStop(1, 'rgba(0,0,0,0.45)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(1.18, 3.35, 0.65), new THREE.MeshBasicMaterial({ map: brickTex }));
    shaft.position.set(-0.55, -1.68, 1.45);
    tunnelGroup.add(shaft);
    // Dark manhole top rim
    const mhTop = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.22, 0.72), new THREE.MeshBasicMaterial({ color: 0x1E2026 }));
    mhTop.position.set(-0.55, -0.05, 1.48);
    tunnelGroup.add(mhTop);
    // Steel ladder rungs + white light shafts pouring down inside brick shaft!
    for (let y = -0.45; y > -3.1; y -= 0.36) {
      const rung = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.045, 0.05), new THREE.MeshBasicMaterial({ color: 0x62707E }));
      rung.position.set(-0.55, y, 1.80);
      tunnelGroup.add(rung);
    }
    const shaftLightMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.42, depthWrite: false });
    for (const sx of [-0.18, 0.04, 0.22]) {
      const ray = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 3.25), shaftLightMat);
      ray.position.set(-0.55 + sx, -1.65, 1.82);
      ray.rotation.z = -0.06;
      tunnelGroup.add(ray);
    }

    // Continuous segmented glowing wooden-braced tunnel path from Prison -> Street -> Dip -> Bank Vault!
    const tunnelPts = [
      new THREE.Vector3(-8.2, -0.2, 1.55),
      new THREE.Vector3(-8.2, -2.5, 1.55),
      new THREE.Vector3(-7.4, -3.1, 1.55),
      new THREE.Vector3(-0.55, -3.35, 1.55),
      new THREE.Vector3(1.8, -3.45, 1.55),
      new THREE.Vector3(3.6, -5.65, 1.55),
      new THREE.Vector3(8.5, -5.75, 1.55),
      new THREE.Vector3(8.8, -5.05, 1.55)
    ];
    const tunnelWallMat = new THREE.MeshBasicMaterial({ color: 0x5C4838 });
    const tunnelLightStripMat = new THREE.MeshBasicMaterial({ color: 0xFFF3C4 });
    const timberMat = new THREE.MeshBasicMaterial({ color: 0xC8A870 });
    const tunnelOutlineMat = new THREE.MeshBasicMaterial({ color: 0x1A1412 });

    for (let i = 0; i < tunnelPts.length - 1; i++) {
      const a = tunnelPts[i];
      const b = tunnelPts[i + 1];
      const dir = new THREE.Vector3().subVectors(b, a);
      const len = dir.length();
      const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
      const ang = Math.atan2(dir.y, dir.x);

      const seg = new THREE.Group();
      seg.position.copy(mid);
      seg.rotation.z = ang;

      // Dark outer border
      const border = new THREE.Mesh(new THREE.BoxGeometry(len + 0.35, 1.04, 0.12), tunnelOutlineMat);
      border.position.z = -0.04;
      seg.add(border);
      // Warm tunnel interior back wall
      const back = new THREE.Mesh(new THREE.BoxGeometry(len + 0.25, 0.88, 0.14), tunnelWallMat);
      seg.add(back);
      // Ceiling warm glowing strip
      const strip = new THREE.Mesh(new THREE.BoxGeometry(len + 0.12, 0.14, 0.18), tunnelLightStripMat);
      strip.position.y = 0.34;
      seg.add(strip);
      // Timber vertical struts along tunnel
      const nPosts = Math.max(2, Math.floor(len / 1.1));
      for (let p = 0; p <= nPosts; p++) {
        const px = -len / 2 + (len * p) / nPosts;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.86, 0.22), timberMat);
        post.position.set(px, 0, 0.04);
        seg.add(post);
      }
      tunnelGroup.add(seg);
    }

    // Glowing animated tracer pulse dots along tunnel (for Shot 5 "only leads back"!)
    const tunnelCurve = new THREE.CatmullRomCurve3(tunnelPts.slice().reverse());
    const pulseDots = [];
    for (let i = 0; i < 6; i++) {
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xFFE866, transparent: true, opacity: 0.9 })
      );
      dot.visible = false;
      tunnelGroup.add(dot);
      pulseDots.push(dot);
    }
    group.add(tunnelGroup);

    // -----------------------------------------------------------------------
    // D. FULL-DETAIL 3D BANK VAULT INTERIOR (Centered X=+8.8, Y=-2.85, Z=-2.0)
    // -----------------------------------------------------------------------
    const vault = new THREE.Group();
    vault.position.set(8.8, -5.08, -2.0); // floor local Y = 0!
    group.add(vault);

    // Vault warm interior point light (balanced so antique brass & gold glint without blowing out)
    const vaultLight = new THREE.PointLight(0xFFEBC4, 0.58, 16);
    vaultLight.position.set(0, 3.6, 1.5);
    vault.add(vaultLight);

    // Deep Navy Back Wall + Repeating Gold Frieze "COBBLE FALLS SAVINGS & TRUST"
    const vaultBackTex = makeCanvasTex(1024, 512, (ctx, w, h) => {
      ctx.fillStyle = '#19315D';
      ctx.fillRect(0, 0, w, h);
      // Gold top frieze band
      ctx.fillStyle = '#C9A449';
      ctx.fillRect(0, 0, w, 26);
      ctx.fillRect(0, 68, w, 12);
      ctx.fillStyle = '#122446';
      ctx.fillRect(0, 26, w, 42);
      ctx.fillStyle = '#E6C873';
      ctx.font = 'bold 20px Georgia, serif';
      ctx.textAlign = 'center';
      for (let x = 160; x < w; x += 340) {
        ctx.fillText('COBBLE FALLS SAVINGS & TRUST', x, 54);
      }
    });
    const vaultBackWall = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 4.55), toonMat(0xffffff, { map: vaultBackTex }));
    vaultBackWall.position.set(0, 2.275, -3.35);
    vault.add(vaultBackWall);

    // Side walls packed with golden safety-deposit boxes + 2-tier balcony railings
    const depositTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#B89748';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#4B3A16';
      ctx.lineWidth = 4;
      for (let r = 0; r < 16; r++) {
        for (let c = 0; c < 8; c++) {
          ctx.fillStyle = ((r + c) % 3 === 0) ? '#CEAE5C' : '#B59344';
          ctx.fillRect(c * 64 + 3, r * 32 + 3, 58, 26);
          ctx.strokeRect(c * 64 + 3, r * 32 + 3, 58, 26);
          // Keyhole dot
          ctx.fillStyle = '#2B2210';
          ctx.fillRect(c * 64 + 28, r * 32 + 13, 8, 6);
        }
      }
    });
    const depositMat = toonMat(0xffffff, { map: depositTex });
    const vaultLeftWall = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 4.55), depositMat);
    vaultLeftWall.rotation.y = Math.PI / 2;
    vaultLeftWall.position.set(-4.05, 2.275, 0);
    vault.add(vaultLeftWall);

    const vaultRightWall = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 4.55), depositMat);
    vaultRightWall.rotation.y = -Math.PI / 2;
    vaultRightWall.position.set(4.05, 2.275, 0);
    vault.add(vaultRightWall);

    // Green marble fluted columns with gold rings flanking the vault door!
    const marbleMat = toonMat(0x206B48);
    const goldMat = toonMat(0xB88E2B);
    const chromeMat = toonMat(0x98A4B2);
    for (const cx of [-3.3, 3.3]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 4.45, 14), marbleMat);
      col.position.set(cx, 2.225, -3.1);
      addInkOutline(col, 1.05);
      vault.add(col);
      for (const ry of [0.22, 1.75, 3.25, 4.35]) {
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.16, 14), goldMat);
        ring.position.set(cx, ry, -3.1);
        vault.add(ring);
      }
    }

    // Coffered Vault Ceiling + Ornate Circular Glowing Gold Chandelier
    const vaultCeil = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 6.8), toonMat(0x1B315A));
    vaultCeil.rotation.x = Math.PI / 2;
    vaultCeil.position.set(0, 4.52, 0);
    vault.add(vaultCeil);

    const chand = new THREE.Group();
    chand.position.set(0, 4.48, -0.4);
    const chandStem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.95, 10), goldMat);
    chandStem.position.y = -0.48;
    chand.add(chandStem);
    const chandRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.09, 10, 28), new THREE.MeshBasicMaterial({ color: 0xFFF2A8 }));
    chandRing.rotation.x = Math.PI / 2;
    chandRing.position.y = -0.95;
    chand.add(chandRing);
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.45, 6), goldMat);
      rod.position.set(Math.cos(ang) * 0.55, -0.48, Math.sin(ang) * 0.55);
      rod.rotation.z = Math.cos(ang) * 0.72;
      rod.rotation.x = -Math.sin(ang) * 0.72;
      chand.add(rod);
    }
    vault.add(chand);

    // Vault Floor with Bold Golden Starburst Inlay!
    const vFloorTex = makeCanvasTex(1024, 1024, (ctx, w, h) => {
      ctx.fillStyle = '#C8C4B6';
      ctx.fillRect(0, 0, w, h);
      const cx = w / 2, cy = h * 0.55;
      // Outer circular brass trim ring
      ctx.strokeStyle = '#9C8444';
      ctx.lineWidth = 22;
      ctx.beginPath(); ctx.arc(cx, cy, 420, 0, Math.PI * 2); ctx.stroke();
      // Darker inner slate ring
      ctx.fillStyle = '#8F8B80';
      ctx.beginPath(); ctx.arc(cx, cy, 345, 0, Math.PI * 2); ctx.fill();
      // Bold 12-point cream/gold compass starburst!
      ctx.fillStyle = '#E8E4D6';
      ctx.beginPath();
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const r = (i % 2 === 0) ? 335 : 145;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    });
    const vaultFloor = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 6.8), toonMat(0xffffff, { map: vFloorTex }));
    vaultFloor.rotation.x = -Math.PI / 2;
    vaultFloor.position.set(0, 0.01, 0);
    vault.add(vaultFloor);

    // --- MASSIVE ICONIC CIRCULAR GOLD & STEEL BANK VAULT DOOR ---
    const doorGroup = new THREE.Group();
    doorGroup.position.set(0, 2.25, -3.12);
    vault.add(doorGroup);

    // Outer steel ring
    const steelOuter = new THREE.Mesh(new THREE.CylinderGeometry(1.98, 1.98, 0.34, 40), chromeMat);
    steelOuter.rotation.x = Math.PI / 2;
    addInkOutline(steelOuter, 1.02);
    doorGroup.add(steelOuter);

    // 20 Radial Steel Locking Bolt Pistons around perimeter!
    for (let i = 0; i < 20; i++) {
      const ang = (i / 20) * Math.PI * 2;
      const boltGroup = new THREE.Group();
      boltGroup.rotation.z = ang;
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.50, 10), goldMat);
      sleeve.position.y = 1.88;
      boltGroup.add(sleeve);
      const piston = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.44, 0.24), chromeMat);
      piston.position.y = 2.15;
      addInkOutline(piston, 1.08);
      boltGroup.add(piston);
      doorGroup.add(boltGroup);
    }

    // Inner gleaming sunburst Gold Brass Face (high-res canvas texture with gauges, gears, dial markings!)
    const doorFaceTex = makeCanvasTex(1024, 1024, (ctx, w, h) => {
      const cx = w / 2, cy = h / 2;
      const grad = ctx.createRadialGradient(cx, cy - 60, 40, cx, cy, 500);
      grad.addColorStop(0, '#EED178');
      grad.addColorStop(0.65, '#C9A445');
      grad.addColorStop(1, '#8C6B22');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Sunburst radial metallic grooves
      ctx.strokeStyle = 'rgba(255, 240, 170, 0.38)';
      ctx.lineWidth = 8;
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 190, cy + Math.sin(a) * 190);
        ctx.lineTo(cx + Math.cos(a) * 485, cy + Math.sin(a) * 485);
        ctx.stroke();
      }
      // Subtle lower internal brass gears
      for (const [gx, gy, gr] of [[cx - 125, cy + 255, 58], [cx + 120, cy + 270, 46]]) {
        ctx.strokeStyle = 'rgba(130, 96, 28, 0.55)';
        ctx.lineWidth = 14;
        ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.stroke();
      }

      // Top 4-Gauge Brass Panel ("OPENS 9:00 AM MON")
      ctx.fillStyle = '#DFBC55';
      ctx.strokeStyle = '#382B0C';
      ctx.lineWidth = 8;
      ctx.fillRect(cx - 210, cy - 360, 420, 145);
      ctx.strokeRect(cx - 210, cy - 360, 420, 145);
      for (let i = 0; i < 4; i++) {
        const gx = cx - 148 + i * 98;
        const gy = cy - 300;
        ctx.fillStyle = '#FAF8F2';
        ctx.strokeStyle = '#242220';
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(gx, gy, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Gauge needle
        ctx.strokeStyle = '#242220';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx + Math.cos(-0.8 + i * 0.4) * 30, gy + Math.sin(-0.8 + i * 0.4) * 30);
        ctx.stroke();
      }
      // Plaque
      ctx.fillStyle = '#FFFDF5';
      ctx.fillRect(cx - 120, cy - 246, 240, 26);
      ctx.fillStyle = '#181414';
      ctx.font = 'bold 17px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('OPENS 9:00 AM MON', cx, cy - 227);

      // 2 Lower Combination Dials
      for (const dx of [-255, 255]) {
        ctx.fillStyle = '#1C222A';
        ctx.strokeStyle = '#D5DCE4';
        ctx.lineWidth = 10;
        ctx.beginPath(); ctx.arc(cx + dx, cy + 165, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#D5DCE4';
        ctx.beginPath(); ctx.arc(cx + dx, cy + 165, 14, 0, Math.PI * 2); ctx.fill();
      }
    });
    const goldDisc = new THREE.Mesh(new THREE.CircleGeometry(1.62, 40), toonMat(0xffffff, { map: doorFaceTex }));
    goldDisc.position.z = 0.18;
    doorGroup.add(goldDisc);

    // 5-Spoke Chrome Steering Wheel in center of vault door!
    const wheelGroup = new THREE.Group();
    wheelGroup.position.z = 0.30;
    const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.055, 12, 32), chromeMat);
    addInkOutline(wheelRim, 1.07);
    wheelGroup.add(wheelRim);
    const wheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.16, 16), chromeMat);
    wheelHub.rotation.x = Math.PI / 2;
    wheelGroup.add(wheelHub);
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2 + 0.3;
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.56, 8), chromeMat);
      spoke.rotation.z = ang;
      wheelGroup.add(spoke);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 10), new THREE.MeshBasicMaterial({ color: INK_COLOR }));
      knob.position.set(Math.sin(ang) * 0.80, -Math.cos(ang) * 0.80, 0);
      wheelGroup.add(knob);
    }
    doorGroup.add(wheelGroup);

    // Massive vertical right-side steel hinge column + brackets
    const hingeCol = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 4.35, 16), chromeMat);
    hingeCol.position.set(2.35, 0.05, 0.25);
    addInkOutline(hingeCol, 1.05);
    doorGroup.add(hingeCol);
    for (const hy of [-0.95, 0.95]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.24, 0.26), chromeMat);
      arm.position.set(1.82, hy, 0.24);
      doorGroup.add(arm);
    }

    // --- VAULT FLOOR MANHOLE HATCH + ANIMATED GOLDEN LID ---
    const hatchPos = new THREE.Vector3(0.0, 0.02, 0.72); // local inside vault (world X=8.8, Y=-5.06, Z=-1.28)
    const hatchRim = new THREE.Mesh(new THREE.RingGeometry(0.68, 1.18, 32), goldMat);
    hatchRim.rotation.x = -Math.PI / 2;
    hatchRim.position.copy(hatchPos);
    hatchRim.position.y = 0.025;
    vault.add(hatchRim);

    const hatchHole = new THREE.Mesh(new THREE.CircleGeometry(0.70, 28), new THREE.MeshBasicMaterial({ color: 0x100E12 }));
    hatchHole.rotation.x = -Math.PI / 2;
    hatchHole.position.copy(hatchPos);
    hatchHole.position.y = 0.03;
    vault.add(hatchHole);

    // Heavy circular Golden Manhole Lid (pops up & balances on prisoner's head!)
    const vaultLid = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.98, 0.14, 32), goldMat);
    vaultLid.position.set(hatchPos.x, 0.08, hatchPos.z);
    addInkOutline(vaultLid, 1.04);
    vault.add(vaultLid);

    // Left circular Gold Bullion Pedestal
    const ped = new THREE.Group();
    ped.position.set(-2.35, 0, -0.35);
    const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.94, 0.32, 24), toonMat(0x28365A));
    pedBase.position.y = 0.16;
    ped.add(pedBase);
    const pedTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.90, 0.90, 0.09, 24), goldMat);
    pedTrim.position.y = 0.34;
    ped.add(pedTrim);
    // Gold bullion pyramid
    for (let layer = 0; layer < 3; layer++) {
      const cnt = 3 - layer;
      for (let i = 0; i < cnt; i++) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.13, 0.56), toonMat(0xF0C946));
        bar.position.set((i - (cnt - 1) / 2) * 0.32, 0.45 + layer * 0.14, 0);
        addInkOutline(bar, 1.06);
        ped.add(bar);
      }
    }
    vault.add(ped);

    // Right 2-Tier Green Rolling Cash Trolley stacked with yellow-banded cash bundles!
    const trolley = new THREE.Group();
    trolley.position.set(2.15, 0, 0.05);
    trolley.rotation.y = -0.32;
    const shelfMat = toonMat(0x247C4A);
    for (const sy of [0.36, 0.96]) {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 0.84), shelfMat);
      shelf.position.y = sy;
      addInkOutline(shelf, 1.04);
      trolley.add(shelf);
    }
    for (const [lx, lz] of [[-0.65, -0.36], [0.65, -0.36], [-0.65, 0.36], [0.65, 0.36]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.08, 8), chromeMat);
      leg.position.set(lx, 0.60, lz);
      trolley.add(leg);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 12), new THREE.MeshBasicMaterial({ color: 0x1E2228 }));
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(lx, 0.08, lz);
      trolley.add(wheel);
    }
    // Stacks of cash bundles on top shelf
    const { buildCashBundle, buildMoneySack } = window.RC;
    for (let c = 0; c < 3; c++) {
      for (let r = 0; r < 2; r++) {
        const b = buildCashBundle(0.88);
        b.position.set(-0.42 + c * 0.42, 1.12 + r * 0.22, -0.10 + (c % 2) * 0.12);
        trolley.add(b);
      }
    }
    vault.add(trolley);

    // Money Sack ("$" + "No. 7") & Animated Cash Bundle for Shot 4!
    const moneySack = buildMoneySack();
    moneySack.group.position.set(0.65, 0.0, 1.18);
    moneySack.group.visible = false;
    vault.add(moneySack.group);

    const flyingCash = buildCashBundle(0.95);
    flyingCash.visible = false;
    vault.add(flyingCash);

    return {
      group,
      vault,
      vaultLid,
      hatchPos,
      moneySack,
      flyingCash,
      wheelGroup,
      pulseDots,
      tunnelCurve
    };
  }

  window.RC_WORLDS = {
    buildPrisonCellWorld,
    buildDioramaAndVaultWorld
  };
})();
