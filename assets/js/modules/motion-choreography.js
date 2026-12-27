/**
 * Master Motion Choreography (Unified Lusion Single-Canvas Architecture):
 * - Opening Preloader Curtain (00 -> 100 + elastic Hero display entrance)
 * - Lenis inertial smooth scroll synchronized with GSAP ScrollTrigger
 * - Continuous Left-Side Lusion Scroll Guide Thread (dynamic curved SVG spine
 *   drawn 1:1 with scroll progress, glowing live tip, lit chapter nodes & branches)
 * - Left-to-right topic & card emergence guided directly out of the left line
 * - Scroll-velocity Kinetic Marquee, 3D floating KDP book & 3D tilt Gallery cards
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

const SVG_NS = "http://www.w3.org/2000/svg";

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
  return el;
}

export function initPreloader(onRevealHero) {
  const preloader = document.getElementById("preloader");
  const countEl = document.getElementById("preloader-count");
  const fillEl = document.getElementById("preloader-fill");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function revealHeroLines(immediate = false) {
    const words = document.querySelectorAll(".hero-reveal-item");
    const reel = document.querySelector(".hero__reel");
    if (immediate || prefersReduced) {
      gsap.set(words, { yPercent: 0, opacity: 1, rotate: 0 });
      if (reel) gsap.set(reel, { x: 0, opacity: 1, scale: 1 });
      if (typeof onRevealHero === "function") onRevealHero();
      return;
    }

    const tl = gsap.timeline({ onStart: onRevealHero });
    tl.fromTo(
      words,
      { yPercent: 112, opacity: 0, rotate: 2.2 },
      {
        yPercent: 0,
        opacity: 1,
        rotate: 0,
        duration: 0.78,
        stagger: 0.065,
        ease: "power4.out",
        clearProps: "transform",
      },
      0
    );

    if (reel) {
      tl.fromTo(
        reel,
        { x: -24, opacity: 0, scale: 0.96 },
        {
          x: 0,
          opacity: 1,
          scale: 1,
          duration: 0.82,
          ease: "power3.out",
          clearProps: "transform",
        },
        0.16
      );
    }
  }

  if (!preloader || prefersReduced) {
    if (preloader) preloader.classList.add("is-done");
    document.body.classList.remove("is-preloading");
    revealHeroLines(true);
    return;
  }

  document.body.classList.add("is-preloading");
  const progress = { value: 0 };

  const tl = gsap.timeline();
  tl.to(progress, {
    value: 100,
    duration: 0.56,
    ease: "power3.inOut",
    onUpdate: () => {
      const val = Math.round(progress.value);
      if (countEl) countEl.textContent = String(val).padStart(2, "0");
      if (fillEl) fillEl.style.transform = `scaleX(${(val / 100).toFixed(3)})`;
    },
  });

  tl.to(
    preloader,
    {
      clipPath: "inset(0 0 100% 0)",
      duration: 0.46,
      ease: "power4.inOut",
      onStart: () => {
        document.body.classList.remove("is-preloading");
        revealHeroLines(false);
      },
      onComplete: () => {
        preloader.classList.add("is-done");
      },
    },
    "+=0.02"
  );
}

/**
 * Dynamically builds & animates the continuous Lusion-style Left Scroll Guide Line.
 * Measures exact real Y coordinates of Hero & sections 01-04, draws a smooth flowing
 * S-curve SVG spline along the left corridor, scrubs its glowing active stroke 1:1 with
 * scroll, and lights up each chapter node & horizontal connector branch as you arrive.
 */
