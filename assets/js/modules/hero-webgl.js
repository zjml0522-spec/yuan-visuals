/**
 * Lusion-grade Real-Time Three.js WebGL 3D Hero Stage.
 * Renders an iridescent liquid-chrome & refractive glass abstract sculpture
 * lit by a procedural multi-softbox studio environment map, with 60fps mouse
 * parallax, gravitational drift, dynamic light tracking, and mobile GPU throttling.
 */

import * as THREE from "three";

function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x05060b);

  // Studio softbox light panels in pure white, electric cobalt, cyan, and hyper flame
  const panels = [
    { pos: [0, 7, 2], rot: [Math.PI / 2, 0, 0], size: [14, 8], color: 0xffffff, intensity: 4.0 },
    { pos: [-7, 2, 4], rot: [0, Math.PI / 2.6, 0], size: [10, 8], color: 0x2554ff, intensity: 6.5 },
    { pos: [7, -1, 3], rot: [0, -Math.PI / 2.6, 0], size: [10, 7], color: 0xff3b1f, intensity: 5.5 },
    { pos: [2, 3, -7], rot: [0, 0, 0], size: [12, 8], color: 0x5cc8ff, intensity: 4.5 },
    { pos: [0, -7, 2], rot: [-Math.PI / 2, 0, 0], size: [12, 8], color: 0x1a2a5c, intensity: 2.5 },
  ];

  panels.forEach(({ pos, rot, size, color, intensity }) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size[0], size[1]), mat);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    envScene.add(mesh);
  });

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return envRT;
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
      antialias: !isMobile,
      alpha: true,
      powerPreference: isMobile ? "low-power" : "high-performance",
    });
  } catch {
    return { setScrollProgress: () => {} };
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  const scene = new THREE.Scene();
  const envRT = createStudioEnvironment(renderer);
  scene.environment = envRT.texture;

  const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 100);
  camera.position.set(0, 0, isMobile ? 9.0 : 6.4);

  // Lights that follow cursor and highlight chrome edges
  const ambient = new THREE.AmbientLight(0x8fa8ff, 0.45);
  scene.add(ambient);

  const cobaltLight = new THREE.PointLight(0x3a6bff, 28, 22);
  cobaltLight.position.set(-4.2, 2.8, 3.6);
  scene.add(cobaltLight);

  const flameLight = new THREE.PointLight(0xff4224, 24, 20);
  flameLight.position.set(4.5, -2.4, 3.2);
  scene.add(flameLight);

  const pointerLight = new THREE.PointLight(0xdbe8ff, 18, 16);
  pointerLight.position.set(0, 0, 4.2);
  scene.add(pointerLight);

  // Master floating sculpture group
  const rootGroup = new THREE.Group();
  rootGroup.position.set(isMobile ? 0 : 1.05, isMobile ? 0.35 : 0.18, 0);
  scene.add(rootGroup);

  // 1. Primary Iridescent Liquid-Chrome Twisted Sculpture
  const knotGeo = new THREE.TorusKnotGeometry(
    1.35,
    0.42,
    isMobile ? 110 : 200,
    isMobile ? 24 : 40,
    2,
    3
  );
  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0x101424,
    metalness: 0.96,
    roughness: 0.06,
    iridescence: 1.0,
    iridescenceIOR: 1.48,
    iridescenceThicknessRange: [180, 640],
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    envMapIntensity: 1.9,
  });
  const sculpture = new THREE.Mesh(knotGeo, chromeMat);
  rootGroup.add(sculpture);

  // 2. Refractive Glass Orbital Halo Ring
  const haloGeo = new THREE.TorusGeometry(2.22, 0.055, isMobile ? 16 : 28, isMobile ? 72 : 128);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbe8ff,
    metalness: 0.12,
    roughness: 0.04,
    transmission: 0.88,
    thickness: 0.8,
    ior: 1.52,
    iridescence: 0.85,
    iridescenceIOR: 1.32,
    clearcoat: 1.0,
    envMapIntensity: 2.0,
  });
  const haloRing = new THREE.Mesh(haloGeo, glassMat);
  haloRing.rotation.x = Math.PI * 0.34;
  haloRing.rotation.y = Math.PI * 0.16;
  rootGroup.add(haloRing);

  // 3. Floating Liquid-Chrome & Electric Glass Satellites
  const satCount = isMobile ? 3 : 6;
  const satellites = [];
  const satGeo = new THREE.IcosahedronGeometry(0.24, isMobile ? 2 : 3);
  const flameOrbMat = new THREE.MeshPhysicalMaterial({
    color: 0xff3b1f,
    metalness: 0.72,
    roughness: 0.12,
    iridescence: 0.9,
    clearcoat: 1.0,
    envMapIntensity: 1.8,
  });
  const cobaltOrbMat = new THREE.MeshPhysicalMaterial({
    color: 0x2554ff,
    metalness: 0.78,
    roughness: 0.1,
    iridescence: 1.0,
    clearcoat: 1.0,
    envMapIntensity: 1.8,
  });

  for (let i = 0; i < satCount; i++) {
    const mat = i % 3 === 0 ? flameOrbMat : i % 3 === 1 ? cobaltOrbMat : chromeMat;
    const mesh = new THREE.Mesh(satGeo, mat);
    const scale = 0.55 + (i % 3) * 0.35;
    mesh.scale.setScalar(scale);
    rootGroup.add(mesh);
    satellites.push({
      mesh,
      radius: 2.35 + (i % 3) * 0.48,
      speed: 0.35 + i * 0.08,
      phase: (i / satCount) * Math.PI * 2,
      yAmp: 0.55 + (i % 2) * 0.45,
    });
  }

  // 4. Subtle Atmospheric Depth Dust Motes
  const dustCount = isMobile ? 55 : 140;
  const dustPositions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPositions[i * 3] = (Math.random() - 0.5) * 14;
    dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 9;
    dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 7 - 1.5;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xb8ccff,
    size: isMobile ? 0.04 : 0.032,
    transparent: true,
    opacity: 0.52,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  // Resize management
  function resize() {
    const rect = heroSection.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize, { passive: true });

  // Mouse parallax + gravitational pull state
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let scrollProgress = 0;
  let isVisible = true;

  if (!isMobile && !prefersReduced) {
    window.addEventListener(
      "pointermove",
      (event) => {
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
  const baseX = isMobile ? 0 : 1.05;
  const baseY = isMobile ? 0.35 : 0.18;

  function renderFrame() {
    requestAnimationFrame(renderFrame);
    if (!isVisible || document.hidden) return;

    const t = prefersReduced ? 0.6 : clock.getElapsedTime();

    // Smooth pointer inertia
    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;

    // Gravitational offset & parallax tilt
    rootGroup.position.x = baseX + pointer.x * 0.55;
    rootGroup.position.y = baseY + pointer.y * 0.36 + Math.sin(t * 0.9) * 0.12 - scrollProgress * 1.1;
    rootGroup.position.z = -scrollProgress * 2.2;

    sculpture.rotation.x = t * 0.24 + pointer.y * 0.55 + scrollProgress * 1.4;
    sculpture.rotation.y = t * 0.32 + pointer.x * 0.65 + scrollProgress * 1.8;
    sculpture.rotation.z = Math.sin(t * 0.45) * 0.18;

    // Gentle organic scale breathing
    const breath = 1 + Math.sin(t * 1.35) * 0.025;
    sculpture.scale.setScalar(breath);

    haloRing.rotation.z = -t * 0.28 + pointer.x * 0.3;
    haloRing.rotation.x = Math.PI * 0.34 + pointer.y * 0.24;

    satellites.forEach((sat) => {
      const a = t * sat.speed + sat.phase;
      sat.mesh.position.set(
        Math.cos(a) * sat.radius,
        Math.sin(a * 1.25) * sat.yAmp,
        Math.sin(a) * sat.radius * 0.65
      );
      sat.mesh.rotation.x = a;
      sat.mesh.rotation.y = a * 0.8;
    });

    pointerLight.position.x = pointer.x * 4.5 + 1.0;
    pointerLight.position.y = pointer.y * 3.5;

    dust.rotation.y = t * 0.03 + pointer.x * 0.08;
    dust.rotation.x = pointer.y * 0.06;

    renderer.render(scene, camera);
  }

  // Render immediate crisp first frame even if reduced motion is active
  renderer.render(scene, camera);
  if (!prefersReduced) {
    requestAnimationFrame(renderFrame);
  }

  return {
    setScrollProgress(p) {
      scrollProgress = Math.max(0, Math.min(1, p));
      if (prefersReduced) {
        rootGroup.position.y = baseY - scrollProgress * 0.8;
        renderer.render(scene, camera);
      }
    },
  };
}
