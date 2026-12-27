/**
 * High-Precision Single-Body Optical Liquid Glass Hero Stage (Analytic SDF GLSL).
 * Restored to the high-contrast darkroom optical crystal aesthetic inside Lusion's
 * rounded Hero showcase canvas on the bright #F2F3FA gallery page:
 * - ONE continuous, zero-clipping zero-gravity liquid crystal drop (smooth laminar flow)
 * - Pitch-dark obsidian interior with sharp silver-white HDR studio softboxes
 * - Authentic 2-surface internal raymarch + continuous Leica-grade RGB prism dispersion
 * - Sub-pixel cone-traced silhouette AA (zero jagged gear edges on desktop & mobile)
 */

import * as THREE from "three";

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

function createLiquidGlassFragmentShader(maxOuterSteps = 46, maxInnerSteps = 20) {
  return /* glsl */ `
    precision highp float;

    varying vec2 vUv;

    uniform float uTime;
    uniform vec2 uResolution;
    uniform vec2 uMouse;
    uniform float uScroll;
    uniform float uIsMobile;

    mat2 rot2(float a) {
      float s = sin(a), c = cos(a);
      return mat2(c, -s, s, c);
    }

    // C2-smooth cubic polynomial smooth-minimum (seamless liquid surface tension)
    float smin(float a, float b, float k) {
      float h = max(k - abs(a - b), 0.0) / k;
      return min(a, b) - h * h * h * k * (1.0 / 6.0);
    }

    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    // ONE Single Unified Zero-Gravity Liquid Glass Mass (Zero Crossing/Clipping Parts!)
    float mapLiquidGlass(vec3 p) {
      float t = uTime * 0.36;
      vec2 m = uMouse * (1.0 - uIsMobile * 0.72);

      vec3 q = p;
      q.xz *= rot2(sin(t * 0.42) * 0.24 + m.x * 0.34);
      q.yz *= rot2(cos(t * 0.36) * 0.16 - m.y * 0.26 + uScroll * 0.32);
      q.y -= sin(t * 0.52) * 0.06;

      vec3 s = q;
      s.xy *= rot2(-0.28);

      vec3 pA = vec3(
        -0.36 + sin(t * 0.62) * 0.12 + m.x * 0.09,
         0.28 + cos(t * 0.54) * 0.10 + m.y * 0.08,
         0.06 + sin(t * 0.46) * 0.08
      );
      float dA = length((s - pA) * vec3(0.92, 1.02, 1.08)) - (0.76 + 0.045 * sin(t * 0.78));

      vec3 pB = vec3(
         0.48 + cos(t * 0.58) * 0.11 - m.x * 0.06,
        -0.34 + sin(t * 0.66) * 0.11 + m.y * 0.07,
        -0.06 + cos(t * 0.50) * 0.08
      );
      float dB = length((s - pB) * vec3(0.96, 0.94, 1.12)) - (0.66 + 0.04 * cos(t * 0.72 + 1.1));

      vec3 pC = vec3(
         0.44 + sin(t * 0.52 + 1.8) * 0.10 + m.x * 0.12,
         0.38 + cos(t * 0.60 + 0.9) * 0.10 - m.y * 0.06,
         0.16 + sin(t * 0.44 + 2.2) * 0.07
      );
      float dC = length((s - pC) * vec3(1.04, 0.98, 1.06)) - (0.52 + 0.035 * sin(t * 0.84 + 2.3));

      float d = smin(dA, dB, 0.82);
      d = smin(d, dC, 0.76);

      float w1 = sin(s.x * 1.85 - t * 1.05 + cos(s.y * 1.45 + t * 0.65));
      float w2 = cos(s.y * 1.65 + t * 0.85 - sin(s.z * 1.55 - t * 0.70));
      float laminarRipple = (w1 * 0.55 + w2 * 0.45) * 0.048;

      return (d + laminarRipple) * 0.78;
    }

    vec3 calcNormal(vec3 p) {
      const float h = 0.0012;
      const vec2 k = vec2(1.0, -1.0);
      return normalize(
        k.xyy * mapLiquidGlass(p + k.xyy * h) +
        k.yyx * mapLiquidGlass(p + k.yyx * h) +
        k.yxy * mapLiquidGlass(p + k.yxy * h) +
        k.xxx * mapLiquidGlass(p + k.xxx * h)
      );
    }

    // High-Precision Darkroom Studio Lighting Environment (Linear Space)
    vec3 sampleStudioEnv(vec3 rd) {
      vec3 dir = normalize(rd);

      vec3 env = mix(
        vec3(0.0016, 0.0020, 0.0036),
        vec3(0.0068, 0.0102, 0.0215),
        smoothstep(-0.6, 0.9, dir.y)
      );

      float topBox =
        smoothstep(0.56, 0.88, dir.y) *
        smoothstep(0.65, 0.16, abs(dir.x - 0.10)) *
        smoothstep(0.72, 0.18, abs(dir.z + 0.14));
      env += vec3(3.6, 3.8, 4.2) * pow(topBox, 1.35);

      float keyDot = dot(dir, normalize(vec3(0.72, 0.54, 0.44)));
      env += vec3(3.9, 4.2, 4.8) * smoothstep(0.90, 0.992, keyDot);
      env += vec3(0.24, 0.44, 0.88) * pow(max(keyDot, 0.0), 10.0) * 0.68;

      float waveY = dir.y + 0.06 - dir.x * 0.28;
      float horizonRibbon = exp(-pow(waveY * 7.2, 2.0));
      env += mix(vec3(0.20, 0.40, 0.85), vec3(0.72, 0.82, 0.98), smoothstep(-0.5, 0.6, dir.x))
           * horizonRibbon * 0.95;

      float leftRim = smoothstep(0.62, 0.985, dot(dir, normalize(vec3(-0.82, 0.34, 0.46))));
      env += vec3(0.45, 0.86, 1.85) * pow(leftRim, 1.8) * 1.15;

      float warmFloor = smoothstep(0.42, 0.96, dot(dir, normalize(vec3(0.52, -0.68, 0.52))));
      env += vec3(0.88, 0.56, 0.34) * pow(warmFloor, 2.2) * 0.62;

      return env;
    }

    vec3 sampleBackdrop(vec2 uv, vec3 rd) {
      vec3 base = vec3(0.0022, 0.0025, 0.0040);
      float dCool = length((uv - vec2(0.56, 0.44)) * vec2(1.30, 1.12));
      float dWarm = length((uv - vec2(0.24, 0.74)) * vec2(1.42, 1.25));
      base += vec3(0.0062, 0.0112, 0.0250) * exp(-dCool * dCool * 2.5);
      base += vec3(0.0078, 0.0040, 0.0020) * exp(-dWarm * dWarm * 3.0);
      base += vec3(0.0012, 0.0018, 0.0032) * smoothstep(-0.4, 0.85, rd.y);
      return base;
    }

    vec3 smoothRefract(vec3 I, vec3 N, float eta) {
      float cosi = clamp(dot(-I, N), -1.0, 1.0);
      float k = 1.0 - eta * eta * (1.0 - cosi * cosi);
      vec3 refl = reflect(I, N);
      if (k <= 0.0) return refl;
      vec3 refr = normalize(eta * I + (eta * cosi - sqrt(k)) * N);
      return normalize(mix(refl, refr, smoothstep(0.0, 0.22, k)));
    }

    vec3 shadeLiquidGlass(vec3 pos1, vec3 rd, vec3 N1, vec2 uv) {
      vec3 V = -rd;
      float NoV = clamp(dot(N1, V), 0.0, 1.0);
      float fresnel = 0.04 + 0.96 * pow(1.0 - NoV, 4.4);

      vec3 R1 = reflect(rd, N1);
      vec3 reflCol = sampleStudioEnv(R1);

      vec3 refrIn = normalize(refract(rd, N1, 1.0 / 1.48));
      float tIn = 0.08;
      vec3 pos2 = pos1 + refrIn * 0.65;
      for (int i = 0; i < ${maxInnerSteps}; i++) {
        vec3 pInside = pos1 + refrIn * tIn;
        float dInside = -mapLiquidGlass(pInside);
        if (dInside < 0.008 || tIn > 3.4) {
          pos2 = pInside;
          break;
        }
        tIn += max(dInside * 0.96, 0.055);
        pos2 = pInside;
      }

      float thickness = clamp(tIn, 0.12, 2.4);
      float exitTrust = smoothstep(0.10, 0.45, NoV);
      vec3 N2 = normalize(mix(-N1, -calcNormal(pos2), exitTrust));

      vec3 outR = smoothRefract(refrIn, N2, 1.45);
      vec3 outG = smoothRefract(refrIn, N2, 1.48);
      vec3 outB = smoothRefract(refrIn, N2, 1.52);

      vec3 envRefr = vec3(
        sampleStudioEnv(outR).r,
        sampleStudioEnv(outG).g,
        sampleStudioEnv(outB).b
      );

      vec3 bgRefr = sampleBackdrop(uv + (outG.xy - rd.xy) * 0.24, outG);
      vec3 refrCol = bgRefr + envRefr * 0.72;

      vec3 transmittance = exp(-vec3(0.26, 0.16, 0.09) * thickness * 0.65);
      refrCol *= transmittance;

      float internalGlow = pow(1.0 - NoV, 2.6) * smoothstep(0.2, 1.4, thickness);
      refrCol += vec3(0.18, 0.30, 0.56) * internalGlow * 0.42;

      vec3 H1 = normalize(normalize(vec3(0.56, 0.74, 0.60)) + V);
      vec3 H2 = normalize(normalize(vec3(-0.74, 0.40, 0.54)) + V);
      float spec1 = pow(max(dot(N1, H1), 0.0), 220.0);
      float spec2 = pow(max(dot(N1, H2), 0.0), 110.0);

      vec3 glass = mix(refrCol, reflCol, clamp(fresnel * 0.92 + 0.03, 0.03, 0.95));
      glass += vec3(2.2, 2.35, 2.6) * spec1;
      glass += vec3(0.65, 0.95, 1.55) * spec2 * 0.75;

      float rim = pow(1.0 - NoV, 5.2);
      glass += vec3(0.45, 0.64, 0.96) * rim * 0.58;

      return glass;
    }

    vec3 acesToneMap(vec3 x) {
      const float a = 2.51;
      const float b = 0.03;
      const float c = 2.43;
      const float d = 0.59;
      const float e = 0.14;
      return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
    }

    vec3 renderRay(vec2 fragCoord) {
      vec2 uv = fragCoord / uResolution;
      vec2 p = (fragCoord - 0.5 * uResolution) / uResolution.y;

      vec2 centerShift = uIsMobile > 0.5 ? vec2(0.0, 0.07) : vec2(0.08, 0.01);
      p -= centerShift;

      float camZ = uIsMobile > 0.5 ? 5.10 : 4.18;
      vec3 ro = vec3(uMouse.x * 0.12, uMouse.y * 0.09 - uScroll * 0.36, camZ);
      vec3 rd = normalize(vec3(p, -1.65));

      vec3 bg = sampleBackdrop(uv, rd);

      float bProj = dot(-ro, rd);
      float hSq = dot(ro, ro) - bProj * bProj;
      if (hSq > 1.85 * 1.85) {
        return bg;
      }

      float tMin = max(0.2, bProj - sqrt(max(0.0, 1.85 * 1.85 - hSq)));
      float tMax = bProj + sqrt(max(0.0, 1.85 * 1.85 - hSq));

      float pixelAngle = 1.9 / uResolution.y;
      float t = tMin;
      float minEdgeRatio = 10.0;
      float bestEdgeT = tMin;
      bool hit = false;

      for (int i = 0; i < ${maxOuterSteps}; i++) {
        vec3 pos = ro + rd * t;
        float d = mapLiquidGlass(pos);

        float coneRadius = max(0.0014, t * pixelAngle);
        float ratio = d / coneRadius;
        if (ratio < minEdgeRatio) {
          minEdgeRatio = ratio;
          bestEdgeT = t;
        }

        if (d < 0.0009) {
          hit = true;
          break;
        }
        t += max(d, 0.004);
        if (t > tMax) break;
      }

      vec3 col = bg;

      if (hit) {
        vec3 pos = ro + rd * t;
        vec3 N = calcNormal(pos);
        col = shadeLiquidGlass(pos, rd, N, uv);
        float edgeSoft = smoothstep(0.0, 0.11, abs(dot(N, -rd)));
        col = mix(mix(bg, col, 0.80), col, edgeSoft);
      } else if (minEdgeRatio < 1.35) {
        vec3 edgePos = ro + rd * bestEdgeT;
        vec3 edgeN = calcNormal(edgePos);
        vec3 edgeCol = shadeLiquidGlass(edgePos, rd, edgeN, uv);
        float coverage = smoothstep(1.35, 0.0, minEdgeRatio);
        col = mix(bg, edgeCol, coverage);
      }

      return col;
    }

    void main() {
      vec2 uv = vUv;
      vec3 col = renderRay(gl_FragCoord.xy);

      col = acesToneMap(col);
      col = pow(col, vec3(1.0 / 2.2));

      float vig = smoothstep(1.48, 0.22, length((uv - 0.5) * vec2(1.20, 1.04)));
      col *= mix(0.68, 1.0, vig);

      float grain = hash21(gl_FragCoord.xy + fract(uTime * 17.3) * 97.0) - 0.5;
      col += grain * 0.014;

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `;
}

