/**
 * Yuan Visuals — Application Entry Point (Lusion × Mat Voyce Edition).
 * Orchestrates Preloader Curtain, Three.js WebGL Hero, Lenis + GSAP ScrollTrigger,
 * Custom Magnetic Cursor, Compare Slider, 3D KDP Book, and Gallery Lightbox.
 */

import siteConfig from "../../site-config.js?v=20261227light";
import { initNav } from "./modules/nav.js?v=20261227light";
import { initCompareSlider } from "./modules/compare-slider.js?v=20261227light";
import { initProducts } from "./modules/products.js?v=20261227light";
import { initGallery } from "./modules/gallery.js?v=20261227light";
import { copyWithFeedback } from "./modules/clipboard.js?v=20261227light";
import { createSlidingIndicator } from "./modules/sliding-indicator.js?v=20261227light";
import { initHeroWebGL } from "./modules/hero-webgl.js?v=20261227light";
import { initMagneticCursor } from "./modules/cursor.js?v=20261227light";
import { initPreloader, initLenisAndScrollMotion } from "./modules/motion-choreography.js?v=20261227light";

const SOCIAL_LABELS = {
  x: "Follow @Yuan_Visuals on X",
  instagram: "Instagram",
  youtube: "YouTube",
  behance: "Behance",
  gumroad: "Gumroad",
};

const EXTERNAL_SVG = `
  <svg class="btn__icon-ext" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
    <path d="M6 14L14 6M8 6h6v6" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
`;

function buildMailto(email, subject, body) {
  const params = new URLSearchParams();
  if (subject) params.set("subject", subject);
  if (body) params.set("body", body);
  const query = params.toString().replaceAll("+", "%20");
  return `mailto:${email}${query ? `?${query}` : ""}`;
}

function initHeroReel(plates = []) {
  const imgEl = document.getElementById("hero-artwork-img");
  const titleEl = document.getElementById("hero-reel-title");
  const switcherEl = document.getElementById("hero-stage-switcher");

  if (!imgEl || !switcherEl || plates.length === 0) return;

  const prefersReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  switcherEl.innerHTML = "";
  const sliding = createSlidingIndicator(switcherEl);
  let activeIndex = 0;

  const buttons = plates.map((plate, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "segmented-control__btn";
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", idx === 0 ? "true" : "false");
    btn.tabIndex = idx === 0 ? 0 : -1;
    btn.textContent = plate.label;

    btn.addEventListener("click", () => selectPlate(idx, false));
    btn.addEventListener("keydown", (event) => {
      let nextIdx = null;
      if (event.key === "ArrowRight") nextIdx = (idx + 1) % plates.length;
      else if (event.key === "ArrowLeft") nextIdx = (idx - 1 + plates.length) % plates.length;
      if (nextIdx !== null) {
        event.preventDefault();
        selectPlate(nextIdx, true);
      }
    });

    switcherEl.appendChild(btn);
    return btn;
  });

  function selectPlate(index, shouldFocus, instant = false) {
    if (index === activeIndex && !instant) return;
    const dir = index >= activeIndex ? "next" : "prev";
    activeIndex = index;
    const plate = plates[index];

    buttons.forEach((btn, i) => {
      const selected = i === index;
      btn.setAttribute("aria-selected", String(selected));
      btn.tabIndex = selected ? 0 : -1;
      if (selected) {
        sliding.moveTo(btn, instant);
        if (shouldFocus) btn.focus();
      }
    });

    if (instant || prefersReduced()) {
      if (titleEl) {
        titleEl.textContent = plate.caption || "";
        titleEl.style.opacity = "1";
      }
      imgEl.src = plate.image;
      imgEl.alt = plate.alt || plate.caption;
      imgEl.classList.remove(
        "is-swapping-next",
        "is-swapping-prev",
        "is-entering-next",
        "is-entering-prev"
      );
      return;
    }

    imgEl.classList.remove("is-swapping-next", "is-swapping-prev", "is-entering-next", "is-entering-prev");
    imgEl.classList.add(dir === "next" ? "is-swapping-next" : "is-swapping-prev");
    if (titleEl) titleEl.style.opacity = "0";
    window.setTimeout(() => {
      let revealed = false;
      const reveal = () => {
        if (revealed) return;
        revealed = true;
        if (titleEl) {
          titleEl.textContent = plate.caption || "";
          titleEl.style.opacity = "1";
        }
        imgEl.classList.remove("is-swapping-next", "is-swapping-prev");
        imgEl.classList.add(dir === "next" ? "is-entering-next" : "is-entering-prev");
        void imgEl.offsetWidth;
        requestAnimationFrame(() => {
          imgEl.classList.remove("is-entering-next", "is-entering-prev");
        });
      };
      imgEl.onload = reveal;
      imgEl.src = plate.image;
      imgEl.alt = plate.alt || plate.caption;
      if (imgEl.complete) reveal();
    }, 150);
  }

  requestAnimationFrame(() => selectPlate(0, false, true));
}

function hydrateConfigSlots() {
  const { contact, socials } = siteConfig;

  const yearEl = document.getElementById("footer-year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const commissionCta = document.getElementById("commission-mailto");
  const emailDisplay = document.getElementById("contact-email-display");
  const copyEmailBtn = document.getElementById("copy-email-btn");

  if (commissionCta && contact.email) {
    commissionCta.href = buildMailto(
      contact.email,
      contact.commissionSubject,
      contact.commissionBody
    );
  }
  if (emailDisplay && contact.email) {
    emailDisplay.textContent = contact.email;
  }
  if (copyEmailBtn && contact.email) {
    copyEmailBtn.addEventListener("click", () => {
      copyWithFeedback(copyEmailBtn, contact.email, "Email address copied");
    });
  }

  if (socials.x) {
    document.querySelectorAll("[data-social-x]").forEach((anchor) => {
      anchor.href = socials.x;
    });
  }

  const socialContainer = document.getElementById("contact-socials");
  if (socialContainer) {
    socialContainer.innerHTML = "";
    Object.entries(socials || {}).forEach(([key, url]) => {
      if (!url || !url.trim()) return;
      const a = document.createElement("a");
      a.className = "btn btn--ghost";
      a.dataset.magnetic = "true";
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      const label = document.createElement("span");
      label.textContent = SOCIAL_LABELS[key] || key;
      a.appendChild(label);
      a.insertAdjacentHTML("beforeend", EXTERNAL_SVG);
      socialContainer.appendChild(a);
    });
  }
}

function boot() {
  hydrateConfigSlots();
  initNav();
  initHeroReel(siteConfig.heroShowcase || []);

  const webglApi = initHeroWebGL();
  initCompareSlider(siteConfig.compare, {
    introSliderSweep: siteConfig.features?.introSliderSweep !== false,
  });
  initProducts(siteConfig);
  initGallery(siteConfig.gallery || []);
  initMagneticCursor();

  initPreloader(() => {
    initLenisAndScrollMotion(webglApi);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
