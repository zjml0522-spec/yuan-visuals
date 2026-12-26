/**
 * Interactive Before/After Image Comparison Slider with GSAP curtain-wipe
 * scene transitions, spring-damped drag, keyboard arrows, and custom DRAG cursor hook.
 */

import gsap from "gsap";
import { createSlidingIndicator } from "./sliding-indicator.js";

export function initCompareSlider(compareConfig, options = {}) {
  const sliderEl = document.getElementById("compare-slider");
  const handleEl = document.getElementById("compare-handle");
  const beforeImg = document.getElementById("compare-before-img");
  const afterImg = document.getElementById("compare-after-img");
  const wipeEl = document.getElementById("compare-wipe");
  const tabsEl = document.getElementById("compare-tabs");
  const captionEl = document.getElementById("compare-caption");
  const techniqueEl = document.getElementById("compare-technique");
  const pctEl = document.getElementById("compare-pct");
  const afterTagEl = document.getElementById("compare-after-tag");
  const beforeTagEl = document.getElementById("compare-before-tag");

  if (!sliderEl || !handleEl || !beforeImg || !afterImg || !tabsEl) return;

  const styles = compareConfig.styles || [];
  if (styles.length === 0) return;

  const prefersReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let currentPos = 50;
  let targetPos = 50;
  let animRafId = 0;
  let activePointerId = null;
  let hasInteracted = false;
  let activeIdx = -1;

  function updateTagVisibility() {
    const sliderRect = sliderEl.getBoundingClientRect();
    if (sliderRect.width <= 0) return;
    const dividerX = sliderRect.left + (currentPos / 100) * sliderRect.width;

    if (beforeTagEl) {
      const beforeRect = beforeTagEl.getBoundingClientRect();
      beforeTagEl.classList.toggle("is-faded", dividerX < beforeRect.right + 12);
    }
    if (afterTagEl) {
      const afterRect = afterTagEl.getBoundingClientRect();
      afterTagEl.classList.toggle("is-faded", dividerX > afterRect.left - 12);
    }
  }

  function renderVisualPosition(pct) {
    currentPos = Math.max(0, Math.min(100, pct));
    sliderEl.style.setProperty("--pos", `${currentPos.toFixed(2)}%`);
    if (pctEl) {
      pctEl.textContent = `${Math.round(currentPos)}%`;
    }
    updateTagVisibility();
  }

  function stepSpring() {
    animRafId = 0;
    const diff = targetPos - currentPos;
    if (Math.abs(diff) < 0.08 || prefersReduced()) {
      renderVisualPosition(targetPos);
      return;
    }
    renderVisualPosition(currentPos + diff * 0.34);
    animRafId = requestAnimationFrame(stepSpring);
  }

  function setPosition(pct, immediate = false) {
    targetPos = Math.max(0, Math.min(100, pct));
    handleEl.setAttribute("aria-valuenow", String(Math.round(targetPos)));

    if (immediate || prefersReduced()) {
      if (animRafId) {
        cancelAnimationFrame(animRafId);
        animRafId = 0;
      }
      renderVisualPosition(targetPos);
      return;
    }

    if (!animRafId) {
      animRafId = requestAnimationFrame(stepSpring);
    }
  }

  function clientXToPercent(clientX) {
    const rect = sliderEl.getBoundingClientRect();
    if (rect.width <= 0) return targetPos;
    return ((clientX - rect.left) / rect.width) * 100;
  }

  function onPointerDown(event) {
    if (event.button !== undefined && event.button !== 0 && event.pointerType === "mouse") {
      return;
    }
    hasInteracted = true;
    activePointerId = event.pointerId;
    sliderEl.classList.add("is-dragging");
    if (typeof sliderEl.setPointerCapture === "function") {
      try {
        sliderEl.setPointerCapture(event.pointerId);
      } catch {}
    }
    setPosition(clientXToPercent(event.clientX), false);
  }

  function onPointerMove(event) {
    if (activePointerId === null || event.pointerId !== activePointerId) return;
    setPosition(clientXToPercent(event.clientX), false);
  }

  function onPointerUp(event) {
    if (activePointerId === null || event.pointerId !== activePointerId) return;
    sliderEl.classList.remove("is-dragging");
    if (typeof sliderEl.releasePointerCapture === "function") {
      try {
        sliderEl.releasePointerCapture(event.pointerId);
      } catch {}
    }
    activePointerId = null;
  }

  sliderEl.addEventListener("pointerdown", onPointerDown);
  sliderEl.addEventListener("pointermove", onPointerMove);
  sliderEl.addEventListener("pointerup", onPointerUp);
  sliderEl.addEventListener("pointercancel", onPointerUp);
  window.addEventListener("resize", updateTagVisibility, { passive: true });
  beforeImg.addEventListener("load", updateTagVisibility);
  afterImg.addEventListener("load", updateTagVisibility);

  handleEl.addEventListener("keydown", (event) => {
    const step = event.shiftKey ? 10 : 2;
    let next = null;
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = targetPos - step;
    else if (event.key === "ArrowRight" || event.key === "ArrowUp") next = targetPos + step;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = 100;

    if (next !== null) {
      event.preventDefault();
      hasInteracted = true;
      setPosition(next, false);
    }
  });

  // Render style preset tabs with layoutId sliding indicator
  tabsEl.innerHTML = "";
  const sliding = createSlidingIndicator(tabsEl);

  const tabButtons = styles.map((style, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "segmented-control__btn";
    btn.id = `tab-${style.id}`;
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", idx === 0 ? "true" : "false");
    btn.setAttribute("aria-controls", "compare-slider");
    btn.tabIndex = idx === 0 ? 0 : -1;
    btn.textContent = style.label;

    btn.addEventListener("click", () => selectStyle(idx, false, false));
    btn.addEventListener("keydown", (event) => {
      let targetIdx = null;
      if (event.key === "ArrowRight") targetIdx = (idx + 1) % styles.length;
      else if (event.key === "ArrowLeft") targetIdx = (idx - 1 + styles.length) % styles.length;
      else if (event.key === "Home") targetIdx = 0;
      else if (event.key === "End") targetIdx = styles.length - 1;

      if (targetIdx !== null) {
        event.preventDefault();
        selectStyle(targetIdx, true, false);
      }
    });

    tabsEl.appendChild(btn);
    return btn;
  });

  function applyStyleData(style) {
    const ratio =
      style.aspectRatio || (style.width && style.height ? `${style.width} / ${style.height}` : "1080 / 608");
    sliderEl.style.aspectRatio = ratio;

    if (style.width && style.height) {
      beforeImg.width = style.width;
      beforeImg.height = style.height;
      afterImg.width = style.width;
      afterImg.height = style.height;
    }

    const beforeLabel = style.beforeLabel || compareConfig.beforeLabel || "Original Photo";
    const afterLabel = style.afterLabel || `${compareConfig.afterLabel || "AI Art"} · ${style.label}`;
    const subject = style.altSubject || compareConfig.altSubject || "travel photograph";

    if (beforeTagEl) beforeTagEl.textContent = beforeLabel;
    if (afterTagEl) afterTagEl.textContent = afterLabel;
    if (captionEl) captionEl.textContent = style.caption || "";
    if (techniqueEl) techniqueEl.textContent = style.technique || "";

    beforeImg.src = style.before || compareConfig.before;
    beforeImg.alt = `${beforeLabel}: ${subject}`;
    afterImg.src = style.after;
    afterImg.alt = `${afterLabel}: ${subject}`;
    requestAnimationFrame(updateTagVisibility);
  }

  function selectStyle(index, shouldFocus, instant = false) {
    if (index === activeIdx && !instant) return;
    activeIdx = index;
    const style = styles[index];

    tabButtons.forEach((btn, i) => {
      const selected = i === index;
      btn.setAttribute("aria-selected", String(selected));
      btn.tabIndex = selected ? 0 : -1;
      if (selected) {
        sliding.moveTo(btn, instant);
        if (shouldFocus) btn.focus();
      }
    });

    if (instant || !wipeEl || prefersReduced()) {
      applyStyleData(style);
      return;
    }

    // Crisp Electric Cobalt mask curtain wipe transition
    gsap.killTweensOf(wipeEl);
    const tl = gsap.timeline();
    tl.set(wipeEl, { transformOrigin: "left center", scaleX: 0 })
      .to(wipeEl, { scaleX: 1, duration: 0.24, ease: "power3.in" })
      .add(() => applyStyleData(style))
      .set(wipeEl, { transformOrigin: "right center" })
      .to(wipeEl, { scaleX: 0, duration: 0.34, ease: "power3.out" });
  }

  setPosition(50, true);
  selectStyle(0, false, true);

  if (!prefersReduced() && options.introSliderSweep !== false && "IntersectionObserver" in window) {
    const sweepObserver = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        sweepObserver.disconnect();
        if (hasInteracted) return;

        const start = performance.now();
        const dur = 1100;
        function animateSweep(now) {
          if (hasInteracted) return;
          const t = Math.min(1, (now - start) / dur);
          const pos = 50 - 16 * Math.sin(Math.PI * t);
          setPosition(pos, true);
          if (t < 1) requestAnimationFrame(animateSweep);
        }
        window.setTimeout(() => requestAnimationFrame(animateSweep), 220);
      },
      { threshold: 0.45 }
    );
    sweepObserver.observe(sliderEl);
  }
}
