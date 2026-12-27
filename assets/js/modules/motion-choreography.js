/**
 * Master Motion Choreography (Authentic Lusion.co Architecture):
 * - Opening Preloader Curtain (00 -> 100 + elastic Hero reveal)
 * - Lenis inertial smooth scroll synchronized with GSAP ScrollTrigger
 * - Lusion's Bold Sweeping Continuous Electric-Blue Ribbon (34px thick, flowing
 *   organically behind oversized display headlines and curving seamlessly down
 *   through Transform, Products, Works & Commissions — scrubbed 1:1 with scroll!)
 * - Minimal Right-Edge Vertical Scroll Indicator Pill
 * - 3D Floating KDP Book + 3D Tilt Gallery Cards + Smooth Scroll Reveals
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
      if (reel) gsap.set(reel, { y: 0, opacity: 1, scale: 1 });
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
        { y: 28, opacity: 0, scale: 0.96 },
        {
          y: 0,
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
 * Lusion's Iconic Bold Sweeping Electric-Blue Scroll Ribbon (34px wide curved arc).
 * Sweeps gracefully out of the left edge behind each section's big display heading
 * and curves organically down into the next topic — scrubbed 1:1 with scroll!
 */
function initLusionSweepingRibbon(prefersReduced) {
  const mainEl = document.getElementById("main-content");
  const ribbonEl = document.getElementById("lusion-ribbon");
  if (!mainEl || !ribbonEl) return;

  let ribbonTrigger = null;
  let rebuildTimer = 0;

  function getOffsetTopInMain(el) {
    let y = 0;
    let cur = el;
    while (cur && cur !== mainEl && cur instanceof HTMLElement) {
      y += cur.offsetTop;
      cur = cur.offsetParent;
    }
    return y;
  }

  function buildRibbon() {
    if (ribbonTrigger) {
      ribbonTrigger.kill();
      ribbonTrigger = null;
    }

    const totalW = Math.max(320, Math.round(mainEl.clientWidth));
    const totalH = Math.max(1200, Math.round(mainEl.scrollHeight));
    const isMobile = totalW <= 768;

    const heroEl = document.getElementById("hero-section");
    const transformEl = document.getElementById("transform");
    const productsEl = document.getElementById("products");
    const worksEl = document.getElementById("breakdowns");
    const commEl = document.getElementById("commissions");
    if (!heroEl || !transformEl || !productsEl || !worksEl || !commEl) return;

    const yHeroEnd = getOffsetTopInMain(heroEl) + heroEl.offsetHeight;
    const yT = getOffsetTopInMain(transformEl);
    const yP = getOffsetTopInMain(productsEl);
    const yW = getOffsetTopInMain(worksEl);
    const yC = getOffsetTopInMain(commEl);

    // C1-continuous smooth sweeping arcs (M -> C -> S -> S -> S) — zero sharp elbows or kinks!
    const leftEdge = isMobile ? -24 : -56;
    const rightSwing1 = isMobile ? totalW * 0.48 : Math.min(totalW * 0.28, 390);
    const leftTrough = isMobile ? totalW * 0.06 : Math.max(24, totalW * 0.05);
    const rightSwing2 = isMobile ? totalW * 0.44 : Math.min(totalW * 0.25, 350);
    const rightSwing3 = isMobile ? totalW * 0.42 : Math.min(totalW * 0.26, 370);

    const d = [
      // Start off-left below Hero stage & sweep in one grand silky arc behind "Original photo, reimagined."
      `M ${leftEdge} ${(yHeroEnd + 18).toFixed(1)}`,
      `C ${(rightSwing1 * 0.72).toFixed(1)} ${(yT - 20).toFixed(1)}, ${rightSwing1.toFixed(1)} ${(yT + 140).toFixed(1)}, ${(rightSwing1 * 0.68).toFixed(1)} ${(yT + 340).toFixed(1)}`,
      // Smooth S-curve curving cleanly back left between Transform and Products
      `S ${leftTrough.toFixed(1)} ${(yP - 120).toFixed(1)}, ${(rightSwing2 * 0.72).toFixed(1)} ${(yP + 130).toFixed(1)}`,
      // Smooth S-curve sweeping behind Products & swinging gently down left into Works
      `S ${(leftTrough + 16).toFixed(1)} ${(yW - 140).toFixed(1)}, ${(rightSwing3 * 0.78).toFixed(1)} ${(yW + 160).toFixed(1)}`,
      // Smooth S-curve gliding through Works down behind Commissions
      `S ${leftTrough.toFixed(1)} ${(yC - 120).toFixed(1)}, ${(rightSwing2 * 0.65).toFixed(1)} ${(yC + 170).toFixed(1)}`,
      // Final graceful exit curving off bottom-left
      `S ${(rightSwing2 * 0.35).toFixed(1)} ${(totalH - 140).toFixed(1)}, ${leftEdge} ${(totalH - 36).toFixed(1)}`,
    ].join(" ");

    ribbonEl.innerHTML = "";
    const svg = svgEl("svg", {
      class: "lusion-ribbon__svg",
      viewBox: `0 0 ${totalW} ${totalH}`,
      width: totalW,
      height: totalH,
      preserveAspectRatio: "none",
    });

    const ghostPath = svgEl("path", { class: "lusion-ribbon__ghost", d });
    const strokePath = svgEl("path", { class: "lusion-ribbon__stroke", d });
    svg.append(ghostPath, strokePath);
    ribbonEl.appendChild(svg);

    const pathLen = strokePath.getTotalLength();
    strokePath.style.strokeDasharray = `${pathLen.toFixed(1)}`;

    if (prefersReduced) {
      strokePath.style.strokeDashoffset = "0";
      return;
    }

    function updateRibbon() {
      const scrollY = window.scrollY;
      const viewH = window.innerHeight;
      const startScroll = Math.max(0, yHeroEnd - viewH * 0.72);
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - viewH);
      const frac = Math.max(0, Math.min(1, (scrollY - startScroll) / Math.max(1, maxScroll - startScroll)));
      // Keep a lively lead ahead of the viewport center so the blue arc sweeps right into view!
      const lead = Math.min(1, frac * 1.06 + (scrollY > 120 ? 0.04 : 0));
      strokePath.style.strokeDashoffset = `${(pathLen * (1 - lead)).toFixed(1)}`;
    }

    updateRibbon();
    ribbonTrigger = ScrollTrigger.create({
      trigger: mainEl,
      start: "top top",
      end: "bottom bottom",
      onUpdate: updateRibbon,
    });
  }

  function scheduleRebuild() {
    if (rebuildTimer) window.clearTimeout(rebuildTimer);
    rebuildTimer = window.setTimeout(() => {
      rebuildTimer = 0;
      buildRibbon();
      ScrollTrigger.refresh();
    }, 120);
  }

  buildRibbon();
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

