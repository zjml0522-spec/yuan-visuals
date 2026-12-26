/**
 * Custom Magnetic Studio Cursor & Magnetic Button Pull (Desktop Fine Pointer Only).
 * Morphs into Electric Cobalt "DRAG" on Before/After slider, Hyper Flame "VIEW" on
 * Gallery cards, and magnetically pulls interactive CTAs with elastic spring snap-back.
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

  const moveX = gsap.quickTo(cursorEl, "x", { duration: 0.22, ease: "power3.out" });
  const moveY = gsap.quickTo(cursorEl, "y", { duration: 0.22, ease: "power3.out" });

  let visible = false;

  function setCursorState(state, text = "") {
    if (state) {
      cursorEl.dataset.state = state;
    } else {
      delete cursorEl.dataset.state;
    }
    if (labelEl) {
      labelEl.textContent = text;
    }
  }

  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      if (!visible) {
        visible = true;
        cursorEl.classList.add("is-visible");
      }
      moveX(event.clientX);
      moveY(event.clientY);

      const target = event.target instanceof Element ? event.target : null;
      if (!target) {
        setCursorState("", "");
        return;
      }

      const dragZone = target.closest('[data-cursor="drag"]');
      if (dragZone) {
        setCursorState("drag", "DRAG");
        return;
      }

      const viewZone = target.closest('[data-cursor="view"]');
      if (viewZone) {
        setCursorState("view", "VIEW");
        return;
      }

      const interactive = target.closest("a, button, [role='tab'], [role='slider']");
      if (interactive) {
        setCursorState("pointer", "");
        return;
      }

      setCursorState("", "");
    },
    { passive: true }
  );

  document.addEventListener("mouseleave", () => {
    visible = false;
    cursorEl.classList.remove("is-visible");
  });

  // Bind magnetic attraction on buttons & key controls (delegated & dynamic-safe)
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
      pullX(dx * 7);
      pullY(dy * 5);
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

  // Catch dynamically rendered product / gallery / social buttons
  const mo = new MutationObserver(() => scanMagnetic());
  mo.observe(document.body, { childList: true, subtree: true });
}
