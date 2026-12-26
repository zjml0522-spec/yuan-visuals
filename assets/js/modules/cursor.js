/**
 * Contextual Studio Interactive Cursor & Magnetic Button Pull (Desktop Fine Pointer Only).
 * Displays ONLY intentional "DRAG" (Before/After slider) and "VIEW" (Gallery cards)
 * floating badges — zero stray idle white dot lingering over text or sections.
 */

import gsap from "gsap";

export function initMagneticCursor() {
  const cursorEl = document.getElementById("studio-cursor");
  const labelEl = document.getElementById("studio-cursor-label");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isFineDesktop =
    window.matchMedia("(pointer: fine) and (hover: hover)").matches && window.innerWidth > 900;

  if (!cursorEl || !isFineDesktop || prefersReduced) {
    return;
  }

  const moveX = gsap.quickTo(cursorEl, "x", { duration: 0.2, ease: "power3.out" });
  const moveY = gsap.quickTo(cursorEl, "y", { duration: 0.2, ease: "power3.out" });

  let lastX = -1000;
  let lastY = -1000;

  function setCursorBadge(state, text) {
    if (state) {
      cursorEl.dataset.state = state;
      if (labelEl) labelEl.textContent = text;
      cursorEl.classList.add("is-visible");
    } else {
      delete cursorEl.dataset.state;
      if (labelEl) labelEl.textContent = "";
      cursorEl.classList.remove("is-visible");
    }
  }

  function evaluateTarget(target) {
    if (!(target instanceof Element)) {
      setCursorBadge("", "");
      return;
    }

    if (target.closest('[data-cursor="drag"]')) {
      setCursorBadge("drag", "DRAG");
      return;
    }

    if (target.closest('[data-cursor="view"]')) {
      setCursorBadge("view", "VIEW");
      return;
    }

    setCursorBadge("", "");
  }

  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      lastX = event.clientX;
      lastY = event.clientY;
      moveX(lastX);
      moveY(lastY);
      evaluateTarget(event.target);
    },
    { passive: true }
  );

  // Immediately clear or update contextual badge on scroll so nothing ever lingers over sections
  window.addEventListener(
    "scroll",
    () => {
      if (lastX < 0 || lastY < 0) {
        setCursorBadge("", "");
        return;
      }
      const under = document.elementFromPoint(lastX, lastY);
      evaluateTarget(under);
    },
    { passive: true }
  );

  document.addEventListener("mouseleave", () => {
    lastX = -1000;
    lastY = -1000;
    setCursorBadge("", "");
  });

  // Bind magnetic attraction on interactive CTAs (delegated & dynamic-safe)
  function bindMagnetic(el) {
    if (el.dataset.magneticBound) return;
    el.dataset.magneticBound = "true";

    const pullX = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3.out" });
    const pullY = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3.out" });

    el.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width * 0.5)) / (rect.width * 0.5);
      const dy = (e.clientY - (rect.top + rect.height * 0.5)) / (rect.height * 0.5);
      pullX(dx * 6);
      pullY(dy * 4);
    });

    el.addEventListener("pointerleave", () => {
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.55,
        ease: "elastic.out(1, 0.45)",
        overwrite: "auto",
      });
    });
  }

  function scanMagnetic() {
    document.querySelectorAll("[data-magnetic]").forEach(bindMagnetic);
  }

  scanMagnetic();

  const mo = new MutationObserver(() => scanMagnetic());
  mo.observe(document.body, { childList: true, subtree: true });
}
