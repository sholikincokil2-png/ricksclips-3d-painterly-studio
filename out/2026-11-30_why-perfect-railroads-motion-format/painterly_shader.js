// RicksClips3000 Upgraded Live GLSL Blender-Style Painterly + Depth/Normal Outline + Motion Blur Coat
// Integrates techniques ported from vendor/ repos (100% offline UMD WebGL2 compatible):
//   - Point A (Depth + Normal Outlines): OmarShehata/webgl-outlines & buggzeth/three-js-toon-shader
//   - Point B (Anisotropic Kuwahara + Warm-Cool Colored Shadows): cortiz2894/stylized-components & madblade/brush-renderer
//   - Point 2 (Real-Time Camera-Velocity Depth Reprojection Motion Blur): gkjohnson/threejs-sandbox & 0beqz/realism-effects

(function () {
  // ---------------------------------------------------------------------------
  // 1. Helper: Renders 3D Scene Normal Buffer + DepthTexture in 1 pass
  //    Excludes 2D character cards & transparent FX sprites so zero box outlines!
  // ---------------------------------------------------------------------------
  function createDepthNormalCapture(width, height) {
    const depthTexture = new THREE.DepthTexture(width, height);
    depthTexture.type = THREE.UnsignedIntType;
    depthTexture.format = THREE.DepthFormat;
    depthTexture.minFilter = THREE.NearestFilter;
    depthTexture.magFilter = THREE.NearestFilter;

    const target = new THREE.WebGLRenderTarget(width, height, {
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      format: THREE.RGBAFormat,
      depthTexture: depthTexture,
      depthBuffer: true,
      stencilBuffer: false
    });

    const normalMat = new THREE.MeshNormalMaterial();
    const clearColor = new THREE.Color(0.5, 0.5, 1.0);
    const prevClear = new THREE.Color();

    function capture(renderer, scene, camera) {
      const hidden = [];
      const cards = [];
      scene.traverse((obj) => {
        if (!obj.visible) return;
        if (obj.userData.is2DCard && obj.userData.normalCutoutMaterial) {
          obj.visible = false;
          cards.push({ obj, origMat: obj.material });
        } else if (
          obj.isSprite ||
          obj.userData.skipOutline ||
          (obj.isMesh && obj.material && obj.material.transparent && !obj.material.alphaTest)
        ) {
          obj.visible = false;
          hidden.push(obj);
        }
      });

      const prevOverride = scene.overrideMaterial;
      const prevBg = scene.background;
      const prevTarget = renderer.getRenderTarget();
      const prevAutoClear = renderer.autoClear;
      const prevLayersMask = camera.layers.mask;
      renderer.getClearColor(prevClear);
      const prevClearAlpha = renderer.getClearAlpha();

      // Pass 1: 3D scene Depth + Surface Normals
      scene.overrideMaterial = normalMat;
      scene.background = null;
      renderer.setRenderTarget(target);
      renderer.setClearColor(clearColor, 1.0);
      renderer.autoClear = true;
      renderer.clear(true, true, false);
      renderer.render(scene, camera);

      // Pass 2: Alpha-cutout 2D character cards write their foreground Z-depth & flat normal
      // so background 3D cliff/pyramid/rail outlines NEVER bleed onto 2D character faces!
      if (cards.length > 0) {
        scene.overrideMaterial = null;
        renderer.autoClear = false;
        for (let i = 0; i < cards.length; i++) {
          cards[i].obj.visible = true;
          cards[i].obj.material = cards[i].obj.userData.normalCutoutMaterial;
        }
        camera.layers.set(2);
        renderer.render(scene, camera);
        camera.layers.mask = prevLayersMask;
        for (let i = 0; i < cards.length; i++) {
          cards[i].obj.material = cards[i].origMat;
        }
      }

      // Restore scene & renderer state
      scene.overrideMaterial = prevOverride;
      scene.background = prevBg;
      renderer.setRenderTarget(prevTarget);
      renderer.setClearColor(prevClear, prevClearAlpha);
      renderer.autoClear = prevAutoClear;

      for (let i = 0; i < hidden.length; i++) {
        hidden[i].visible = true;
      }
    }

    function setSize(w, h) {
      target.setSize(Math.max(1, Math.floor(w)), Math.max(1, Math.floor(h)));
    }

    return { target, depthTexture, capture, setSize };
  }

  // ---------------------------------------------------------------------------
  // 2. Point A + Point B: Anisotropic Kuwahara + Depth/Normal Outlines + Colored Shadows
  // ---------------------------------------------------------------------------
  const PainterlyShader = {
    uniforms: {
      tDiffuse: { value: null },
      tDepth: { value: null },
      tNormal: { value: null },
      uResolution: { value: new THREE.Vector2(540, 960) },
      uCameraNear: { value: 0.1 },
      uCameraFar: { value: 360.0 },
      uPaintStrength: { value: 0.68 },
      uEdgeStrength: { value: 0.52 },
      uGrainStrength: { value: 0.024 },
      uTime: { value: 0.0 }
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      #include <packing>

      uniform sampler2D tDiffuse;
      uniform sampler2D tDepth;
      uniform sampler2D tNormal;
      uniform vec2 uResolution;
      uniform float uCameraNear;
      uniform float uCameraFar;
      uniform float uPaintStrength;
      uniform float uEdgeStrength;
      uniform float uGrainStrength;
      uniform float uTime;
      varying vec2 vUv;

      float luma(vec3 c) {
        return dot(c, vec3(0.299, 0.587, 0.114));
      }

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      // Linear orthographic depth [0..1] (ported from OmarShehata/webgl-outlines)
      float readLinearDepth(vec2 uv) {
        float fragCoordZ = texture2D(tDepth, uv).x;
        float viewZ = perspectiveDepthToViewZ(fragCoordZ, uCameraNear, uCameraFar);
        return viewZToOrthographicDepth(viewZ, uCameraNear, uCameraFar);
      }

      // Fast 4-tap Cross-Gradient Structure Tensor (60fps GPU optimized!)
      vec3 computeFlow(vec2 uv, vec2 texel) {
        vec3 cL = texture2D(tDiffuse, uv + vec2(-1.0,  0.0) * texel).rgb;
        vec3 cR = texture2D(tDiffuse, uv + vec2( 1.0,  0.0) * texel).rgb;
        vec3 cB = texture2D(tDiffuse, uv + vec2( 0.0, -1.0) * texel).rgb;
        vec3 cT = texture2D(tDiffuse, uv + vec2( 0.0,  1.0) * texel).rgb;

        vec3 Sx = cR - cL;
        vec3 Sy = cT - cB;

        float Jxx = dot(Sx, Sx);
        float Jyy = dot(Sy, Sy);
        float Jxy = dot(Sx, Sy);

        float trace = Jxx + Jyy;
        float disc = sqrt(max(0.0, (Jxx - Jyy) * (Jxx - Jyy) + 4.0 * Jxy * Jxy));
        float l1 = 0.5 * (trace + disc);
        float l2 = 0.5 * (trace - disc);
        float anisotropy = (l1 + l2 > 1e-4) ? clamp((l1 - l2) / (l1 + l2 + 1e-4), 0.0, 1.0) : 0.0;
        float phi = 0.5 * atan(2.0 * Jxy, Jxx - Jyy) + 1.5707963;
        return vec3(cos(phi), sin(phi), anisotropy);
      }

      // 60fps-Optimized Anisotropic Directional Kuwahara Filter (4 rotated stretched 2x2 quadrants = 16 taps)
      vec3 anisotropicKuwahara(vec2 uv, vec2 texel) {
        vec3 flow = computeFlow(uv, texel * 1.25);
        float cPhi = flow.x;
        float sPhi = flow.y;
        float aniso = flow.z;

        float alpha = 1.10;
        float sx = ((alpha + aniso) / alpha) * 1.35;
        float sy = (alpha / (alpha + aniso)) * 1.35;
        mat2 rot = mat2(cPhi, -sPhi, sPhi, cPhi);

        vec3 m0 = vec3(0.0), m1 = vec3(0.0), m2 = vec3(0.0), m3 = vec3(0.0);
        vec3 s0 = vec3(0.0), s1 = vec3(0.0), s2 = vec3(0.0), s3 = vec3(0.0);

        for (int j = -1; j <= 0; j++) {
          for (int i = -1; i <= 0; i++) {
            vec2 o = rot * (vec2(float(i) * sx, float(j) * sy)) * texel;
            vec3 c = texture2D(tDiffuse, uv + o).rgb;
            m0 += c; s0 += c * c;
          }
        }
        for (int j = -1; j <= 0; j++) {
          for (int i = 0; i <= 1; i++) {
            vec2 o = rot * (vec2(float(i) * sx, float(j) * sy)) * texel;
            vec3 c = texture2D(tDiffuse, uv + o).rgb;
            m1 += c; s1 += c * c;
          }
        }
        for (int j = 0; j <= 1; j++) {
          for (int i = 0; i <= 1; i++) {
            vec2 o = rot * (vec2(float(i) * sx, float(j) * sy)) * texel;
            vec3 c = texture2D(tDiffuse, uv + o).rgb;
            m2 += c; s2 += c * c;
          }
        }
        for (int j = 0; j <= 1; j++) {
          for (int i = -1; i <= 0; i++) {
            vec2 o = rot * (vec2(float(i) * sx, float(j) * sy)) * texel;
            vec3 c = texture2D(tDiffuse, uv + o).rgb;
            m3 += c; s3 += c * c;
          }
        }

        float invN = 0.25;
        m0 *= invN; m1 *= invN; m2 *= invN; m3 *= invN;
        vec3 v0 = abs(s0 * invN - m0 * m0);
        vec3 v1 = abs(s1 * invN - m1 * m1);
        vec3 v2 = abs(s2 * invN - m2 * m2);
        vec3 v3 = abs(s3 * invN - m3 * m3);

        float d0 = v0.r + v0.g + v0.b;
        float d1 = v1.r + v1.g + v1.b;
        float d2 = v2.r + v2.g + v2.b;
        float d3 = v3.r + v3.g + v3.b;

        vec3 best = m0;
        float minD = d0;
        if (d1 < minD) { minD = d1; best = m1; }
        if (d2 < minD) { minD = d2; best = m2; }
        if (d3 < minD) { minD = d3; best = m3; }
        return best;
      }

      // Point A: Depth + Surface Normal Outline (Blender Grease Pencil Line Art style)
      float computeDepthNormalOutline(vec2 uv, vec2 texel) {
        float d0 = readLinearDepth(uv);
        // Depth discontinuity (object silhouettes)
        float dDiff = 0.0;
        dDiff += abs(d0 - readLinearDepth(uv + vec2( 1.0,  0.0) * texel));
        dDiff += abs(d0 - readLinearDepth(uv + vec2(-1.0,  0.0) * texel));
        dDiff += abs(d0 - readLinearDepth(uv + vec2( 0.0,  1.0) * texel));
        dDiff += abs(d0 - readLinearDepth(uv + vec2( 0.0, -1.0) * texel));
        // Scale threshold by distance so distant cliffs don't black out
        float distFade = 1.0 - smoothstep(0.28, 0.85, d0);
        float depthEdge = smoothstep(0.008, 0.032, dDiff * (1.0 + (1.0 - d0) * 1.4)) * distFade;

        // Surface normal discontinuity (hard architectural & prop creases)
        vec3 n0 = texture2D(tNormal, uv).rgb;
        float nDiff = 0.0;
        nDiff += distance(n0, texture2D(tNormal, uv + vec2( 1.0,  0.0) * texel).rgb);
        nDiff += distance(n0, texture2D(tNormal, uv + vec2(-1.0,  0.0) * texel).rgb);
        nDiff += distance(n0, texture2D(tNormal, uv + vec2( 0.0,  1.0) * texel).rgb);
        nDiff += distance(n0, texture2D(tNormal, uv + vec2( 0.0, -1.0) * texel).rgb);
        nDiff += distance(n0, texture2D(tNormal, uv + vec2( 1.0,  1.0) * texel).rgb) * 0.5;
        nDiff += distance(n0, texture2D(tNormal, uv + vec2(-1.0,  1.0) * texel).rgb) * 0.5;
        nDiff += distance(n0, texture2D(tNormal, uv + vec2( 1.0, -1.0) * texel).rgb) * 0.5;
        nDiff += distance(n0, texture2D(tNormal, uv + vec2(-1.0, -1.0) * texel).rgb) * 0.5;
        float normalEdge = smoothstep(0.55, 1.45, nDiff) * (0.45 + 0.55 * distFade);

        // Ignore pure sky pixels
        float isGeo = 1.0 - step(0.999, d0);
        return clamp(max(depthEdge, normalEdge * 0.85), 0.0, 1.0) * isGeo;
      }

      void main() {
        vec2 texel = 1.0 / max(uResolution, vec2(1.0));
        vec3 orig = texture2D(tDiffuse, vUv).rgb;
        vec3 painted = anisotropicKuwahara(vUv, texel * 1.2);

        // Preserve ultra-crisp dark ink lines & tiny eyes from 2D character pass
        float cLuma = luma(orig);
        float inkProtect = smoothstep(0.06, 0.24, cLuma);
        vec3 base = mix(orig, mix(orig, painted, uPaintStrength), inkProtect);

        // Point A: Depth + Normal Silhouette & Crease Ink Outlines
        float outline = computeDepthNormalOutline(vUv, texel) * uEdgeStrength;
        vec3 inkCol = vec3(0.085, 0.072, 0.095); // rich warm-indigo ink
        vec3 col = mix(base, inkCol, outline * inkProtect);

        // Point B: Blender Warm-Cool Colored Shadows & Sunlit Highlight Lift
        float lum = luma(col);
        float shMask = (1.0 - smoothstep(0.08, 0.44, lum)) * smoothstep(0.02, 0.12, lum);
        float hiMask = smoothstep(0.58, 0.94, lum);
        // Cool cobalt-violet shadow tint + warm golden sun highlight
        col += vec3(-0.014, 0.002, 0.044) * shMask;
        col += vec3(0.028, 0.016, -0.012) * hiMask;

        // Soft warm highlight bloom on locomotive headlight, sparks & skylight
        vec3 b1 = texture2D(tDiffuse, vUv + texel * vec2( 2.5,  2.5)).rgb;
        vec3 b2 = texture2D(tDiffuse, vUv + texel * vec2(-2.5,  2.5)).rgb;
        vec3 b3 = texture2D(tDiffuse, vUv + texel * vec2( 2.5, -2.5)).rgb;
        vec3 b4 = texture2D(tDiffuse, vUv + texel * vec2(-2.5, -2.5)).rgb;
        vec3 blur = (b1 + b2 + b3 + b4) * 0.25;
        float hi = smoothstep(0.70, 0.96, luma(blur));
        col += blur * hi * 0.15;

        // Subtle 12fps quantized paper/canvas weave & grain
        float t12 = floor(uTime * 12.0) * 0.17;
        float weave = (sin(vUv.x * uResolution.x * 0.85) * cos(vUv.y * uResolution.y * 0.85)) * 0.5;
        float grain = (hash21(vUv * uResolution + t12) - 0.5) + weave * 0.35;
        col += grain * uGrainStrength;

        // Bright daylight gamma lift + gentle vignette
        col = pow(max(col, vec3(0.0)), vec3(0.92));
        vec2 dv = vUv - 0.5;
        float vig = 1.0 - dot(dv, dv) * 0.15;
        col *= clamp(vig, 0.87, 1.0);

        gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
      }
    `
  };

  // ---------------------------------------------------------------------------
  // 3. Point 2: Real-Time Camera-Velocity Depth Reprojection Motion Blur Pass
  //    Ported from gkjohnson/threejs-sandbox & 0beqz/realism-effects concepts
  //    Zero blur when camera is steady; dramatic directional streak on whip-pans!
  // ---------------------------------------------------------------------------
  const MotionBlurShader = {
    uniforms: {
      tDiffuse: { value: null },
      tDepth: { value: null },
      uInvViewProjection: { value: new THREE.Matrix4() },
      uPrevViewProjection: { value: new THREE.Matrix4() },
      uMotionBlurStrength: { value: 1.0 },
      uMaxBlur: { value: 0.12 },
      uTime: { value: 0.0 }
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D tDiffuse;
      uniform sampler2D tDepth;
      uniform mat4 uInvViewProjection;
      uniform mat4 uPrevViewProjection;
      uniform float uMotionBlurStrength;
      uniform float uMaxBlur;
      uniform float uTime;
      varying vec2 vUv;

      float hash12(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }

      void main() {
        if (uMotionBlurStrength <= 0.001) {
          gl_FragColor = texture2D(tDiffuse, vUv);
          return;
        }

        // Clamp sky depth slightly below 1.0 so sky/clouds also streak on whip-pans
        float z = min(texture2D(tDepth, vUv).x, 0.9997);
        vec4 clipPos = vec4(vUv * 2.0 - 1.0, z * 2.0 - 1.0, 1.0);
        vec4 worldPos = uInvViewProjection * clipPos;
        worldPos /= max(abs(worldPos.w), 1e-5) * sign(worldPos.w == 0.0 ? 1.0 : worldPos.w);

        vec4 prevClip = uPrevViewProjection * worldPos;
        vec2 prevUv = (prevClip.xy / max(abs(prevClip.w), 1e-5)) * 0.5 + 0.5;

        vec2 vel = (vUv - prevUv) * uMotionBlurStrength;
        float speed = length(vel);

        // Keep calm/slow shots razor-sharp; kick in smoothly on whip-pans & fast fly-throughs
        if (speed < 0.0035) {
          gl_FragColor = texture2D(tDiffuse, vUv);
          return;
        }

        float clampedSpeed = min(speed, uMaxBlur);
        vel = (vel / speed) * clampedSpeed;

        // 9-tap jittered directional smear (60fps optimized!)
        float jitter = (hash12(gl_FragCoord.xy + fract(uTime) * 73.1) - 0.5) / 9.0;
        vec3 acc = vec3(0.0);
        float wSum = 0.0;

        for (int i = -4; i <= 4; i++) {
          float fi = (float(i) / 8.0) + jitter;
          vec2 sampleUv = clamp(vUv - vel * fi, vec2(0.001), vec2(0.999));
          float w = 1.0 - abs(float(i)) * 0.11;
          acc += texture2D(tDiffuse, sampleUv).rgb * w;
          wSum += w;
        }

        gl_FragColor = vec4(acc / wSum, 1.0);
      }
    `
  };

  window.RC_DEPTH_NORMAL = createDepthNormalCapture;
  window.RC_PAINTERLY_SHADER = PainterlyShader;
  window.RC_MOTION_BLUR_SHADER = MotionBlurShader;
})();