export function initHeroWebGL() {
  const canvas = document.getElementById("hero-webgl-canvas");
  const stageEl = document.getElementById("hero-stage-shell") || document.getElementById("hero-section");
  if (!canvas || !stageEl) {
    return { setScrollProgress: () => {} };
  }

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.innerWidth <= 768 || window.matchMedia("(pointer: coarse)").matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });
  } catch {
    return { setScrollProgress: () => {} };
  }

  const maxDpr = isMobile ? 1.5 : 1.75;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const uniforms = {
    uTime: { value: 1.2 },
    uResolution: { value: new THREE.Vector2(1320, 760) },
    uMouse: { value: new THREE.Vector2(0.0, 0.0) },
    uScroll: { value: 0.0 },
    uIsMobile: { value: isMobile ? 1.0 : 0.0 },
  };

  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: createLiquidGlassFragmentShader(isMobile ? 36 : 46, isMobile ? 14 : 20),
    uniforms,
    depthWrite: false,
    depthTest: false,
  });

  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  scene.add(quad);

  function resize() {
    const rect = stageEl.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const nowMobile = window.innerWidth <= 768 || window.matchMedia("(pointer: coarse)").matches;
    uniforms.uIsMobile.value = nowMobile ? 1.0 : 0.0;
    renderer.setSize(w, h, false);
    const dpr = renderer.getPixelRatio();
    uniforms.uResolution.value.set(w * dpr, h * dpr);
  }
  resize();
  window.addEventListener("resize", resize, { passive: true });

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let isVisible = true;

  if (!isMobile && !prefersReduced) {
    window.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType !== "mouse") return;
        pointer.tx = (event.clientX / window.innerWidth) * 2 - 1;
        pointer.ty = -((event.clientY / window.innerHeight) * 2 - 1);
      },
      { passive: true }
    );
  }

  if ("IntersectionObserver" in window) {
    const visObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0].isIntersecting;
      },
      { threshold: 0.01 }
    );
    visObserver.observe(stageEl);
  }

  const clock = new THREE.Clock();

  function renderFrame() {
    requestAnimationFrame(renderFrame);
    if (!isVisible || document.hidden) return;

    uniforms.uTime.value = 1.2 + clock.getElapsedTime();
    pointer.x += (pointer.tx - pointer.x) * 0.045;
    pointer.y += (pointer.ty - pointer.y) * 0.045;
    uniforms.uMouse.value.set(pointer.x, pointer.y);

    renderer.render(scene, camera);
  }

  renderer.render(scene, camera);
  if (!prefersReduced) {
    requestAnimationFrame(renderFrame);
  }

  return {
    setScrollProgress(p) {
      uniforms.uScroll.value = Math.max(0, Math.min(1, p));
      if (prefersReduced) {
        renderer.render(scene, camera);
      }
    },
  };
}
