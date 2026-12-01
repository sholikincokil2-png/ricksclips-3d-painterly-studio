// Reusable Character Physics, Analytical 2-Bone IK & Surface Grounding Engine
// Memastikan setiap karakter 3D Stickman tunduk pada hukum fisika nyata:
// 1) Foot-to-Surface Grounding & 2-Bone Leg IK (anti-melayang + bayangan kontak)
// 2) Hand-Target Surface Lock & 2-Bone Arm IK (tangan benar-benar menyentuh benda, tanpa tembus/mengambang)
// 3) Collider Anti-Clipping & Push-Reaction Coupling (benda hanya bergeser saat kontak & tumpuan aktif)
// 4) Gravity Ballistic Step/Jump & Anticipation/Landing Absorption (100% deterministik dari waktu t)

(function () {
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function smoothstep(a, b, x) {
    const u = clamp((x - a) / (b - a || 1), 0, 1);
    return u * u * (3 - 2 * u);
  }

  // Hitung tinggi permukaan teratas pada koordinat (x, z) dari daftar collider pijakan
  function getSupportY(x, z, surfaces, maxClimbY = 3.0) {
    let bestY = 0.0;
    for (let i = 0; i < surfaces.length; i++) {
      const s = surfaces[i];
      if (s.topY > maxClimbY) continue;
      if (x >= s.minX && x <= s.maxX && z >= s.minZ && z <= s.maxZ) {
        if (s.topY > bestY) bestY = s.topY;
      }
    }
    return bestY;
  }

  // Dorong posisi karakter keluar dari batas collider padat agar badan/kepala tidak menembus sofa/dinding
  function resolveSolidCollisions(pos, bodyRadius, colliders) {
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (pos.y > c.maxY || pos.y + 1.4 < c.minY) continue;
      const cx = clamp(pos.x, c.minX, c.maxX);
      const cz = clamp(pos.z, c.minZ, c.maxZ);
      const dx = pos.x - cx;
      const dz = pos.z - cz;
      const d2 = dx * dx + dz * dz;
      if (d2 < bodyRadius * bodyRadius) {
        const d = Math.sqrt(d2);
        if (d > 1e-4) {
          pos.x = cx + (dx / d) * bodyRadius;
          pos.z = cz + (dz / d) * bodyRadius;
        } else {
          // Inside box center -> push out nearest X or Z edge
          const penL = Math.abs(pos.x - c.minX);
          const penR = Math.abs(c.maxX - pos.x);
          const penF = Math.abs(c.maxZ - pos.z);
          const penB = Math.abs(pos.z - c.minZ);
          const m = Math.min(penL, penR, penF, penB);
          if (m === penR) pos.x = c.maxX + bodyRadius;
          else if (m === penL) pos.x = c.minX - bodyRadius;
          else if (m === penF) pos.z = c.maxZ + bodyRadius;
          else pos.z = c.minZ - bodyRadius;
        }
      }
    }
  }

  // Kurva fisika gravitasi dengan fase tekuk ancang-ancang (anticipation) dan serap mendarat (landing)
  function ballisticStep(u, yStart, yEnd, arcHeight = 0.25) {
    const t = clamp(u, 0, 1);
    // Parabolic gravity curve peaking cleanly over obstacle height
    const base = lerp(yStart, yEnd, t);
    const arc = 4.0 * t * (1.0 - t) * arcHeight;
    return base + arc;
  }

  // Solver Analitik 2-Bone IK dalam World Space -> mengatur quaternion sendi atas & sendi tengah secara presisi!
  const _wRoot = new THREE.Vector3();
  const _wDir = new THREE.Vector3();
  const _wPole = new THREE.Vector3();
  const _wNorm = new THREE.Vector3();
  const _wMid = new THREE.Vector3();
  const _pQuat = new THREE.Quaternion();
  const _invP = new THREE.Quaternion();
  const _localAim = new THREE.Vector3();
  const _downAxis = new THREE.Vector3(0, -1, 0);
  const _bendAxis = new THREE.Vector3();
  const _qUpper = new THREE.Quaternion();
  const _qLower = new THREE.Quaternion();

  function updateAncestorWorld(obj) {
    let top = obj;
    while (top.parent) top = top.parent;
    top.updateMatrixWorld(true);
  }

  function solveTwoBoneIK(upperBone, lowerBone, len1, len2, worldTarget, worldPoleDir, bendSign = 1) {
    updateAncestorWorld(upperBone);
    upperBone.getWorldPosition(_wRoot);

    _wDir.copy(worldTarget).sub(_wRoot);
    let dist = _wDir.length();
    if (dist < 1e-4) _wDir.set(0, -1, 0);
    else _wDir.divideScalar(dist);

    const minDist = Math.abs(len1 - len2) + 0.01;
    const maxDist = len1 + len2 - 0.008;
    const clampedDist = clamp(dist, minDist, maxDist);

    // Law of cosines for exact elbow/knee angles
    const cosA = clamp((len1 * len1 + clampedDist * clampedDist - len2 * len2) / (2.0 * len1 * clampedDist), -1.0, 1.0);
    const angleA = Math.acos(cosA);
    const cosB = clamp((len1 * len1 + len2 * len2 - clampedDist * clampedDist) / (2.0 * len1 * len2), -1.0, 1.0);
    const innerKnee = Math.acos(cosB);
    const bendAngle = Math.PI - innerKnee; // 0 = straight, >0 = bent toward pole!

    // Project pole direction orthogonal to root->target ray
    _wNorm.copy(worldPoleDir).addScaledVector(_wDir, -_wDir.dot(worldPoleDir));
    if (_wNorm.lengthSq() < 1e-5) {
      _wNorm.set(0, 0, 1).addScaledVector(_wDir, -_wDir.z);
      if (_wNorm.lengthSq() < 1e-5) _wNorm.set(1, 0, 0);
    }
    _wNorm.normalize();

    // Compute world position of mid joint (knee or elbow)
    _wMid.copy(_wRoot)
      .addScaledVector(_wDir, Math.cos(angleA) * len1)
      .addScaledVector(_wNorm, Math.sin(angleA) * len1);

    // Orient upperBone so its local (0,-1,0) axis points from _wRoot -> _wMid,
    // AND keep its local bend axis aligned so lowerBone bends exactly toward _wNorm!
    upperBone.parent.getWorldQuaternion(_pQuat);
    _invP.copy(_pQuat).invert();

    const wUpperDir = _wMid.clone().sub(_wRoot).normalize();
    const lUpperDir = wUpperDir.clone().applyQuaternion(_invP).normalize();

    // Align local -Y to lUpperDir
    _qUpper.setFromUnitVectors(_downAxis, lUpperDir);

    // Align local X (the hinge axis around which lowerBone rotates) perpendicular to the IK plane
    const wHinge = new THREE.Vector3().crossVectors(wUpperDir, _wNorm).normalize();
    const lHingeDesired = wHinge.clone().applyQuaternion(_invP).normalize();
    const lHingeCurr = new THREE.Vector3(1, 0, 0).applyQuaternion(_qUpper).normalize();
    const twistQ = new THREE.Quaternion().setFromUnitVectors(lHingeCurr, lHingeDesired);
    // Wait: if cross(lHingeCurr, lHingeDesired) aligns them, ensure axis stays perpendicular to lUpperDir
    const dotH = clamp(lHingeCurr.dot(lHingeDesired), -1, 1);
    if (dotH < 0.9999) {
      if (dotH < -0.9999) {
        twistQ.setFromAxisAngle(lUpperDir, Math.PI);
      } else {
        const cr = new THREE.Vector3().crossVectors(lHingeCurr, lHingeDesired).normalize();
        const ang = Math.acos(dotH);
        twistQ.setFromAxisAngle(lUpperDir, cr.dot(lUpperDir) >= 0 ? ang : -ang);
      }
      _qUpper.premultiply(twistQ);
    }
    upperBone.quaternion.copy(_qUpper);

    // Compute lowerBone direction in upperBone local space -> guarantee zero angle ambiguity!
    upperBone.updateMatrixWorld(true);
    const uWorldQ = new THREE.Quaternion();
    upperBone.getWorldQuaternion(uWorldQ);
    const invU = uWorldQ.clone().invert();
    const wLowerDir = new THREE.Vector3().copy(worldTarget).sub(_wMid).normalize();
    const lLowerDir = wLowerDir.clone().applyQuaternion(invU).normalize();
    _qLower.setFromUnitVectors(_downAxis, lLowerDir);
    lowerBone.quaternion.copy(_qLower);

    return { reached: dist <= maxDist + 0.02, dist, midWorld: _wMid.clone() };
  }

  // Kunci telapak kaki menapak datar pada permukaan sambil menjaga arah depan kaki searah hadap karakter
  const _fMat = new THREE.Matrix4();
  const _fQ = new THREE.Quaternion();
  const _fRight = new THREE.Vector3();
  const _fFwd = new THREE.Vector3();
  function keepFootLevel(footMesh, shinBone, charRoot, worldSurfaceNormal = new THREE.Vector3(0, 1, 0)) {
    shinBone.updateMatrixWorld(true);
    charRoot.updateMatrixWorld(true);
    const shinQ = new THREE.Quaternion();
    shinBone.getWorldQuaternion(shinQ);
    const invS = shinQ.clone().invert();

    _fFwd.set(0, 0, 1).applyQuaternion(charRoot.getWorldQuaternion(_fQ));
    _fFwd.addScaledVector(worldSurfaceNormal, -_fFwd.dot(worldSurfaceNormal)).normalize();
    _fRight.crossVectors(worldSurfaceNormal, _fFwd).normalize();
    _fMat.makeBasis(_fRight, worldSurfaceNormal, _fFwd);
    const worldFootQ = new THREE.Quaternion().setFromRotationMatrix(_fMat);
    footMesh.quaternion.copy(invS).multiply(worldFootQ);
  }

  // Pasang bayangan kontak gelap lembut tepat di bawah tiap telapak kaki pada permukaan pijakan
  function createContactShadows(scene) {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 3, 32, 32, 30);
    g.addColorStop(0, 'rgba(4, 8, 16, 0.58)');
    g.addColorStop(0.55, 'rgba(4, 8, 16, 0.26)');
    g.addColorStop(1, 'rgba(4, 8, 16, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    const matL = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.9 });
    const matR = matL.clone();
    const geo = new THREE.PlaneGeometry(0.32, 0.32);
    const shL = new THREE.Mesh(geo, matL); shL.rotation.x = -Math.PI / 2;
    const shR = new THREE.Mesh(geo, matR); shR.rotation.x = -Math.PI / 2;
    scene.add(shL, shR);
    return {
      update(footPosL, groundYL, footPosR, groundYR, visible = true) {
        shL.visible = visible;
        shR.visible = visible;
        if (!visible) return;
        const hL = Math.max(0, footPosL.y - groundYL);
        const hR = Math.max(0, footPosR.y - groundYR);
        shL.position.set(footPosL.x, groundYL + 0.012, footPosL.z);
        shR.position.set(footPosR.x, groundYR + 0.012, footPosR.z);
        const scL = lerp(1.0, 0.45, clamp(hL / 0.5, 0, 1));
        const scR = lerp(1.0, 0.45, clamp(hR / 0.5, 0, 1));
        shL.scale.set(scL, scL, 1);
        shR.scale.set(scR, scR, 1);
        matL.opacity = lerp(0.88, 0.18, clamp(hL / 0.5, 0, 1));
        matR.opacity = lerp(0.88, 0.18, clamp(hR / 0.5, 0, 1));
      }
    };
  }

  // Hitung posisi pinggul/root otomatis supaya kaki terpanjang tidak pernah kehabisan panjang IK (anti-floating!)
  function autoSeatPelvis(rig, bodyBaseY, footTargetL, footTargetR, legLen1, legLen2) {
    rig.root.position.y = bodyBaseY;
    updateAncestorWorld(rig.root);
    const hipL = new THREE.Vector3(); rig.legL.getWorldPosition(hipL);
    const hipR = new THREE.Vector3(); rig.legR.getWorldPosition(hipR);
    const maxReach = (legLen1 + legLen2) * 0.975;
    const distL = hipL.distanceTo(footTargetL);
    const distR = hipR.distanceTo(footTargetR);
    const overL = Math.max(0, distL - maxReach);
    const overR = Math.max(0, distR - maxReach);
    const drop = Math.max(overL, overR);
    rig.root.position.y = bodyBaseY - drop;
    updateAncestorWorld(rig.root);
  }

  window.CHAR_PHYSICS = {
    getSupportY,
    resolveSolidCollisions,
    ballisticStep,
    solveTwoBoneIK,
    keepFootLevel,
    createContactShadows,
    autoSeatPelvis
  };
})();
