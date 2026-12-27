/**
 * High-Precision Bright-Gallery Single-Body Optical Liquid Glass Hero (Analytic SDF GLSL).
 *
 * Calibrated specifically for a luminous Lusion platinum-white gallery canvas (#F3F5FA):
 * - ONE continuous, zero-clipping laminar zero-gravity liquid crystal drop.
 * - Real studio bright-field glass photography lighting: luminous white cyclorama +
 *   architectural charcoal negative-fill flags + Cobalt refraction contours + crisp
 *   specular softboxes + delicate Cauchy RGB chromatic dispersion.
 * - Seamless edge blend into #F3F5FA (zero visible box border with page below).
 * - Sub-pixel cone-traced silhouette AA (zero jagged gear edges).
 */

import * as THREE from "three";

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

function createLiquidGlassFragmentShader(maxOuterSteps = 44, maxInnerSteps = 18) {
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

    // C2-smooth cubic polynomial smooth-minimum (seamless surface tension)
    float smin(float a, float b, float k) {
      float h = max(k - abs(a - b), 0.0) / k;
      return min(a, b) - h * h * h * k * (1.0 / 6.0);
    }

    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    // -------------------------------------------------------------------------
    // ONE Unified Zero-Gravity Liquid Glass Drop (Zero Crossing/Clipping Parts!)
    // -------------------------------------------------------------------------
    float mapLiquidGlass(vec3 p) {
      float t = uTime * 0.34;
      vec2 m = uMouse * (1.0 - uIsMobile * 0.72);

      vec3 q = p;
      q.xz *= rot2(sin(t * 0.40) * 0.24 + m.x * 0.32);
      q.yz *= rot2(cos(t * 0.34) * 0.15 - m.y * 0.24 + uScroll * 0.30);
      q.y -= sin(t * 0.50) * 0.06;

      vec3 s = q;
      s.xy *= rot2(-0.28);

      vec3 pA = vec3(
        -0.36 + sin(t * 0.60) * 0.12 + m.x * 0.09,
         0.26 + cos(t * 0.52) * 0.10 + m.y * 0.08,
         0.06 + sin(t * 0.44) * 0.08
      );
      float dA = length((s - pA) * vec3(0.92, 1.02, 1.08)) - (0.76 + 0.042 * sin(t * 0.76));

      vec3 pB = vec3(
         0.48 + cos(t * 0.56) * 0.11 - m.x * 0.06,
        -0.34 + sin(t * 0.64) * 0.11 + m.y * 0.07,
        -0.06 + cos(t * 0.48) * 0.08
      );
      float dB = length((s - pB) * vec3(0.96, 0.94, 1.12)) - (0.66 + 0.038 * cos(t * 0.70 + 1.1));

      vec3 pC = vec3(
         0.44 + sin(t * 0.50 + 1.8) * 0.10 + m.x * 0.12,
         0.38 + cos(t * 0.58 + 0.9) * 0.10 - m.y * 0.06,
         0.16 + sin(t * 0.42 + 2.2) * 0.07
      );
      float dC = length((s - pC) * vec3(1.04, 0.98, 1.06)) - (0.52 + 0.034 * sin(t * 0.82 + 2.3));

      float d = smin(dA, dB, 0.84);
      d = smin(d, dC, 0.78);

      // Slow laminar surface-tension waves
      float w1 = sin(s.x * 1.80 - t * 1.02 + cos(s.y * 1.40 + t * 0.62));
      float w2 = cos(s.y * 1.60 + t * 0.82 - sin(s.z * 1.50 - t * 0.68));
      float ripple = (w1 * 0.55 + w2 * 0.45) * 0.044;

      return (d + ripple) * 0.78;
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

    // -------------------------------------------------------------------------
    // Bright-Field Optical Glass Studio Environment (White Cyclorama + Negative Fill)
    // Authentic studio glass photography: bright skylight + dark architectural flags
    // + Electric Cobalt optical accent strips so clear glass sculpts crisply on white!
    // -------------------------------------------------------------------------
    vec3 sampleBrightStudioEnv(vec3 rd) {
      vec3 dir = normalize(rd);

      // Bright platinum-white studio cyclorama base
      vec3 env = mix(
        vec3(0.84, 0.87, 0.95),
        vec3(0.98, 0.99, 1.00),
        smoothstep(-0.6, 0.75, dir.y)
      );

      // Architectural negative-fill dark glass flags (gives crystal liquid glass real optical contour!)
      float leftFlag =
        smoothstep(-0.22, -0.78, dir.x) *
        smoothstep(0.72, 0.08, abs(dir.y + 0.05));
      env = mix(env, vec3(0.11, 0.16, 0.30), leftFlag * 0.82);

      float rightLowerFlag =
        smoothstep(0.28, 0.86, dir.x) *
        smoothstep(-0.02, -0.68, dir.y);
      env = mix(env, vec3(0.14, 0.21, 0.42), rightLowerFlag * 0.74);

      // Crisp Lusion Electric Cobalt architectural ribbon refracted inside the glass
      float cobaltBand = exp(-pow((dir.y + 0.12 - dir.x * 0.36) * 6.5, 2.0));
      env = mix(env, vec3(0.20, 0.42, 0.98), cobaltBand * 0.62);

      // Delicate warm champagne-amber studio bounce strip (adds luxury jewel warmth)
      float warmStrip = exp(-pow((dir.y + 0.38 + dir.x * 0.28) * 8.5, 2.0));
      env = mix(env, vec3(0.98, 0.78, 0.66), warmStrip * 0.44);

      // Crisp pure-white overhead architectural skylight softboxes
      float topBox =
        smoothstep(0.55, 0.90, dir.y) *
        smoothstep(0.68, 0.14, abs(dir.x - 0.12));
      env += vec3(0.75, 0.78, 0.84) * pow(topBox, 1.4);

      float keySpec = smoothstep(0.88, 0.99, dot(dir, normalize(vec3(0.68, 0.58, 0.45))));
      env += vec3(0.95, 0.97, 1.00) * keySpec;

      return env;
    }

    // Seamless bright gallery backdrop matching CSS #F3F5FA (0.953, 0.961, 0.980)
    vec3 sampleBackdrop(vec2 uv) {
      vec3 base = vec3(0.953, 0.961, 0.980);
      // Whisper-subtle atmospheric daylight aura behind the crystal glass
      float dCool = length((uv - vec2(0.56, 0.46)) * vec2(1.35, 1.15));
      base -= vec3(0.032, 0.022, 0.004) * exp(-dCool * dCool * 2.8);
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

    // Bright-Field Optical Crystal Liquid Glass Shading (2-Surface Refraction + RGB Dispersion)
    vec3 shadeLiquidGlass(vec3 pos1, vec3 rd, vec3 N1, vec2 uv) {
      vec3 V = -rd;
      float NoV = clamp(dot(N1, V), 0.0, 1.0);

      // Clear optical borosilicate crystal Fresnel
      float fresnel = 0.05 + 0.95 * pow(1.0 - NoV, 3.8);

      // Crisp specular reflection of the white studio + negative-fill ribbons
      vec3 R1 = reflect(rd, N1);
      vec3 reflCol = sampleBrightStudioEnv(R1);

      // True 2-surface internal raymarch through the single liquid drop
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

      // Delicate Leica-lens RGB Cauchy chromatic dispersion (R/G/B distinct IORs)
      vec3 outR = smoothRefract(refrIn, N2, 1.44);
      vec3 outG = smoothRefract(refrIn, N2, 1.48);
      vec3 outB = smoothRefract(refrIn, N2, 1.53);

      vec3 refrCol = vec3(
        sampleBrightStudioEnv(outR).r,
        sampleBrightStudioEnv(outG).g,
        sampleBrightStudioEnv(outB).b
      );

      // Subtle cool crystal-quartz Beer-Lambert absorption in thicker core
      vec3 crystalTint = exp(-vec3(0.08, 0.045, 0.012) * thickness * 0.72);
      refrCol *= crystalTint;

      // Crisp gallery specular pinlights
      vec3 H1 = normalize(normalize(vec3(0.55, 0.76, 0.58)) + V);
      vec3 H2 = normalize(normalize(vec3(-0.72, 0.44, 0.54)) + V);
      float spec1 = pow(max(dot(N1, H1), 0.0), 180.0);
      float spec2 = pow(max(dot(N1, H2), 0.0), 90.0);

      vec3 glass = mix(refrCol, reflCol, clamp(fresnel * 0.88 + 0.05, 0.05, 0.94));
      glass += vec3(1.0, 1.0, 1.0) * spec1 * 0.85;
      glass += vec3(0.86, 0.92, 1.0) * spec2 * 0.35;

      // Whisper-crisp optical rim outline separating clear glass cleanly against #F3F5FA
      float edgeBand = pow(1.0 - NoV, 4.5);
      glass = mix(glass, vec3(0.42, 0.56, 0.88), edgeBand * 0.22);

      return clamp(glass, 0.0, 1.0);
    }

    vec3 renderRay(vec2 fragCoord) {
      vec2 uv = fragCoord / uResolution;
      vec2 p = (fragCoord - 0.5 * uResolution) / uResolution.y;

      vec2 centerShift = uIsMobile > 0.5 ? vec2(0.0, 0.08) : vec2(0.12, 0.01);
      p -= centerShift;

      float camZ = uIsMobile > 0.5 ? 5.15 : 4.28;
      vec3 ro = vec3(uMouse.x * 0.12, uMouse.y * 0.09 - uScroll * 0.36, camZ);
      vec3 rd = normalize(vec3(p, -1.65));

      vec3 bg = sampleBackdrop(uv);

      // Soft ambient floating floor shadow cast subtly on the gallery backdrop below the drop
      vec2 shadowP = (p - vec2(0.04, -0.58)) * vec2(1.15, 2.5);
      float dropShadow = exp(-dot(shadowP, shadowP) * 2.8) * 0.065;
      bg -= vec3(0.07, 0.09, 0.14) * dropShadow;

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
      vec3 col = renderRay(gl_FragCoord.xy);

      // Subtle photographic micro-grain preventing banding across bright studio tones
      float grain = hash21(gl_FragCoord.xy + fract(uTime * 17.3) * 97.0) - 0.5;
      col += grain * 0.009;

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `;
}

export function initHeroWebGL() {
  const canvas = document.getElementById("hero-webgl-canvas");
  const heroSection = document.getElementById("hero-section");
  if (!canvas || !heroSection) {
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
    uResolution: { value: new THREE.Vector2(1440, 900) },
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
    const rect = heroSection.getBoundingClientRect();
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
    visObserver.observe(heroSection);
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
