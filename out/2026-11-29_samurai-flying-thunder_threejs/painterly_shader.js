// RicksClips3000 Live GLSL Painterly + Ink + Paper-Grain Post-Processing Coat
// Coats the 3D Three.js scene directly in real-time (60fps, zero bleeding, zero cloud GPU!)

(function () {
  const PainterlyShader = {
    uniforms: {
      tDiffuse: { value: null },
      uResolution: { value: new THREE.Vector2(540, 960) },
      uPaintStrength: { value: 0.72 },
      uEdgeStrength: { value: 0.34 },
      uGrainStrength: { value: 0.032 },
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
      uniform vec2 uResolution;
      uniform float uPaintStrength;
      uniform float uEdgeStrength;
      uniform float uGrainStrength;
      uniform float uTime;
      varying vec2 vUv;

      float luma(vec3 c) {
        return dot(c, vec3(0.299, 0.587, 0.114));
      }

      // Fast deterministic hash for subtle organic paper/canvas grain
      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      // 4-Quadrant Kuwahara Painterly Filter (radius = 2 -> 3x3 per quadrant)
      // Turns smooth 3D shading into crisp brush-painted strokes without smearing!
      vec3 kuwahara(vec2 uv, vec2 texel) {
        vec3 m0 = vec3(0.0), m1 = vec3(0.0), m2 = vec3(0.0), m3 = vec3(0.0);
        vec3 s0 = vec3(0.0), s1 = vec3(0.0), s2 = vec3(0.0), s3 = vec3(0.0);

        for (int j = -2; j <= 0; j++) {
          for (int i = -2; i <= 0; i++) {
            vec3 c = texture2D(tDiffuse, uv + vec2(float(i), float(j)) * texel).rgb;
            m0 += c; s0 += c * c;
          }
        }
        for (int j = -2; j <= 0; j++) {
          for (int i = 0; i <= 2; i++) {
            vec3 c = texture2D(tDiffuse, uv + vec2(float(i), float(j)) * texel).rgb;
            m1 += c; s1 += c * c;
          }
        }
        for (int j = 0; j <= 2; j++) {
          for (int i = 0; i <= 2; i++) {
            vec3 c = texture2D(tDiffuse, uv + vec2(float(i), float(j)) * texel).rgb;
            m2 += c; s2 += c * c;
          }
        }
        for (int j = 0; j <= 2; j++) {
          for (int i = -2; i <= 0; i++) {
            vec3 c = texture2D(tDiffuse, uv + vec2(float(i), float(j)) * texel).rgb;
            m3 += c; s3 += c * c;
          }
        }

        float invN = 1.0 / 9.0;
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

      void main() {
        vec2 texel = 1.0 / max(uResolution, vec2(1.0));
        vec3 orig = texture2D(tDiffuse, vUv).rgb;
        vec3 painted = kuwahara(vUv, texel * 1.15);

        // Preserve ultra-crisp dark ink lines & tiny eyes from original 2D character pass
        float cLuma = luma(orig);
        float inkProtect = smoothstep(0.06, 0.24, cLuma);
        vec3 base = mix(orig, mix(orig, painted, uPaintStrength), inkProtect);

        // Sobel ink contour pass across 3D geometry & props
        float tl = luma(texture2D(tDiffuse, vUv + texel * vec2(-1.0,  1.0)).rgb);
        float tm = luma(texture2D(tDiffuse, vUv + texel * vec2( 0.0,  1.0)).rgb);
        float tr = luma(texture2D(tDiffuse, vUv + texel * vec2( 1.0,  1.0)).rgb);
        float ml = luma(texture2D(tDiffuse, vUv + texel * vec2(-1.0,  0.0)).rgb);
        float mr = luma(texture2D(tDiffuse, vUv + texel * vec2( 1.0,  0.0)).rgb);
        float bl = luma(texture2D(tDiffuse, vUv + texel * vec2(-1.0, -1.0)).rgb);
        float bm = luma(texture2D(tDiffuse, vUv + texel * vec2( 0.0, -1.0)).rgb);
        float br = luma(texture2D(tDiffuse, vUv + texel * vec2( 1.0, -1.0)).rgb);

        float gx = -tl - 2.0 * ml - bl + tr + 2.0 * mr + br;
        float gy = -tl - 2.0 * tm - tr + bl + 2.0 * bm + br;
        float edge = clamp(length(vec2(gx, gy)), 0.0, 1.0);
        float inkMask = smoothstep(0.18, 0.55, edge) * uEdgeStrength;
        vec3 inkCol = vec3(0.075, 0.065, 0.070);
        vec3 col = mix(base, inkCol, inkMask);

        // Subtle warm highlight lift on lanterns, fire, moon & glowing hanok windows
        vec3 b1 = texture2D(tDiffuse, vUv + texel * vec2( 2.5,  2.5)).rgb;
        vec3 b2 = texture2D(tDiffuse, vUv + texel * vec2(-2.5,  2.5)).rgb;
        vec3 b3 = texture2D(tDiffuse, vUv + texel * vec2( 2.5, -2.5)).rgb;
        vec3 b4 = texture2D(tDiffuse, vUv + texel * vec2(-2.5, -2.5)).rgb;
        vec3 blur = (b1 + b2 + b3 + b4) * 0.25;
        float hi = smoothstep(0.68, 0.96, luma(blur));
        col += blur * hi * 0.16;

        // Subtle canvas weave & paper grain (quantized at 12fps for hand-drawn feel)
        float t12 = floor(uTime * 12.0) * 0.17;
        float weave = (sin(vUv.x * uResolution.x * 0.9) * cos(vUv.y * uResolution.y * 0.9)) * 0.5;
        float grain = (hash21(vUv * uResolution + t12) - 0.5) + weave * 0.35;
        col += grain * uGrainStrength;

        // Gentle cinematic vignette framing
        vec2 dv = vUv - 0.5;
        float vig = 1.0 - dot(dv, dv) * 0.32;
        col *= clamp(vig, 0.72, 1.0);

        gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
      }
    `
  };

  window.RC_PAINTERLY_SHADER = PainterlyShader;
})();
