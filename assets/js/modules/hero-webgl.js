/**
 * Cinematic Dark Silk / Atmospheric Fluid GLSL Fragment Shader Hero Background.
 * Renders slow-moving, low-saturation charcoal obsidian silk folds with subtle
 * cool slate-blue & warm dark-amber light drift, fine organic 35mm film grain,
 * and damped mouse fluid perturbation + parallax at 60fps.
 * Zero 3D primitive meshes, zero neon lights, zero glossy plastic highlights.
 */

import * as THREE from "three";

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

function createFragmentShader(octaves = 4) {
  return /* glsl */ `
    precision highp float;

    varying vec2 vUv;

    uniform float uTime;
    uniform vec2 uResolution;
    uniform vec2 uMouse;
    uniform vec2 uMouseVel;
    uniform float uScroll;

    // Hash for smooth value noise & monochrome film grain
    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);

      float a = hash21(i);
      float b = hash21(i + vec2(1.0, 0.0));
      float c = hash21(i + vec2(0.0, 1.0));
      float d = hash21(i + vec2(1.0, 1.0));

      return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
    }

    float fbm(vec2 p) {
      float value = 0.0;
      float amp = 0.5;
      mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
      for (int i = 0; i < ${octaves}; i++) {
        value += amp * noise(p);
        p = rot * p * 2.02 + vec2(1.7, 9.2);
        amp *= 0.5;
      }
      return value;
    }

    void main() {
      vec2 uv = vUv;
      float aspect = uResolution.x / max(1.0, uResolution.y);

      // Aspect-corrected coordinates centered at origin
      vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
      vec2 m = (uMouse - 0.5) * vec2(aspect, 1.0);

      // Gentle camera parallax driven by damped pointer
      p -= m * 0.075;

      // Soft localized fluid perturbation around cursor
      vec2 toMouse = p - m;
      float distSq = dot(toMouse, toMouse);
      float mouseInfluence = exp(-distSq * 2.4);
      vec2 fluidPush = uMouseVel * mouseInfluence * 0.55 + toMouse * mouseInfluence * 0.14;
      vec2 flowP = p * 1.45 - fluidPush;

      float t = uTime * 0.095;

      // Two-stage IQ domain warping for organic slow dark-silk folds
      vec2 q = vec2(
        fbm(flowP + vec2(t * 0.72, -t * 0.44)),
        fbm(flowP + vec2(-t * 0.52 + 3.1, t * 0.62 + 1.4))
      );

      vec2 r = vec2(
        fbm(flowP + 2.35 * q + vec2(1.7 - t * 0.32, 4.2 + t * 0.28)),
        fbm(flowP + 2.15 * q + vec2(6.3 + t * 0.26, 2.8 - t * 0.35))
      );

      float f = fbm(flowP + 1.85 * r + vec2(0.0, uScroll * 0.45));

      // Silk ridge luminance (matte satin fold crests, zero harsh specular glare)
      float silkFold = pow(clamp(1.0 - abs(f * 2.0 - 1.0), 0.0, 1.0), 2.1);
      float silkVeil = smoothstep(0.22, 0.88, f);
      float waveCool = smoothstep(0.14, 0.84, q.x * 0.65 + r.y * 0.45);
      float waveWarm = smoothstep(0.20, 0.86, r.x * 0.72 - q.y * 0.22);

      // Restrained darkroom cinema color grading:
      // Deep charcoal obsidian base + moody slate-blue & smoked warm-amber silk glow
      vec3 obsidian = vec3(0.024, 0.026, 0.035);
      vec3 charcoalFold = vec3(0.068, 0.078, 0.105);
      vec3 coolMist = vec3(0.125, 0.215, 0.385);
      vec3 warmAmber = vec3(0.355, 0.185, 0.088);
      vec3 silkSheen = vec3(0.220, 0.255, 0.320);

      vec3 col = mix(obsidian, charcoalFold, silkVeil * 0.85);

      // Subtle directional chiaroscuro: cool nocturnal blue sweeping center-right/top,
      // warm smoked amber glowing gently through opposing lower/mid silk folds
      float coolMask = smoothstep(-0.70, 0.72, p.x * 0.52 + p.y * 0.42 + 0.18);
      float warmMask = smoothstep(-0.72, 0.68, -p.x * 0.42 - p.y * 0.38 + 0.20);

      col += coolMist * waveCool * (0.36 + 0.52 * coolMask) * (0.48 + 0.52 * silkFold);
      col += warmAmber * waveWarm * (0.28 + 0.48 * warmMask) * (0.42 + 0.58 * silkFold);

      // Matte satin ribbon highlights tracing the dark silk crests
      col += silkSheen * pow(silkFold, 1.85) * 0.22;

      // Soft localized atmospheric lift following pointer movement
      float cursorGlow = exp(-distSq * 2.6);
      col += mix(coolMist, warmAmber, 0.42) * cursorGlow * 0.28;

      // Calm & deepen smoothly while scrolling out of Hero
      col = mix(col, obsidian, clamp(uScroll * 0.55, 0.0, 0.6));

      // Soft cinema vignette keeping edges grounded and typography crisp
      float vignette = smoothstep(1.42, 0.18, length((uv - 0.5) * vec2(1.22, 1.04)));
      col *= mix(0.54, 1.0, vignette);

      // Fine organic 35mm monochrome film grain (eliminates 8-bit gradient banding)
      float grainSeed = fract(uTime * 19.37);
      float grain = hash21(gl_FragCoord.xy + grainSeed * 137.0) - 0.5;
      col += grain * 0.032;

      gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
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
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: isMobile ? "low-power" : "high-performance",
    });
  } catch {
    return { setScrollProgress: () => {} };
  }

  const maxDpr = isMobile ? 1.25 : 1.75;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const uniforms = {
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(1440, 900) },
    uMouse: { value: new THREE.Vector2(0.58, 0.46) },
    uMouseVel: { value: new THREE.Vector2(0.0, 0.0) },
    uScroll: { value: 0 },
  };

  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: createFragmentShader(isMobile ? 3 : 4),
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
    renderer.setSize(w, h, false);
    const dpr = renderer.getPixelRatio();
    uniforms.uResolution.value.set(w * dpr, h * dpr);
  }
  resize();
  window.addEventListener("resize", resize, { passive: true });

  // Damped pointer & velocity state for soft silk fluid perturbation
  const pointer = { x: 0.58, y: 0.46, tx: 0.58, ty: 0.46, vx: 0, vy: 0 };
  let isVisible = true;

  if (!isMobile && !prefersReduced) {
    window.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType !== "mouse") return;
        const rect = heroSection.getBoundingClientRect();
        if (rect.height <= 0) return;
        const nx = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
        const ny = Math.max(0, Math.min(1, 1 - (event.clientY - rect.top) / rect.height));
        pointer.tx = nx;
        pointer.ty = ny;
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

    const elapsed = clock.getElapsedTime();
    uniforms.uTime.value = elapsed;

    const dx = pointer.tx - pointer.x;
    const dy = pointer.ty - pointer.y;
    pointer.x += dx * 0.055;
    pointer.y += dy * 0.055;
    pointer.vx += (dx * 1.4 - pointer.vx) * 0.09;
    pointer.vy += (dy * 1.4 - pointer.vy) * 0.09;

    uniforms.uMouse.value.set(pointer.x, pointer.y);
    uniforms.uMouseVel.value.set(
      Math.max(-0.45, Math.min(0.45, pointer.vx)),
      Math.max(-0.45, Math.min(0.45, pointer.vy))
    );

    renderer.render(scene, camera);
  }

  // Render crisp initial frame immediately (supports reduced motion gracefully)
  uniforms.uTime.value = 1.6;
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
