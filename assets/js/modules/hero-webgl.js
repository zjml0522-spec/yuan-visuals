/**
 * High-Precision Raymarched Optical Liquid Glass Hero Stage (Analytic SDF GLSL).
 *
 * Zero polygon meshes -> zero faceted edges or jagged stair-stepping ("gear edges").
 * Features:
 * - Mathematically C2-smooth analytic SDF liquid-glass ribbon & orbiting droplets
 * - True linear obsidian darkroom backdrop with razor-crisp HDR architectural softboxes
 * - Physically inspired 3-channel Cauchy chromatic dispersion (R/G/B distinct IORs)
 * - Total-internal-reflection (TIR) crystal bounce fallback (zero harsh dark seams)
 * - Sub-pixel cone-traced silhouette anti-aliasing for mirror-smooth glass edges
 */

import * as THREE from "three";

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

function createLiquidGlassFragmentShader(maxSteps = 48) {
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

    float smin(float a, float b, float k) {
      float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
      return mix(b, a, h) - k * h * (1.0 - h);
    }

    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    // -------------------------------------------------------------------------
    // Sculptural Optical Liquid Glass SDF (Graceful Flowing Loop + Liquid Drops)
    // Preserves open negative space so dark obsidian shines through clear glass
    // -------------------------------------------------------------------------
    float mapLiquidGlass(vec3 p) {
      float t = uTime * 0.48;

      vec3 q = p;
      vec2 m = uMouse * (1.0 - uIsMobile * 0.65);
      q.xz *= rot2(t * 0.24 + m.x * 0.52 + uScroll * 0.85);
      q.yz *= rot2(0.28 + sin(t * 0.32) * 0.14 - m.y * 0.38 + uScroll * 0.45);

      // Gentle liquid surface tension undulation
      float wave =
        sin(q.x * 2.8 + t * 1.1) *
        cos(q.y * 2.5 - t * 0.85) *
        sin(q.z * 2.6 + t * 0.9) * 0.042;

      // Primary sculpted fluid glass ring (organic varying tube thickness, hollow center!)
      vec3 tp = q;
      tp.xy *= rot2(0.46 + sin(t * 0.38) * 0.12);
      float ang = atan(tp.z, tp.x);
      float tubeR = 0.25 + 0.055 * sin(ang * 2.0 + t * 1.15) + 0.025 * cos(ang * 3.0 - t * 0.85);
      vec2 tq = vec2(length(tp.xz) - 0.98, tp.y + 0.14 * sin(ang * 2.0 - t * 0.9));
      float glassLoop = length(tq) - tubeR;

      // Secondary intersecting liquid arc creating high-craft optical depth
      vec3 ap = q;
      ap.yz *= rot2(1.18 + cos(t * 0.28) * 0.16);
      ap.xy *= rot2(-0.35);
      float ang2 = atan(ap.z, ap.x);
      vec2 aq = vec2(length(ap.xz) - 0.82, ap.y + 0.10 * cos(ang2 * 2.0 + t * 1.05));
      float glassArc = length(aq) - (0.175 + 0.03 * sin(ang2 * 3.0 + t));

      // Two viscous orbiting mercury-crystal droplets gently pulling toward cursor
      vec3 drop1Pos = vec3(
        sin(t * 0.82 + 0.6) * 1.18 + m.x * 0.28,
        cos(t * 0.72 + 0.2) * 0.76 + m.y * 0.24,
        sin(t * 0.64 + 1.8) * 0.56
      );
      float drop1 = length(q - drop1Pos) - 0.30;

      vec3 drop2Pos = vec3(
        cos(t * 0.68 + 3.4) * 1.08 - m.x * 0.18,
        sin(t * 0.84 + 2.5) * 0.68 - m.y * 0.16,
        cos(t * 0.74 + 1.2) * 0.62
      );
      float drop2 = length(q - drop2Pos) - 0.23;

      // Tight, refined liquid cohesion so forms stay sculptural & transparent
      float d = smin(glassLoop, glassArc, 0.28);
      d = smin(d, drop1, 0.30);
      d = smin(d, drop2, 0.26);

      return d + wave;
    }

    vec3 calcNormal(vec3 p) {
      const float h = 0.00075;
      const vec2 k = vec2(1.0, -1.0);
      return normalize(
        k.xyy * mapLiquidGlass(p + k.xyy * h) +
        k.yyx * mapLiquidGlass(p + k.yyx * h) +
        k.yxy * mapLiquidGlass(p + k.yxy * h) +
        k.xxx * mapLiquidGlass(p + k.xxx * h)
      );
    }

    // -------------------------------------------------------------------------
    // Linear-Space Pitch-Black Darkroom Studio + Razor-Crisp HDR Softbox Strips
    // (High contrast dark-vs-light studio reflections = authentic optical crystal!)
    // -------------------------------------------------------------------------
    vec3 sampleStudioEnv(vec3 rd) {
      vec3 dir = normalize(rd);

      // True linear deep obsidian darkroom floor/ceiling
      vec3 env = mix(
        vec3(0.0018, 0.0022, 0.0040),
        vec3(0.0065, 0.0095, 0.0190),
        smoothstep(-0.5, 0.9, dir.y)
      );

      // 1. Primary crisp overhead architectural softbox rectangle
      float topRect =
        smoothstep(0.68, 0.86, dir.y) *
        smoothstep(0.54, 0.26, abs(dir.x - 0.08)) *
        smoothstep(0.60, 0.22, abs(dir.z + 0.12));
      env += vec3(4.6, 4.8, 5.2) * topRect;

      // 2. Crisp angled silver-white key strip on upper-right
      float stripAngle = dot(dir, normalize(vec3(0.68, 0.56, 0.47)));
      float keyStrip = smoothstep(0.92, 0.992, stripAngle);
      float keyHalo = pow(max(stripAngle, 0.0), 14.0);
      env += vec3(5.2, 5.5, 6.2) * keyStrip;
      env += vec3(0.32, 0.52, 0.95) * keyHalo * 0.72;

      // 3. Long thin architectural light bar wrapping rear-left (creates dramatic internal refractions!)
      float bar1 = exp(-pow((dir.y - 0.16 + dir.x * 0.34) * 18.0, 2.0)) * smoothstep(-0.4, 0.5, -dir.z + 0.35);
      env += vec3(1.55, 1.85, 2.55) * bar1;

      // 4. Secondary delicate lower-right horizon filament (warm-ivory optical contrast)
      float bar2 = exp(-pow((dir.y + 0.28 - dir.x * 0.24) * 20.0, 2.0));
      env += vec3(1.15, 0.84, 0.62) * bar2 * 0.85;

      // 5. Cool moonlight sapphire rim light on far left
      float leftRim = smoothstep(0.76, 0.985, dot(dir, normalize(vec3(-0.84, 0.28, 0.46))));
      env += vec3(0.65, 1.15, 2.45) * leftRim * 1.35;

      return env;
    }

    // True Linear-Space Obsidian Studio Backdrop (gamma-encodes to crisp #06070B!)
    vec3 sampleBackdrop(vec2 uv, vec3 rd) {
      vec3 base = vec3(0.0020, 0.0022, 0.0034);
      // Ultra-subtle restrained cool-blue & dark-amber depth haze behind the glass
      float dCool = length((uv - vec2(0.58, 0.46)) * vec2(1.35, 1.15));
      float dWarm = length((uv - vec2(0.24, 0.72)) * vec2(1.45, 1.25));
      base += vec3(0.0065, 0.0115, 0.0255) * exp(-dCool * dCool * 2.6);
      base += vec3(0.0095, 0.0046, 0.0022) * exp(-dWarm * dWarm * 3.2);
      base += vec3(0.0012, 0.0018, 0.0035) * smoothstep(-0.4, 0.85, rd.y);
      return base;
    }

    // Continuous smooth refraction-to-TIR transition (zero abrupt critical-angle seams!)
    vec3 safeRefract(vec3 I, vec3 N, float eta) {
      float cosi = clamp(dot(-I, N), -1.0, 1.0);
      float k = 1.0 - eta * eta * (1.0 - cosi * cosi);
      vec3 refl = reflect(I, N);
      if (k <= 0.0) return refl;
      vec3 refr = normalize(eta * I + (eta * cosi - sqrt(k)) * N);
      return normalize(mix(refl, refr, smoothstep(0.0, 0.16, k)));
    }

    // Optical Liquid Crystal Glass Shading (High Transparency + Prismatic RGB Dispersion)
    vec3 shadeLiquidGlass(vec3 pos, vec3 rd, vec3 N, vec2 uv) {
      vec3 V = -rd;
      float NoV = clamp(dot(N, V), 0.0, 1.0);

      // True dielectric glass Fresnel (crystal-clear center, mirror-sharp bright rim)
      float fresnel = 0.045 + 0.955 * pow(1.0 - NoV, 4.6);

      // Front-surface razor-crisp reflection
      vec3 R = reflect(rd, N);
      vec3 reflCol = sampleStudioEnv(R);

      // 3-channel Cauchy Chromatic Dispersion (R/G/B distinct IOR = authentic prism crystal!)
      vec3 refrR = safeRefract(rd, N, 1.0 / 1.44);
      vec3 refrG = safeRefract(rd, N, 1.0 / 1.50);
      vec3 refrB = safeRefract(rd, N, 1.0 / 1.57);

      // Optical path thickness estimate + smooth exit-surface refraction (with TIR fallback!)
      float thickness = clamp(-mapLiquidGlass(pos + refrG * 0.42) * 1.45 + 0.24, 0.08, 1.45);
      vec3 backPos = pos + refrG * (0.34 + thickness * 0.36);
      vec3 backN = normalize(-calcNormal(backPos));

      vec3 exitR = mix(refrR, safeRefract(refrR, backN, 1.44), 0.45);
      vec3 exitG = mix(refrG, safeRefract(refrG, backN, 1.50), 0.45);
      vec3 exitB = mix(refrB, safeRefract(refrB, backN, 1.57), 0.45);

      // Sample refracted HDR studio strips per RGB channel for pure optical dispersion!
      vec3 envRefr = vec3(
        sampleStudioEnv(exitR).r,
        sampleStudioEnv(exitG).g,
        sampleStudioEnv(exitB).b
      );

      // Clear dark backdrop refracted cleanly through the crystal core
      vec3 bgRefr = sampleBackdrop(uv + N.xy * 0.075, exitG);
      vec3 refrCol = bgRefr + envRefr * 0.82;

      // Subtle pure-quartz Beer-Lambert absorption (keeps glass crisp & luminous)
      vec3 absorption = exp(-vec3(0.16, 0.09, 0.04) * thickness);
      refrCol *= absorption;

      // Razor-sharp studio pin specular highlights
      vec3 H1 = normalize(normalize(vec3(0.56, 0.74, 0.62)) + V);
      vec3 H2 = normalize(normalize(vec3(-0.74, 0.38, 0.56)) + V);
      float spec1 = pow(max(dot(N, H1), 0.0), 260.0);
      float spec2 = pow(max(dot(N, H2), 0.0), 140.0);

      vec3 glass = mix(refrCol, reflCol, clamp(fresnel * 0.94, 0.04, 0.96));
      glass += vec3(2.4, 2.5, 2.7) * spec1;
      glass += vec3(0.75, 1.05, 1.65) * spec2 * 0.85;

      // Whisper-fine crystalline silver-ice grazing rim outlining every curve
      float rim = pow(1.0 - NoV, 5.5);
      glass += vec3(0.42, 0.58, 0.88) * rim * 0.65;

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

      // Desktop: balanced center-right sculpture framing between Hero copy & Studio Plate
      vec2 centerShift = uIsMobile > 0.5 ? vec2(0.0, 0.06) : vec2(0.10, 0.02);
      p -= centerShift;

      float camZ = uIsMobile > 0.5 ? 5.25 : 4.35;
      vec3 ro = vec3(uMouse.x * 0.15, uMouse.y * 0.11 - uScroll * 0.42, camZ);
      vec3 rd = normalize(vec3(p, -1.65));

      vec3 bg = sampleBackdrop(uv, rd);

      // Fast analytic bounding-sphere skip (r = 2.05)
      float bProj = dot(-ro, rd);
      float hSq = dot(ro, ro) - bProj * bProj;
      if (hSq > 2.05 * 2.05) {
        return bg;
      }

      float tMin = max(0.2, bProj - sqrt(max(0.0, 2.05 * 2.05 - hSq)));
      float tMax = bProj + sqrt(max(0.0, 2.05 * 2.05 - hSq));

      // Cone-traced analytic sub-pixel edge AA (eliminates all jagged gear edges!)
      float pixelAngle = 1.85 / uResolution.y;
      float t = tMin;
      float minEdgeRatio = 10.0;
      float bestEdgeT = tMin;
      bool hit = false;

      for (int i = 0; i < ${maxSteps}; i++) {
        vec3 pos = ro + rd * t;
        float d = mapLiquidGlass(pos);

        float coneRadius = max(0.0014, t * pixelAngle);
        float ratio = d / coneRadius;
        if (ratio < minEdgeRatio) {
          minEdgeRatio = ratio;
          bestEdgeT = t;
        }

        if (d < 0.0010) {
          hit = true;
          break;
        }
        t += max(d * 0.90, 0.0045);
        if (t > tMax) break;
      }

      vec3 col = bg;

      if (hit) {
        vec3 pos = ro + rd * t;
        vec3 N = calcNormal(pos);
        col = shadeLiquidGlass(pos, rd, N, uv);
        float edgeSoft = smoothstep(0.0, 0.12, abs(dot(N, -rd)));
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

      // Filmic tone-mapping + accurate sRGB conversion (keeps obsidian true deep black!)
      col = acesToneMap(col);
      col = pow(col, vec3(1.0 / 2.2));

      // Gentle darkroom edge vignette
      float vig = smoothstep(1.48, 0.22, length((uv - 0.5) * vec2(1.20, 1.04)));
      col *= mix(0.68, 1.0, vig);

      // Subtle 35mm monochrome cinema grain
      float grain = hash21(gl_FragCoord.xy + fract(uTime * 17.3) * 97.0) - 0.5;
      col += grain * 0.014;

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
    uTime: { value: 1.8 },
    uResolution: { value: new THREE.Vector2(1440, 900) },
    uMouse: { value: new THREE.Vector2(0.0, 0.0) },
    uScroll: { value: 0.0 },
    uIsMobile: { value: isMobile ? 1.0 : 0.0 },
  };

  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: createLiquidGlassFragmentShader(isMobile ? 38 : 48),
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

    uniforms.uTime.value = 1.8 + clock.getElapsedTime();
    pointer.x += (pointer.tx - pointer.x) * 0.055;
    pointer.y += (pointer.ty - pointer.y) * 0.055;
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