function initLusionScrollRail(prefersReduced) {
  const mainEl = document.getElementById("main-content");
  const railEl = document.getElementById("lusion-rail");
  if (!mainEl || !railEl) return;

  let railTrigger = null;
  let rebuildTimer = 0;

  function buildRail() {
    if (railTrigger) {
      railTrigger.kill();
      railTrigger = null;
    }

    const mainRect = mainEl.getBoundingClientRect();
    const totalH = Math.max(1000, Math.round(mainEl.scrollHeight));
    const isMobile = window.innerWidth <= 768;

    // Position the vertical guide spine cleanly in the left breathing corridor
    const firstContainer = mainEl.querySelector(".container");
    const containerLeft = firstContainer
      ? firstContainer.getBoundingClientRect().left - mainRect.left
      : 0;
    const containerPadLeft = firstContainer
      ? parseFloat(getComputedStyle(firstContainer).paddingLeft) || (isMobile ? 34 : 72)
      : isMobile
        ? 34
        : 72;
    const contentEdgeX = containerLeft + containerPadLeft;
    const railX = isMobile
      ? 14
      : Math.max(22, Math.min(contentEdgeX - 30, containerLeft + 28));
    const swing = isMobile ? 5 : 13;

    // Collect exact anchor points from Hero through 01, 02, 03, 04 to end of main
    const anchorSelectors = [
      { id: "hero", sel: "#hero-section .hero__pill", isNode: true },
      { id: "transform", sel: "#transform .section-header__kicker", isNode: true },
      { id: "products", sel: "#products .section-header__kicker", isNode: true },
      { id: "breakdowns", sel: "#breakdowns .section-header__kicker", isNode: true },
      { id: "commissions", sel: "#commissions .section-header__kicker", isNode: true },
    ];

    function getOffsetTopInMain(el) {
      let y = 0;
      let cur = el;
      while (cur && cur !== mainEl && cur instanceof HTMLElement) {
        y += cur.offsetTop;
        cur = cur.offsetParent;
      }
      return y;
    }

    const nodes = [];
    anchorSelectors.forEach((item) => {
      const el = document.querySelector(item.sel);
      if (!el) return;
      const y = Math.round(getOffsetTopInMain(el) + el.offsetHeight * 0.5);
      // Connect flush into section branch ticks (and cleanly up to Hero pill badge)
      const targetX =
        item.id === "hero"
          ? Math.max(railX + 10, Math.round(contentEdgeX - 6))
          : Math.max(railX + 12, Math.round(contentEdgeX + 2));
      nodes.push({ id: item.id, y, targetX });
    });

    if (nodes.length < 2) return;

    const startY = Math.max(20, nodes[0].y - 54);
    const endY = totalH - 36;

    // Construct graceful continuous flowing SVG cubic Bezier path through every chapter node
    let d = `M ${railX.toFixed(1)} ${startY.toFixed(1)}`;
    let prevY = startY;

    nodes.forEach((node, idx) => {
      const segH = Math.max(24, node.y - prevY);
      const dir = idx % 2 === 0 ? 1 : -1;
      const c1x = railX + dir * (idx === 0 ? swing * 0.45 : swing);
      const c2x = railX - dir * (idx === 0 ? swing * 0.35 : swing * 0.85);
      const c1y = prevY + segH * 0.34;
      const c2y = prevY + segH * 0.68;
      d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${railX.toFixed(1)} ${node.y.toFixed(1)}`;
      prevY = node.y;
    });

    const tailH = Math.max(40, endY - prevY);
    d += ` C ${(railX + swing * 0.8).toFixed(1)} ${(prevY + tailH * 0.35).toFixed(1)}, ${(railX - swing * 0.5).toFixed(1)} ${(prevY + tailH * 0.72).toFixed(1)}, ${railX.toFixed(1)} ${endY.toFixed(1)}`;

    const svgWidth = Math.max(120, Math.ceil(contentEdgeX + 24));
    railEl.style.width = `${svgWidth}px`;
    railEl.innerHTML = "";

    const svg = svgEl("svg", {
      class: "lusion-rail__svg",
      viewBox: `0 0 ${svgWidth} ${totalH}`,
      width: svgWidth,
      height: totalH,
      preserveAspectRatio: "none",
    });

    // Luminous vertical gradient for the active scroll-drawn guide thread
    const defs = svgEl("defs");
    const grad = svgEl("linearGradient", {
      id: "lusion-rail-grad",
      x1: "0",
      y1: "0",
      x2: "0",
      y2: "1",
    });
    grad.append(
      svgEl("stop", { offset: "0%", "stop-color": "#7DA0FF", "stop-opacity": "0.55" }),
      svgEl("stop", { offset: "55%", "stop-color": "#2554FF", "stop-opacity": "0.95" }),
      svgEl("stop", { offset: "100%", "stop-color": "#193CD6", "stop-opacity": "1" })
    );
    defs.appendChild(grad);
    svg.appendChild(defs);

    // Subtle full-length base guide thread
    const trackPath = svgEl("path", { class: "lusion-rail__track", d });
    // Live scroll-drawn glowing guide thread
    const activePath = svgEl("path", { class: "lusion-rail__active", d });
    svg.append(trackPath, activePath);

    // Chapter nodes & horizontal connector branches leading straight into each section
    const nodeRefs = nodes.map((node, idx) => {
      const branch = svgEl("line", {
        class: idx === 0 ? "lusion-rail__branch is-lit" : "lusion-rail__branch",
        x1: (railX + 5).toFixed(1),
        y1: node.y.toFixed(1),
        x2: Math.max(railX + 10, node.targetX).toFixed(1),
        y2: node.y.toFixed(1),
      });

      const g = svgEl("g", {
        class: idx === 0 ? "lusion-rail__node is-lit" : "lusion-rail__node",
      });
      const ring = svgEl("circle", {
        class: "lusion-rail__node-ring",
        cx: railX.toFixed(1),
        cy: node.y.toFixed(1),
        r: isMobile ? "4.5" : "6",
      });
      const dot = svgEl("circle", {
        class: "lusion-rail__node-dot",
        cx: railX.toFixed(1),
        cy: node.y.toFixed(1),
        r: isMobile ? "1.8" : "2.4",
      });
      g.append(ring, dot);
      svg.append(branch, g);

      return { y: node.y, g, branch };
    });

    // Live glowing tip orb riding the active stroke end
    const tipHalo = svgEl("circle", {
      class: "lusion-rail__tip-halo",
      cx: railX.toFixed(1),
      cy: nodes[0].y.toFixed(1),
      r: isMobile ? "7" : "10",
    });
    const tipCore = svgEl("circle", {
      class: "lusion-rail__tip",
      cx: railX.toFixed(1),
      cy: nodes[0].y.toFixed(1),
      r: isMobile ? "2.6" : "3.5",
    });
    svg.append(tipHalo, tipCore);
    railEl.appendChild(svg);

    const pathLen = activePath.getTotalLength();
    activePath.style.strokeDasharray = `${pathLen.toFixed(1)}`;

    function updateRailByScroll() {
      const scrollY = window.scrollY;
      const viewH = window.innerHeight;
      const docMax = Math.max(1, document.documentElement.scrollHeight - viewH);
      const scrollFrac = Math.max(0, Math.min(1, scrollY / docMax));

      // Keep the glowing guide tip gracefully near the upper-middle reading line
      const readingY = Math.min(endY, Math.max(nodes[0].y, scrollY + viewH * (0.28 + scrollFrac * 0.56)));
      const normalized = Math.max(0, Math.min(1, (readingY - startY) / Math.max(1, endY - startY)));

      const drawLen = pathLen * normalized;
      activePath.style.strokeDashoffset = `${(pathLen - drawLen).toFixed(1)}`;

      const pt = activePath.getPointAtLength(drawLen);
      tipHalo.setAttribute("cx", pt.x.toFixed(1));
      tipHalo.setAttribute("cy", pt.y.toFixed(1));
      tipCore.setAttribute("cx", pt.x.toFixed(1));
      tipCore.setAttribute("cy", pt.y.toFixed(1));

      nodeRefs.forEach((n, idx) => {
        const lit = idx === 0 || pt.y >= n.y - 18;
        n.g.classList.toggle("is-lit", lit);
        n.branch.classList.toggle("is-lit", lit);
      });
    }

    if (prefersReduced) {
      activePath.style.strokeDashoffset = "0";
      nodeRefs.forEach((n) => {
        n.g.classList.add("is-lit");
        n.branch.classList.add("is-lit");
      });
      return;
    }

    updateRailByScroll();

    railTrigger = ScrollTrigger.create({
      trigger: mainEl,
      start: "top top",
      end: "bottom bottom",
      onUpdate: updateRailByScroll,
    });
  }

  function scheduleRebuild() {
    if (rebuildTimer) window.clearTimeout(rebuildTimer);
    rebuildTimer = window.setTimeout(() => {
      rebuildTimer = 0;
      buildRail();
      ScrollTrigger.refresh();
    }, 120);
  }

  buildRail();

  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(() => scheduleRebuild());
    ro.observe(mainEl);
  }
  window.addEventListener("resize", scheduleRebuild, { passive: true });
  window.addEventListener("load", scheduleRebuild, { passive: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => scheduleRebuild());
  }
}

export function initLenisAndScrollMotion(webglApi) {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isDesktopPointer =
    window.matchMedia("(pointer: fine) and (hover: hover)").matches && window.innerWidth > 900;

  let lenis = null;

  if (!prefersReduced) {
    lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.2,
    });

    window.__studioLenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    // Smooth anchor link navigation via Lenis with tactile expo glide
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (event) => {
        const href = anchor.getAttribute("href");
        if (!href || href === "#") return;
        const target = document.querySelector(href);
        if (!target) return;
        event.preventDefault();
        lenis.scrollTo(target, {
          offset: href === "#top" ? 0 : -24,
          duration: 1.15,
          easing: (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
        });
      });
    });
  }

  // 1. Sync Liquid Glass Hero shader with scroll progress
  const heroSection = document.getElementById("hero-section");
  if (heroSection && webglApi && typeof webglApi.setScrollProgress === "function") {
    ScrollTrigger.create({
      trigger: heroSection,
      start: "top top",
      end: "bottom top",
      scrub: true,
      onUpdate: (self) => webglApi.setScrollProgress(self.progress),
    });
  }

  // 2. Continuous Lusion Left-Side Flowing Scroll Guide Rail
  initLusionScrollRail(prefersReduced);

  // 3. Seamless Dark-Studio Velocity-Accelerated Marquee Ribbon
  const marqueeTrack = document.getElementById("marquee-track");
  if (marqueeTrack && !prefersReduced) {
    const firstGroup = marqueeTrack.querySelector(".marquee-group");
    let offset = 0;
    let direction = -1;

    gsap.ticker.add((_, deltaTime) => {
      if (!firstGroup) return;
      const groupWidth = firstGroup.offsetWidth;
      if (groupWidth <= 0) return;

      const vel = lenis ? lenis.velocity : 0;
      if (Math.abs(vel) > 0.6) {
        direction = vel > 0 ? -1 : 1;
      }
      const speed = (62 + Math.min(320, Math.abs(vel) * 14)) * (deltaTime / 1000);
      offset += direction * speed;

      if (offset <= -groupWidth) offset += groupWidth;
      if (offset > 0) offset -= groupWidth;
      marqueeTrack.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
    });
  }

  // 4. Scroll-Velocity Micro-Skew on Portfolio Gallery (Desktop only)
  const skewStage = document.getElementById("gallery-skew-stage");
  if (skewStage && isDesktopPointer && !prefersReduced && lenis) {
    const setSkew = gsap.quickTo(skewStage, "skewY", { duration: 0.42, ease: "power3.out" });
    lenis.on("scroll", ({ velocity }) => {
      const clamped = Math.max(-2.6, Math.min(2.6, velocity * 0.075));
      setSkew(clamped);
    });
  }

  // 5. Left-to-Right Sliding Emergence Guided Directly Out From the Left Line
  if (!prefersReduced) {
    document.querySelectorAll(".section-header__branch").forEach((branch) => {
      gsap.fromTo(
        branch,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.65,
          ease: "power3.out",
          scrollTrigger: {
            trigger: branch,
            start: "top 88%",
            once: true,
          },
        }
      );
    });

    document.querySelectorAll("[data-gsap-reveal]").forEach((el) => {
      gsap.fromTo(
        el,
        { x: -38, y: 12, opacity: 0 },
        {
          x: 0,
          y: 0,
          opacity: 1,
          duration: 0.78,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        }
      );
    });
  }
}

/**
 * Bind interactive 3D pointer-tilt + glare to the KDP 3D Book Showcase.
 */
export function bind3DBook(bookEl) {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isDesktop =
    window.matchMedia("(pointer: fine) and (hover: hover)").matches && window.innerWidth > 900;
  if (!bookEl || !isDesktop || prefersReduced) return;

  const parent = bookEl.closest(".book-showcase") || bookEl;
  const glare = bookEl.querySelector(".book-3d__glare");

  parent.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const rect = bookEl.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    const rotY = -12 + nx * 28;
    const rotX = 6 - ny * 20;
    bookEl.style.transform = `rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) translateY(-4px)`;

    if (glare) {
      glare.style.setProperty("--gx", `${((nx + 0.5) * 100).toFixed(1)}%`);
      glare.style.setProperty("--gy", `${((ny + 0.5) * 100).toFixed(1)}%`);
    }
  });

  parent.addEventListener("pointerleave", () => {
    bookEl.style.transform = "rotateY(-14deg) rotateX(6deg)";
    if (glare) {
      glare.style.setProperty("--gx", "30%");
      glare.style.setProperty("--gy", "22%");
    }
  });
}

/**
 * Bind smooth 3D perspective tilt on Gallery artwork cards (Desktop only).
 */
export function bind3DTiltCards(containerEl) {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isDesktop =
    window.matchMedia("(pointer: fine) and (hover: hover)").matches && window.innerWidth > 900;
  if (!containerEl || !isDesktop || prefersReduced) return;

  containerEl.querySelectorAll(".breakdown-card").forEach((card) => {
    if (card.dataset.tiltBound) return;
    card.dataset.tiltBound = "true";

    card.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const rect = card.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(1000px) rotateX(${(-ny * 5.2).toFixed(2)}deg) rotateY(${(nx * 5.8).toFixed(2)}deg) translateY(-5px)`;
    });

    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });
}