function initRightScrollbar() {
  const thumb = document.getElementById("lusion-scrollbar-thumb");
  const track = document.getElementById("lusion-scrollbar");
  if (!thumb || !track) return;

  function sync() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const frac = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    const maxTravel = Math.max(0, track.clientHeight - thumb.clientHeight);
    thumb.style.transform = `translate3d(0, ${(frac * maxTravel).toFixed(1)}px, 0)`;
  }

  sync();
  window.addEventListener("scroll", sync, { passive: true });
  window.addEventListener("resize", sync, { passive: true });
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

  // 2. Lusion Bold Sweeping Continuous Electric-Blue Ribbon
  initLusionSweepingRibbon(prefersReduced);

  // 3. Minimal Right-Edge Vertical Scrollbar Pill
  initRightScrollbar();

  // 4. Scroll-Velocity Micro-Skew on Portfolio Gallery (Desktop only)
  const skewStage = document.getElementById("gallery-skew-stage");
  if (skewStage && isDesktopPointer && !prefersReduced && lenis) {
    const setSkew = gsap.quickTo(skewStage, "skewY", { duration: 0.42, ease: "power3.out" });
    lenis.on("scroll", ({ velocity }) => {
      const clamped = Math.max(-2.4, Math.min(2.4, velocity * 0.07));
      setSkew(clamped);
    });
  }

  // 5. Smooth Lusion-style Choreographed Reveals
  if (!prefersReduced) {
    document.querySelectorAll("[data-gsap-reveal]").forEach((el) => {
      gsap.fromTo(
        el,
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.82,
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
      card.style.transform = `perspective(1000px) rotateX(${(-ny * 5.0).toFixed(2)}deg) rotateY(${(nx * 5.4).toFixed(2)}deg) translateY(-5px)`;
    });

    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });
}
