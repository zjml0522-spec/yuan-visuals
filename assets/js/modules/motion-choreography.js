/**
 * Master Motion Choreography:
 * - Opening Preloader Curtain (00 -> 100 in ~1s + elastic Hero display entrance)
 * - Lenis inertial smooth scroll synchronized with GSAP ScrollTrigger
 * - Scroll-velocity accelerated Kinetic Marquee
 * - Dynamic light/dark navbar mode switching across high-contrast blocks
 * - Scroll-velocity Gallery micro-skew + 3D mouse-tilt perspective cards
 * - 3D floating KDP book pointer tilt & live glare tracking
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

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
        { y: 34, opacity: 0, scale: 0.94 },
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

  // 1. Sync Three.js Hero sculpture with scroll progress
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

  // 2. Dynamic Light/Dark Sticky Header Contrast Switching across Editorial Light Blocks
  const headerEl = document.getElementById("site-header");
  if (headerEl) {
    document.querySelectorAll(".section--light, .section--light-alt").forEach((lightSection) => {
      ScrollTrigger.create({
        trigger: lightSection,
        start: "top 38px",
        end: "bottom 38px",
        onEnter: () => headerEl.classList.add("is-light-mode"),
        onEnterBack: () => headerEl.classList.add("is-light-mode"),
        onLeave: () => headerEl.classList.remove("is-light-mode"),
        onLeaveBack: () => headerEl.classList.remove("is-light-mode"),
      });
    });
  }

  // 3. Kinetic Velocity-Accelerated Marquee Ribbon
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
      const speed = (68 + Math.min(340, Math.abs(vel) * 14)) * (deltaTime / 1000);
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
      const clamped = Math.max(-2.8, Math.min(2.8, velocity * 0.08));
      setSkew(clamped);
    });
  }

  // 5. Lusion / Mat Voyce Scrubbed Sliding-Deck Topic Transitions
  // Incoming section glides smoothly up & opens while outgoing topic softly recedes with depth
  if (!prefersReduced) {
    const deckSections = Array.from(document.querySelectorAll(".section--deck"));
    deckSections.forEach((deck) => {
      const inner = deck.querySelector(":scope > .container");
      if (inner) {
        gsap.fromTo(
          inner,
          { y: 52 },
          {
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: deck,
              start: "top bottom",
              end: "top 26%",
              scrub: 0.6,
            },
          }
        );
      }

      // Gently flatten top deck corner radius as section settles into full view
      if (window.innerWidth > 768) {
        gsap.fromTo(
          deck,
          { borderTopLeftRadius: 52, borderTopRightRadius: 52 },
          {
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            ease: "none",
            scrollTrigger: {
              trigger: deck,
              start: "top bottom",
              end: "top 18%",
              scrub: 0.5,
            },
          }
        );
      }
    });

    // Subtle outgoing parallax recede as each subsequent topic deck slides over the previous one
    const topicPairs = [
      ["#hero-section .hero-inner", "#transform"],
      ["#transform > .container", "#products"],
      ["#products > .container", "#breakdowns"],
      ["#breakdowns > .container", "#commissions"],
    ];

    topicPairs.forEach(([prevSel, nextSel]) => {
      const prevEl = document.querySelector(prevSel);
      const nextEl = document.querySelector(nextSel);
      if (!prevEl || !nextEl) return;

      gsap.fromTo(
        prevEl,
        { scale: 1, opacity: 1, y: 0 },
        {
          scale: 0.965,
          opacity: 0.58,
          y: 36,
          ease: "none",
          scrollTrigger: {
            trigger: nextEl,
            start: "top bottom",
            end: "top 14%",
            scrub: 0.65,
          },
        }
      );
    });

    // 6. Choreographed Element Entrances via ScrollTrigger
    document.querySelectorAll("[data-gsap-reveal]").forEach((el) => {
      gsap.fromTo(
        el,
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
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
